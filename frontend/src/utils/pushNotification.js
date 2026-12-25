import { ticketApi } from '../api/ticketApi';

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const isPushSupported = () => {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
};

export const getNotificationPermission = () => {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'default';
  return Notification.permission;
};

export const getPushUnsupportedReason = () => {
  if (typeof window === 'undefined') return 'Unavailable in this environment.';
  if (!window.isSecureContext) {
    return `Lock-screen alerts need HTTPS (or localhost). Current origin: ${window.location.origin}`;
  }
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
  if (isIOS && !isStandalone) {
    return 'On iPhone, tap Share → Add to Home Screen and open Kuefy from the icon to enable alerts.';
  }
  const missing = [];
  if (!('serviceWorker' in navigator)) missing.push('ServiceWorker');
  if (!('PushManager' in window)) missing.push('PushManager');
  if (!('Notification' in window)) missing.push('Notification');
  if (missing.length > 0) {
    return `Lock-screen alerts unsupported in this browser (${missing.join(', ')}). Open in Chrome or Safari.`;
  }
  return null;
};

export const registerPushForTicket = async (publicToken) => {
  if (!isPushSupported()) {
    throw new Error('Push notifications are not supported on this browser.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted.');
  }

  const registration = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  const res = await ticketApi.getVapidPublicKey();
  const publicKey = res?.data?.publicKey;
  if (!publicKey) {
    throw new Error('Could not retrieve push configuration from server.');
  }

  const convertedVapidKey = urlBase64ToUint8Array(publicKey);
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertedVapidKey,
    });
  }

  await ticketApi.subscribePush(publicToken, subscription.toJSON());
  return true;
};
