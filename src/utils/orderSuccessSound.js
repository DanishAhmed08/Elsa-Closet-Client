import applePaySoundUrl from '../assets/applepay.mp3';

let orderAudio = null;

const getOrderAudio = () => {
  if (typeof window === 'undefined') return null;
  if (!orderAudio) {
    orderAudio = new Audio(applePaySoundUrl);
    orderAudio.preload = 'auto';
    orderAudio.volume = 0.92;
  }
  return orderAudio;
};

/**
 * Call synchronously inside the "Place Order" submit/click gesture to unlock
 * audio playback on iOS/Safari/Chrome before the async API request finishes.
 */
export const primeOrderSuccessAudio = () => {
  try {
    const audio = getOrderAudio();
    if (!audio) return;
    audio.muted = true;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        })
        .catch(() => {
          audio.muted = false;
        });
    } else {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    }
  } catch {
    // Ignore autoplay unlock errors
  }
};

/**
 * Plays the user-provided applepay.mp3 sound upon successful order placement.
 */
export const playOrderSuccessSound = () => {
  try {
    const audio = getOrderAudio();
    if (!audio) return;
    audio.muted = false;
    audio.volume = 0.92;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  } catch {
    // Never interrupt checkout flow if audio playback is blocked
  }
};
