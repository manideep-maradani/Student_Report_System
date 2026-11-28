// Razorpay Checkout helper (client side).
// Set VITE_RAZORPAY_KEY_ID in the .env file (use a rzp_test_... key while testing).
// Without a key the Fees page falls back to a clearly labelled demo payment.
export const RAZORPAY_KEY = (import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
export const razorpayReady = RAZORPAY_KEY.startsWith('rzp_');

const SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let loading;
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  if (!loading) {
    loading = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = SRC;
      s.onload = () => resolve(true);
      s.onerror = () => { loading = null; resolve(false); };
      document.body.appendChild(s);
    });
  }
  return loading;
}

// Opens the Razorpay popup. amount is in rupees (converted to paise here).
// callbacks: onSuccess(paymentId), onFail(message), onDismiss()
export async function openCheckout({ amount, name, description, prefill, onSuccess, onFail, onDismiss }) {
  const ok = await loadRazorpay();
  if (!ok) { onFail('Could not load Razorpay. Check your internet connection and try again.'); return; }
  const rzp = new window.Razorpay({
    key: RAZORPAY_KEY,
    amount: Math.round(amount * 100),
    currency: 'INR',
    name,
    description,
    prefill,
    theme: { color: '#2f55a4' },
    handler: (res) => onSuccess(res.razorpay_payment_id),
    modal: { ondismiss: onDismiss },
  });
  rzp.on('payment.failed', (res) => onFail((res && res.error && res.error.description) || 'Payment failed. Please try again.'));
  rzp.open();
}

export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
