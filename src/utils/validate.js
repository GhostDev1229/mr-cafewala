const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (v) => EMAIL.test(v.trim());
const digits = (v) => v.replace(/\D/g, '').length;

export function validateContact({ name, email, phone, message }) {
  const e = {};
  if (name.trim().length < 2) e.name = 'Enter your name.';
  if (!isEmail(email)) e.email = 'Enter an email like you@example.com.';
  if (phone.trim() && (digits(phone) < 10 || digits(phone) > 13)) e.phone = 'Enter 10 to 13 digits, or leave this empty.';
  if (message.trim().length < 10) e.message = 'Write at least 10 characters.';
  return e;
}
export function validateCheckout({ name, phone, mode, address }) {
  const e = {};
  if (name.trim().length < 2) e.name = 'Enter your name.';
  if (digits(phone) < 10 || digits(phone) > 13) e.phone = 'Enter 10 to 13 digits.';
  if (mode === 'delivery' && address.trim().length < 10) e.address = 'Enter the delivery address.';
  return e;
}
