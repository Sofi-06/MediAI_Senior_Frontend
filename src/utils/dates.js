export function dateKey(value = new Date()) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
/** "2026-12-14T09:20:00", en el reloj de la persona: toISOString() la pasaría a UTC y correría la hora. */
export function localDateTime(date) {
  return `${dateKey(date)}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:00`;
}
/** Primera toma "Ahora": se redondea hacia abajo a 5 minutos para que las horas sean fáciles de leer. */
export function firstDoseNow(now = new Date()) {
  const date = new Date(now);
  date.setMinutes(Math.floor(date.getMinutes() / 5) * 5);
  return localDateTime(date);
}
/** Primera toma a la hora elegida ("13:50"). Si hoy ya pasó, es la de mañana. Sin hora devuelve ''. */
export function firstDoseAtClock(clock, now = new Date()) {
  const match = /^(\d{2}):(\d{2})/.exec(clock || '');
  if (!match) return '';
  const date = new Date(now);
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  const currentMinute = new Date(now);
  currentMinute.setSeconds(0, 0);
  if (date < currentMinute) date.setDate(date.getDate() + 1);
  return localDateTime(date);
}
