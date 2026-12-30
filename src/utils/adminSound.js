/**
 * Admin Dashboard Sound Engine (Web Audio API)
 * Strictly scoped to Admin Dashboard:
 * 1. Click Sound: user's uploaded pop-up sound (trimmed to pop-up segment 0.275s-0.645s)
 * 2. Notification Sound: user's uploaded notification chime (plays on new admin notifications & reminders)
 */
import adminPopupAudioUrl from '../assets/admin-popup.mp3';
import adminNotificationAudioUrl from '../assets/admin-notification.mp3';

const STORAGE_KEY = 'glamgirls_admin_sound_enabled';

// Exact pop-up segment inside admin-popup.mp3 (skips 0.00s-0.275s intro & trailing silence)
const POP_START_OFFSET_SEC = 0.275;
const POP_DURATION_SEC = 0.37;

let audioCtx = null;
let popupBuffer = null;
let popupLoadPromise = null;
let notifBuffer = null;
let notifLoadPromise = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const ensurePopupBuffer = () => {
  if (popupBuffer) return Promise.resolve(popupBuffer);
  if (popupLoadPromise) return popupLoadPromise;

  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve(null);

  popupLoadPromise = fetch(adminPopupAudioUrl)
    .then((res) => res.arrayBuffer())
    .then((arrBuf) => ctx.decodeAudioData(arrBuf))
    .then((buf) => {
      popupBuffer = buf;
      return buf;
    })
    .catch((err) => {
      popupLoadPromise = null;
      console.error('Failed to decode admin pop-up sound:', err);
      return null;
    });

  return popupLoadPromise;
};

const ensureNotificationBuffer = () => {
  if (notifBuffer) return Promise.resolve(notifBuffer);
  if (notifLoadPromise) return notifLoadPromise;

  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve(null);

  notifLoadPromise = fetch(adminNotificationAudioUrl)
    .then((res) => res.arrayBuffer())
    .then((arrBuf) => ctx.decodeAudioData(arrBuf))
    .then((buf) => {
      notifBuffer = buf;
      return buf;
    })
    .catch((err) => {
      notifLoadPromise = null;
      console.error('Failed to decode admin notification sound:', err);
      return null;
    });

  return notifLoadPromise;
};

export const preloadAdminSound = () => {
  if (isAdminSoundEnabled()) {
    ensurePopupBuffer();
    ensureNotificationBuffer();
  }
};

export const isAdminSoundEnabled = () => {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
};

export const setAdminSoundEnabled = (enabled) => {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
};

const playBufferSlice = (ctx, buffer, offset, duration, volume = 0.75) => {
  try {
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();

    source.buffer = buffer;

    const safeOffset = Math.min(offset, Math.max(0, buffer.duration - 0.05));
    const safeDuration = duration
      ? Math.min(duration, Math.max(0.05, buffer.duration - safeOffset))
      : Math.max(0.05, buffer.duration - safeOffset);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.setValueAtTime(volume, now + Math.max(0.01, safeDuration - 0.04));
    gain.gain.exponentialRampToValueAtTime(0.001, now + safeDuration);

    source.connect(gain);
    gain.connect(ctx.destination);

    source.start(now, safeOffset, safeDuration);
  } catch {
    // Never interrupt UI interactions if audio fails
  }
};

/**
 * Play ONLY the trimmed pop-up sound on Admin Dashboard clicks
 */
export const playAdminClickSound = () => {
  if (!isAdminSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (popupBuffer) {
    playBufferSlice(ctx, popupBuffer, POP_START_OFFSET_SEC, POP_DURATION_SEC, 0.75);
    return;
  }

  ensurePopupBuffer().then((buf) => {
    if (buf && isAdminSoundEnabled()) {
      playBufferSlice(ctx, buf, POP_START_OFFSET_SEC, POP_DURATION_SEC, 0.75);
    }
  });
};

/**
 * Play the uploaded notification chime when a new Admin notification or order reminder arrives
 */
export const playAdminNotificationSound = () => {
  if (!isAdminSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (notifBuffer) {
    playBufferSlice(ctx, notifBuffer, 0, null, 0.85);
    return;
  }

  ensureNotificationBuffer().then((buf) => {
    if (buf && isAdminSoundEnabled()) {
      playBufferSlice(ctx, buf, 0, null, 0.85);
    }
  });
};
