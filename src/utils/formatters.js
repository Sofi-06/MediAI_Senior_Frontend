export function formatPhone(value) {
  const digits = value.replace(/\D/g, '');
  return `+57 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}
