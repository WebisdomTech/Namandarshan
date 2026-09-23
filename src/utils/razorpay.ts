const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

let razorpayLoadPromise: Promise<void> | null = null;

/**
 * Lazily loads the Razorpay checkout.js script on demand.
 * SSR-safe, singleton promise that avoids duplicate script injections.
 */
export const loadRazorpay = (): Promise<void> => {
  // SSR safety guard
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Razorpay checkout is only available in the browser.'));
  }

  // If Razorpay is already available on window, resolve immediately
  if ((window as any).Razorpay) {
    return Promise.resolve();
  }

  // Reuse existing in-flight loading promise
  if (razorpayLoadPromise) {
    return razorpayLoadPromise;
  }

  razorpayLoadPromise = new Promise<void>((resolve, reject) => {
    // Check if script tag was already added to the DOM
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_CHECKOUT_URL}"]`
    );

    const onScriptLoaded = () => {
      if ((window as any).Razorpay) {
        resolve();
      } else {
        razorpayLoadPromise = null;
        reject(new Error('Razorpay SDK loaded, but window.Razorpay constructor is unavailable.'));
      }
    };

    const onScriptError = () => {
      razorpayLoadPromise = null;
      reject(new Error('Failed to load Razorpay payment gateway script. Please check your internet connection and try again.'));
    };

    if (existingScript) {
      if ((window as any).Razorpay) {
        resolve();
        return;
      }
      existingScript.addEventListener('load', onScriptLoaded, { once: true });
      existingScript.addEventListener('error', onScriptError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_CHECKOUT_URL;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = onScriptLoaded;
    script.onerror = onScriptError;
    document.body.appendChild(script);
  });

  return razorpayLoadPromise;
};
