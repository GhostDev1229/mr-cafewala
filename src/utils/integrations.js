/**
 * INTEGRATION POINTS. Nothing here talks to a server yet.
 * Each function reports `demo: true` so the interface never claims something was sent or paid.
 * Replace the bodies with calls to YOUR backend. Never put secret keys in front-end code.
 */
const pause = () => new Promise((r) => setTimeout(r, 500));

export async function createOrder(order) {
  // e.g. POST /api/orders -> server creates a Razorpay/Stripe order -> open the provider checkout
  await pause();
  return { demo: true, order };
}
export async function sendContactMessage(message) {
  await pause();
  return { demo: true, message };
}
export async function subscribe(email) {
  await pause();
  return { demo: true, email };
}
