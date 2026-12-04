export const passwordHint = "8–72 characters with uppercase, lowercase, a number and a symbol.";
export const passwordValid = value => new TextEncoder().encode(value).length <= 72 && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/.test(value);
export const emailValid = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
