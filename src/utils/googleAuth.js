const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

let gisLoadPromise = null;

export const loadGoogleIdentityScript = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in the browser.'));
  }

  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(window.google);
  }

  if (gisLoadPromise) return gisLoadPromise;

  gisLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google), { once: true });
      existing.addEventListener('error', () => {
        gisLoadPromise = null;
        reject(new Error('Failed to load Google Sign-In. Please check your internet connection.'));
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.oauth2) {
        resolve(window.google);
      } else {
        gisLoadPromise = null;
        reject(new Error('Google Sign-In failed to initialize.'));
      }
    };
    script.onerror = () => {
      gisLoadPromise = null;
      reject(new Error('Unable to reach Google Sign-In. Please check your connection and try again.'));
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
};

/**
 * Opens Google's official OAuth2 popup using Authorization Code flow (`ux_mode: 'popup'`).
 * Returns a single-use authorization code to be exchanged and verified strictly on the backend.
 */
export const requestGoogleAuthCode = async () => {
  const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    throw new Error('Google Sign-In is not configured.');
  }

  const google = await loadGoogleIdentityScript();

  return new Promise((resolve, reject) => {
    let settled = false;

    const client = google.accounts.oauth2.initCodeClient({
      client_id: clientId,
      scope: 'openid email profile',
      ux_mode: 'popup',
      select_account: true,
      callback: (response) => {
        if (settled) return;
        settled = true;
        if (response?.error) {
          reject(new Error(response.error_description || 'Google sign-in was cancelled.'));
          return;
        }
        if (!response?.code) {
          reject(new Error('Google did not return an authorization code. Please try again.'));
          return;
        }
        resolve(response.code);
      },
      error_callback: (err) => {
        if (settled) return;
        settled = true;
        if (err?.type === 'popup_closed') {
          reject(new Error('POPUP_CLOSED'));
          return;
        }
        if (err?.type === 'popup_failed_to_open') {
          reject(new Error('Please allow popups for this site to continue with Google.'));
          return;
        }
        reject(new Error('Google sign-in could not be completed. Please try again.'));
      }
    });

    client.requestCode();
  });
};
