const Ticket = require('../models/Ticket');
const Queue = require('../models/Queue');
const Service = require('../models/Service');
const Organization = require('../models/Organization');
const ApiError = require('../utils/apiError');
const { generatePublicToken, formatTicketNumber } = require('../utils/tokenGenerator');
const { normalizePhone } = require('../utils/phoneNormalizer');
const socketEmitter = require('../sockets/socketEmitter');
const { sendPush, isConfigured: isWebPushConfigured } = require('../config/webPush');

const RECALL_COOLDOWN_MS = 10 * 1000;

const getRecallCooldownRemaining = (calledAt, now = Date.now(), cooldownMs = RECALL_COOLDOWN_MS) => {
  if (!calledAt) return 0;
  const elapsed = now - new Date(calledAt).getTime();
  if (Number.isNaN(elapsed) || elapsed >= cooldownMs) return 0;
  return Math.ceil((cooldownMs - elapsed) / 1000);
};
const {
  pushWaitingTicket,
  popNextWaitingTicket,
  removeWaitingTicket,
  getNextSequence,
} = require('../redis/queueRedis');

const notifyWaitingPositions = async (serviceId, avgServiceTime) => {
  try {
    const waitingTickets = await Ticket.find({ serviceId, status: 'WAITING' })
      .sort({ sequenceNumber: 1 })
      .select('_id sequenceNumber');

    waitingTickets.forEach((t, index) => {
      const peopleAhead = index;
      const estimatedWaitMinutes = peopleAhead * (avgServiceTime || 10);
      socketEmitter.emitTicketPositionUpdated(t._id.toString(), {
        peopleAhead,
        estimatedWaitMinutes,
        status: 'WAITING',
      });
    });
  } catch (err) {
    console.error('[notifyWaitingPositions error]', err.message);
  }
};

const joinQueue = async (serviceId, { name, phone }) => {
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new ApiError(404, 'Service is unavailable or inactive.');
  }

  const org = await Organization.findById(service.organizationId);
  if (!org || !org.isActive) {
    throw new ApiError(404, 'Organization is currently inactive.');
  }

  const cleanPhone = normalizePhone(phone);
  const rawPhone = phone.trim();
  const cleanName = name.trim();

  // Return existing active ticket if customer rejoins
  const existingActiveTicket = await Ticket.findOne({
    serviceId,
    $or: [
      { customerPhone: cleanPhone },
      { customerPhone: rawPhone },
    ],
    status: { $in: ['WAITING', 'CALLED', 'SERVING'] },
  });

  if (existingActiveTicket) {
    let peopleAhead = 0;
    let estimatedWaitMinutes = 0;

    if (existingActiveTicket.status === 'WAITING') {
      peopleAhead = await Ticket.countDocuments({
        serviceId,
        status: 'WAITING',
        sequenceNumber: { $lt: existingActiveTicket.sequenceNumber },
      });
      estimatedWaitMinutes = peopleAhead * (service.averageServiceTime || 10);
    }

    return {
      ticket: {
        id: existingActiveTicket._id,
        publicToken: existingActiveTicket.publicToken,
        ticketNumber: existingActiveTicket.ticketNumber,
        customerName: existingActiveTicket.customerName,
        customerPhone: existingActiveTicket.customerPhone,
        status: existingActiveTicket.status,
        joinedAt: existingActiveTicket.joinedAt,
        serviceName: service.name,
        organizationName: org.name,
      },
      peopleAhead,
      estimatedWaitMinutes,
      publicToken: existingActiveTicket.publicToken,
      isExisting: true,
      message: `Welcome back! Restored your existing ticket #${existingActiveTicket.ticketNumber}.`,
    };
  }

  let queue = await Queue.findOne({ serviceId });
  if (!queue || queue.status !== 'OPEN') {
    throw new ApiError(409, 'Queue is currently closed. New joins are not accepted at this time.');
  }

  let sequenceNumber = await getNextSequence(serviceId, queue.lastSequenceNumber);
  if (!sequenceNumber) {
    const updatedQueue = await Queue.findOneAndUpdate(
      { serviceId },
      { $inc: { lastSequenceNumber: 1 } },
      { new: true }
    );
    sequenceNumber = updatedQueue.lastSequenceNumber;
  } else {
    await Queue.updateOne({ serviceId }, { $max: { lastSequenceNumber: sequenceNumber } });
  }

  const ticketNumber = formatTicketNumber(service.ticketPrefix, sequenceNumber);
  const publicToken = generatePublicToken();

  const ticket = await Ticket.create({
    publicToken,
    ticketNumber,
    sequenceNumber,
    organizationId: org._id,
    serviceId: service._id,
    queueId: queue._id,
    customerName: cleanName,
    customerPhone: cleanPhone || rawPhone,
    status: 'WAITING',
    joinedAt: new Date(),
  });

  await pushWaitingTicket(serviceId, ticket._id);

  const peopleAhead = await Ticket.countDocuments({
    serviceId,
    status: 'WAITING',
    sequenceNumber: { $lt: sequenceNumber },
  });
  const estimatedWaitMinutes = peopleAhead * (service.averageServiceTime || 10);
  const waitingCount = peopleAhead + 1;

  socketEmitter.emitQueueUpdated(serviceId.toString(), org.ownerId.toString(), {
    organizationId: org._id.toString(),
    waitingCount,
    lastJoinedTicket: {
      ticketNumber,
      customerName: cleanName,
      joinedAt: ticket.joinedAt,
    },
  });

  return {
    ticket: {
      id: ticket._id,
      publicToken: ticket.publicToken,
      ticketNumber: ticket.ticketNumber,
      customerName: ticket.customerName,
      customerPhone: ticket.customerPhone,
      status: ticket.status,
      joinedAt: ticket.joinedAt,
      serviceName: service.name,
      organizationName: org.name,
    },
    peopleAhead,
    estimatedWaitMinutes,
    publicToken,
    isExisting: false,
  };
};

const lookupActiveTicketsByPhone = async (phone) => {
  const cleanPhone = normalizePhone(phone);
  const rawPhone = (phone || '').trim();
  if ((!cleanPhone || cleanPhone.length < 7) && rawPhone.length < 7) {
    throw new ApiError(400, 'Please provide a valid phone number (minimum 7 digits).');
  }

  const activeTickets = await Ticket.find({
    $or: [
      { customerPhone: cleanPhone },
      { customerPhone: rawPhone },
    ],
    status: { $in: ['WAITING', 'CALLED', 'SERVING'] },
  })
    .populate('serviceId', 'name ticketPrefix averageServiceTime')
    .populate('organizationId', 'name slug category')
    .sort({ joinedAt: -1 });

  const formattedTickets = await Promise.all(
    activeTickets.map(async (t) => {
      let peopleAhead = 0;
      let estimatedWaitMinutes = 0;

      if (t.status === 'WAITING' && t.serviceId) {
        peopleAhead = await Ticket.countDocuments({
          serviceId: t.serviceId._id,
          status: 'WAITING',
          sequenceNumber: { $lt: t.sequenceNumber },
        });
        estimatedWaitMinutes = peopleAhead * (t.serviceId.averageServiceTime || 10);
      }

      return {
        id: t._id,
        publicToken: t.publicToken,
        ticketNumber: t.ticketNumber,
        customerName: t.customerName,
        customerPhone: t.customerPhone,
        status: t.status,
        joinedAt: t.joinedAt,
        calledAt: t.calledAt,
        service: t.serviceId,
        organization: t.organizationId,
        peopleAhead,
        estimatedWaitMinutes,
      };
    })
  );

  return { tickets: formattedTickets };
};

const trackTicket = async (publicToken) => {
  const ticket = await Ticket.findOne({ publicToken })
    .populate('serviceId', 'name ticketPrefix averageServiceTime isActive')
    .populate('organizationId', 'name slug category phone city address')
    .populate('queueId', 'status currentTicketId');

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found. Please check your link.');
  }

  let peopleAhead = 0;
  let estimatedWaitMinutes = 0;

  if (ticket.status === 'WAITING') {
    peopleAhead = await Ticket.countDocuments({
      serviceId: ticket.serviceId._id,
      status: 'WAITING',
      sequenceNumber: { $lt: ticket.sequenceNumber },
    });
    estimatedWaitMinutes = peopleAhead * (ticket.serviceId.averageServiceTime || 10);
  }

  let currentServingTicketNumber = null;
  if (ticket.queueId && ticket.queueId.currentTicketId) {
    const currentTicket = await Ticket.findById(ticket.queueId.currentTicketId).select('ticketNumber status');
    if (currentTicket) {
      currentServingTicketNumber = currentTicket.ticketNumber;
    }
  }

  return {
    ticket: {
      id: ticket._id,
      publicToken: ticket.publicToken,
      ticketNumber: ticket.ticketNumber,
      sequenceNumber: ticket.sequenceNumber,
      customerName: ticket.customerName,
      customerPhone: ticket.customerPhone,
      status: ticket.status,
      joinedAt: ticket.joinedAt,
      calledAt: ticket.calledAt,
      callCount: ticket.callCount || 0,
      serviceStartedAt: ticket.serviceStartedAt,
      completedAt: ticket.completedAt,
      cancelledAt: ticket.cancelledAt,
      noShowAt: ticket.noShowAt,
      hasPushSubscription: Boolean(ticket.pushSubscription),
    },
    service: ticket.serviceId,
    organization: ticket.organizationId,
    queueStatus: ticket.queueId ? ticket.queueId.status : 'CLOSED',
    currentServingTicketNumber,
    peopleAhead,
    estimatedWaitMinutes,
  };
};

const cancelTicket = async (publicToken) => {
  const ticket = await Ticket.findOne({ publicToken })
    .populate('serviceId')
    .populate('organizationId');

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  if (ticket.status !== 'WAITING') {
    throw new ApiError(409, `Only waiting tickets can be cancelled. Current status is ${ticket.status}.`);
  }

  ticket.status = 'CANCELLED';
  ticket.cancelledAt = new Date();
  await ticket.save();

  await removeWaitingTicket(ticket.serviceId._id, ticket._id);

  const ownerId = ticket.organizationId ? ticket.organizationId.ownerId.toString() : null;
  const serviceId = ticket.serviceId._id.toString();

  socketEmitter.emitTicketCancelled(ticket._id.toString(), serviceId, ownerId, {
    ticketNumber: ticket.ticketNumber,
  });

  const waitingCount = await Ticket.countDocuments({ serviceId, status: 'WAITING' });
  const orgIdStr = ticket.organizationId ? (ticket.organizationId._id || ticket.organizationId).toString() : null;
  socketEmitter.emitQueueUpdated(serviceId, ownerId, {
    organizationId: orgIdStr,
    waitingCount,
  });
  notifyWaitingPositions(serviceId, ticket.serviceId.averageServiceTime);

  return { message: 'Ticket cancelled successfully.', ticket };
};

const callNextTicket = async (ownerId, serviceId) => {
  const service = await Service.findById(serviceId).populate('organizationId');
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }

  if (service.organizationId.ownerId.toString() !== ownerId.toString()) {
    throw new ApiError(403, 'Forbidden: You do not own this service.');
  }

  const queue = await Queue.findOne({ serviceId });
  if (!queue) {
    throw new ApiError(404, 'Queue not found.');
  }

  if (queue.currentTicketId) {
    const activeCurrent = await Ticket.findById(queue.currentTicketId);
    if (activeCurrent && ['CALLED', 'SERVING'].includes(activeCurrent.status)) {
      throw new ApiError(
        409,
        `Cannot call next ticket while ticket ${activeCurrent.ticketNumber} is currently ${activeCurrent.status}. Complete or mark it as No-Show first.`
      );
    }
  }

  // Atomically acquire a dispatch lock on Queue to prevent concurrent callNext races (10s expiry)
  const lockedQueue = await Queue.findOneAndUpdate(
    {
      serviceId,
      $or: [
        { dispatchLock: null },
        { dispatchLock: { $lt: new Date(Date.now() - 10000) } },
      ],
    },
    { dispatchLock: new Date() },
    { new: true }
  );

  if (!lockedQueue) {
    throw new ApiError(409, 'A ticket call operation is currently in progress. Please wait a moment.');
  }

  try {
    // Re-verify current ticket under lock
    if (lockedQueue.currentTicketId) {
      const activeCurrent = await Ticket.findById(lockedQueue.currentTicketId);
      if (activeCurrent && ['CALLED', 'SERVING'].includes(activeCurrent.status)) {
        throw new ApiError(
          409,
          `Cannot call next ticket while ticket ${activeCurrent.ticketNumber} is currently ${activeCurrent.status}. Complete or mark it as No-Show first.`
        );
      }
    }

    const nextTicket = await Ticket.findOneAndUpdate(
      { serviceId, status: 'WAITING' },
      { status: 'CALLED', calledAt: new Date(), callCount: 1 },
      { sort: { sequenceNumber: 1 }, new: true }
    );

    if (!nextTicket) {
      throw new ApiError(409, 'No customers are currently waiting in the queue.');
    }

    lockedQueue.currentTicketId = nextTicket._id;
    lockedQueue.dispatchLock = null;
    await lockedQueue.save();

    await popNextWaitingTicket(serviceId);

    const ownerIdStr = ownerId.toString();
    const serviceIdStr = serviceId.toString();

    socketEmitter.emitTicketCalled(nextTicket._id.toString(), serviceIdStr, ownerIdStr, {
      ticketNumber: nextTicket.ticketNumber,
      customerName: nextTicket.customerName,
      customerPhone: nextTicket.customerPhone,
      calledAt: nextTicket.calledAt,
      callCount: nextTicket.callCount || 1,
      isRecall: false,
    });

    const waitingCount = await Ticket.countDocuments({ serviceId, status: 'WAITING' });
    const orgIdStr = service.organizationId ? (service.organizationId._id || service.organizationId).toString() : null;
    socketEmitter.emitQueueUpdated(serviceIdStr, ownerIdStr, {
      organizationId: orgIdStr,
      waitingCount,
      currentTicket: {
        id: nextTicket._id,
        ticketNumber: nextTicket.ticketNumber,
        customerName: nextTicket.customerName,
        customerPhone: nextTicket.customerPhone,
        status: nextTicket.status,
        calledAt: nextTicket.calledAt,
      },
    });

    notifyWaitingPositions(serviceId, service.averageServiceTime);

    // Send background lock-screen Web Push notification if customer registered a subscription
    if (nextTicket.pushSubscription) {
      sendPush(nextTicket.pushSubscription, {
        title: 'Kuefy: Your Turn is Up!',
        body: `Ticket #${nextTicket.ticketNumber} is now being called for ${service.name}. Please proceed to the counter!`,
        url: `/customer/tickets/${nextTicket.publicToken}`,
        tag: `turn-${nextTicket.ticketNumber}`,
      }).catch((err) => {
        console.warn(`[Push Delivery Failed] ${err.message}`);
      });
    }

    return {
      ticket: nextTicket,
      queue: lockedQueue,
      waitingCount,
    };
  } finally {
    // Release dispatch lock unconditionally if still held
    await Queue.updateOne({ serviceId, dispatchLock: { $ne: null } }, { dispatchLock: null });
  }
};

const recallTicket = async (ownerId, ticketId) => {
  const ticket = await Ticket.findById(ticketId).populate({
    path: 'serviceId',
    populate: { path: 'organizationId' },
  });

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  if (ticket.serviceId.organizationId.ownerId.toString() !== ownerId.toString()) {
    throw new ApiError(403, 'Forbidden: You do not own this ticket.');
  }

  if (ticket.status !== 'CALLED') {
    throw new ApiError(409, `Only CALLED tickets can be recalled. Current status is ${ticket.status}.`);
  }

  const remainingSeconds = getRecallCooldownRemaining(ticket.calledAt);
  if (remainingSeconds > 0) {
    throw new ApiError(
      429,
      `Please wait ${remainingSeconds}s before calling this customer again.`
    );
  }

  const now = new Date();
  ticket.calledAt = now;
  ticket.callCount = Math.max(ticket.callCount || 1, 1) + 1;
  await ticket.save();

  const service = ticket.serviceId;
  const serviceIdStr = service._id.toString();
  const ownerIdStr = ownerId.toString();

  socketEmitter.emitTicketCalled(ticket._id.toString(), serviceIdStr, ownerIdStr, {
    ticketNumber: ticket.ticketNumber,
    customerName: ticket.customerName,
    customerPhone: ticket.customerPhone,
    calledAt: ticket.calledAt,
    callCount: ticket.callCount,
    isRecall: true,
  });

  let pushSent = false;
  if (ticket.pushSubscription && isWebPushConfigured()) {
    pushSent = true;
    sendPush(ticket.pushSubscription, {
      title: 'Kuefy: Reminder — Your Turn is Up!',
      body: `Calling again (#${ticket.callCount}): Ticket #${ticket.ticketNumber} for ${service.name}. Please proceed to the counter!`,
      url: `/customer/tickets/${ticket.publicToken}`,
      tag: `turn-${ticket.ticketNumber}`,
    }).catch((err) => {
      console.warn(`[Push Recall Delivery Failed] ${err.message}`);
    });
  }

  const { pushSubscription, ...safeTicket } = ticket.toObject();
  return {
    ticket: {
      ...safeTicket,
      hasPushSubscription: Boolean(pushSubscription && pushSubscription.endpoint),
    },
    callCount: ticket.callCount,
    pushSent,
    cooldownSeconds: Math.ceil(RECALL_COOLDOWN_MS / 1000),
  };
};

const startServingTicket = async (ownerId, ticketId) => {
  const ticket = await Ticket.findById(ticketId).populate({
    path: 'serviceId',
    populate: { path: 'organizationId' },
  });

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  if (ticket.serviceId.organizationId.ownerId.toString() !== ownerId.toString()) {
    throw new ApiError(403, 'Forbidden: You do not own this ticket.');
  }

  if (ticket.status !== 'CALLED') {
    throw new ApiError(409, `Only CALLED tickets can be marked as SERVING. Current status is ${ticket.status}.`);
  }

  ticket.status = 'SERVING';
  ticket.serviceStartedAt = new Date();
  await ticket.save();

  const serviceIdStr = ticket.serviceId._id.toString();
  const ownerIdStr = ownerId.toString();

  socketEmitter.emitTicketServing(ticket._id.toString(), serviceIdStr, ownerIdStr, {
    ticketNumber: ticket.ticketNumber,
    serviceStartedAt: ticket.serviceStartedAt,
  });

  return ticket;
};

const completeTicket = async (ownerId, ticketId) => {
  const ticket = await Ticket.findById(ticketId).populate({
    path: 'serviceId',
    populate: { path: 'organizationId' },
  });

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  if (ticket.serviceId.organizationId.ownerId.toString() !== ownerId.toString()) {
    throw new ApiError(403, 'Forbidden: You do not own this ticket.');
  }

  if (ticket.status !== 'SERVING') {
    throw new ApiError(409, `Only SERVING tickets can be completed. Current status is ${ticket.status}.`);
  }

  ticket.status = 'COMPLETED';
  ticket.completedAt = new Date();
  await ticket.save();

  const serviceIdStr = ticket.serviceId._id.toString();
  await Queue.updateOne({ serviceId: serviceIdStr, currentTicketId: ticket._id }, { currentTicketId: null });

  const ownerIdStr = ownerId.toString();

  socketEmitter.emitTicketCompleted(ticket._id.toString(), serviceIdStr, ownerIdStr, {
    ticketNumber: ticket.ticketNumber,
    completedAt: ticket.completedAt,
  });

  const waitingCount = await Ticket.countDocuments({ serviceId: serviceIdStr, status: 'WAITING' });
  const orgIdStr = ticket.serviceId?.organizationId
    ? (ticket.serviceId.organizationId._id || ticket.serviceId.organizationId).toString()
    : null;
  socketEmitter.emitQueueUpdated(serviceIdStr, ownerIdStr, {
    organizationId: orgIdStr,
    waitingCount,
    currentTicket: null,
  });

  return ticket;
};

const markNoShowTicket = async (ownerId, ticketId) => {
  const ticket = await Ticket.findById(ticketId).populate({
    path: 'serviceId',
    populate: { path: 'organizationId' },
  });

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  if (ticket.serviceId.organizationId.ownerId.toString() !== ownerId.toString()) {
    throw new ApiError(403, 'Forbidden: You do not own this ticket.');
  }

  if (ticket.status !== 'CALLED') {
    throw new ApiError(409, `Only CALLED tickets can be marked as NO_SHOW. Current status is ${ticket.status}.`);
  }

  ticket.status = 'NO_SHOW';
  ticket.noShowAt = new Date();
  await ticket.save();

  const serviceIdStr = ticket.serviceId._id.toString();
  await Queue.updateOne({ serviceId: serviceIdStr, currentTicketId: ticket._id }, { currentTicketId: null });

  const ownerIdStr = ownerId.toString();

  socketEmitter.emitTicketNoShow(ticket._id.toString(), serviceIdStr, ownerIdStr, {
    ticketNumber: ticket.ticketNumber,
    noShowAt: ticket.noShowAt,
  });

  const waitingCountAfterNoShow = await Ticket.countDocuments({ serviceId: serviceIdStr, status: 'WAITING' });
  const noShowOrgIdStr = ticket.serviceId?.organizationId
    ? (ticket.serviceId.organizationId._id || ticket.serviceId.organizationId).toString()
    : null;
  socketEmitter.emitQueueUpdated(serviceIdStr, ownerIdStr, {
    organizationId: noShowOrgIdStr,
    waitingCount: waitingCountAfterNoShow,
    currentTicket: null,
  });

  return ticket;
};

const savePushSubscription = async (publicToken, subscription) => {
  const ticket = await Ticket.findOne({ publicToken });
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }
  ticket.pushSubscription = subscription;
  await ticket.save();
  return { success: true };
};

module.exports = {
  RECALL_COOLDOWN_MS,
  getRecallCooldownRemaining,
  joinQueue,
  lookupActiveTicketsByPhone,
  trackTicket,
  cancelTicket,
  callNextTicket,
  recallTicket,
  startServingTicket,
  completeTicket,
  markNoShowTicket,
  savePushSubscription,
};
