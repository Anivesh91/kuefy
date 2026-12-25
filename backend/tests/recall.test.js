const assert = require('assert');
const test = require('node:test');
const {
  RECALL_COOLDOWN_MS,
  getRecallCooldownRemaining,
} = require('../src/services/ticketService');

test('Recall Ticket Cooldown & Validation Tests', async (t) => {
  await t.test('Returns 0 when calledAt is missing or invalid', () => {
    assert.strictEqual(getRecallCooldownRemaining(null), 0);
    assert.strictEqual(getRecallCooldownRemaining(undefined), 0);
    assert.strictEqual(getRecallCooldownRemaining('not-a-date'), 0);
  });

  await t.test('Returns remaining seconds during active cooldown window', () => {
    const now = Date.now();
    const threeSecondsAgo = new Date(now - 3000);
    const remaining = getRecallCooldownRemaining(threeSecondsAgo, now, RECALL_COOLDOWN_MS);
    assert.strictEqual(remaining, Math.ceil((RECALL_COOLDOWN_MS - 3000) / 1000));
  });

  await t.test('Returns 0 once cooldown window has elapsed', () => {
    const now = Date.now();
    const expiredCall = new Date(now - RECALL_COOLDOWN_MS - 500);
    assert.strictEqual(getRecallCooldownRemaining(expiredCall, now, RECALL_COOLDOWN_MS), 0);
  });
});
