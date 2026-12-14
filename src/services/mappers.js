// Traduce lo que responde la API a la forma que ya usan las pantallas.
// Son funciones puras: no llaman a la red ni dependen del navegador.
import { dateKey } from '../utils/dates.js';

const MEAL_LABELS = {
  FASTING: 'En ayunas',
  BEFORE_BREAKFAST: 'Antes del desayuno',
  BREAKFAST: 'Desayuno',
  AFTER_BREAKFAST: 'Después del desayuno',
  BEFORE_LUNCH: 'Antes del almuerzo',
  LUNCH: 'Almuerzo',
  AFTER_LUNCH: 'Después del almuerzo',
  BEFORE_DINNER: 'Antes de la cena',
  DINNER: 'Cena',
  AFTER_DINNER: 'Después de la cena',
  BEDTIME: 'Antes de dormir'
};

/** "8:00 a. m.", igual que los textos que ya muestra la aplicación. Con espacios duros, para que no se parta en dos líneas. */
export function formatClock(hour, minute) {
  const h = Number(hour);
  const m = Number(minute);
  if (!Number.isInteger(h) || h < 0 || h > 23) return '';
  const suffix = h < 12 ? 'a.\u00a0m.' : 'p.\u00a0m.';
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve}:${String(Number.isInteger(m) ? m : 0).padStart(2, '0')}\u00a0${suffix}`;
}

/** "14:00:00" → "2:00 p. m." */
export function clockFromHour(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ''));
  return match ? formatClock(match[1], match[2]) : '';
}

/**
 * "2026-12-14T14:00:00" → "2:00 p. m."
 * La API manda las fechas sin zona y en el reloj de la persona: se leen tal cual, sin pasar por Date.
 */
export function clockFromLocalDateTime(value) {
  const match = /T(\d{2}):(\d{2})/.exec(String(value || ''));
  return match ? formatClock(match[1], match[2]) : '';
}

export function mealLabel(moment) {
  return MEAL_LABELS[moment] || '';
}

/** La API no manda un texto de horario: o vienen horas, o vienen comidas. */
export function clockLabel(hours = [], mealMoments = []) {
  if (Array.isArray(hours) && hours.length) return clockFromHour(hours[0]);
  if (Array.isArray(mealMoments) && mealMoments.length) return mealLabel(mealMoments[0]);
  return '';
}

/**
 * Hora de referencia de cada comida. Es una copia de la regla del backend
 * (MealMoment.referenceHour, en MediAI_Senior_Backend, domain/enums/MealMoment.java).
 * Allá esa hora solo sirve para saber qué toca ahora y nunca se le muestra a la persona;
 * acá sirve para reconocer a qué comida corresponde una toma del historial. Si cambia allá,
 * hay que cambiarla acá.
 */
const MEAL_REFERENCE_HOURS = {
  FASTING: 6,
  BEFORE_BREAKFAST: 7,
  BREAKFAST: 7,
  AFTER_BREAKFAST: 7,
  BEFORE_LUNCH: 12,
  LUNCH: 12,
  AFTER_LUNCH: 12,
  BEFORE_DINNER: 19,
  DINNER: 19,
  AFTER_DINNER: 19,
  BEDTIME: 21
};

/** "06:00:00" → { hour: 6, minute: 0 } */
function clockParts(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ''));
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : null;
}

/** "2026-12-14" + 14 → "2026-12-14T14:00:00", el formato de fecha y hora de la API. */
function localDateTime(date, hour, minute = 0) {
  if (!date) return '';
  return `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;
}

/**
 * Las tomas de un día según lo que manda `GET /medicines`: una fila por cada hora o por cada
 * comida de la medicina. No se inventa ninguna hora: si el servidor no manda horario, la lista
 * queda vacía.
 */
export function scheduledDoses(medicine, date) {
  const id = medicine?.medicineId || medicine?.id || '';
  const rows = [];
  (Array.isArray(medicine?.hours) ? medicine.hours : []).forEach(value => {
    const parts = clockParts(value);
    if (!parts) return;
    rows.push({
      id,
      dateTime: localDateTime(date, parts.hour, parts.minute),
      time: formatClock(parts.hour, parts.minute),
      mealMoment: null
    });
  });
  (Array.isArray(medicine?.mealMoments) ? medicine.mealMoments : []).forEach(moment => {
    const reference = MEAL_REFERENCE_HOURS[moment];
    rows.push({
      id,
      dateTime: reference === undefined ? '' : localDateTime(date, reference),
      time: mealLabel(moment),
      mealMoment: moment
    });
  });
  return rows;
}

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

/** '' si es hoy; si no, "Mañana", "Ayer" o "Miércoles 16". */
function dayLabel(dateTime, now) {
  const day = String(dateTime || '').slice(0, 10);
  const dayFromToday = days => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    return dateKey(date);
  };
  if (!day || day === dayFromToday(0)) return '';
  if (day === dayFromToday(1)) return 'Mañana';
  if (day === dayFromToday(-1)) return 'Ayer';
  const date = new Date(`${day}T12:00:00`);
  return `${capitalize(date.toLocaleDateString('es-CO', { weekday: 'long' }))} ${date.getDate()}`;
}

/** "5:20 p. m.", "Mañana, 6:00 a. m." o "Mañana, desayuno". Con comida, la hora es solo de referencia. */
export function nextDoseLabel({ dateTime, mealMoment }, now = new Date()) {
  const day = dayLabel(dateTime, now);
  const moment = mealMoment ? mealLabel(mealMoment) : clockFromLocalDateTime(dateTime);
  if (!day) return moment;
  return `${day}, ${mealMoment ? moment.toLowerCase() : moment}`;
}

/** Lo que se muestra como hora de la medicina: su próxima toma. */
function treatmentTime(step, now) {
  // Un backend anterior no manda `nextDose`: queda la primera hora del día.
  if (step?.nextDose === undefined) return clockLabel(step?.hours, step?.mealMoments);
  if (step.nextDose) return nextDoseLabel(step.nextDose, now);
  return step.frequency ? capitalize(step.frequency) : 'Sin hora fija';
}

/** Solo hay dos dibujos: cápsula para CAPSULE y tableta para el resto. */
export function imageKind(form) {
  return form === 'CAPSULE' ? 'capsule' : 'tablet';
}

/** Paso de `GET /medicines`. `pictureFor` recibe la forma y devuelve la imagen. */
export function medicineFromStep(step, pictureFor, now = new Date()) {
  return {
    id: step?.medicineId || '',
    name: step?.name || '',
    dose: step?.dose || '',
    strength: step?.strength || '',
    time: treatmentTime(step, now),
    nextDose: step?.nextDose,
    // Última toma del tratamiento: ese día `hours` puede traer horas posteriores. Un backend anterior no la manda.
    lastDose: step?.lastDose || null,
    // El horario completo: la lista de tomas de hoy necesita todas las horas, no solo la primera.
    hours: Array.isArray(step?.hours) ? step.hours : [],
    mealMoments: Array.isArray(step?.mealMoments) ? step.mealMoments : [],
    image: pictureFor(step?.form),
    prescriptionId: step?.prescriptionId || null,
    stepNumber: step?.stepNumber ?? null,
    totalSteps: step?.totalSteps ?? null,
    phrases: step?.message?.phrases || [],
    audioUrl: step?.message?.audioUrl || null
  };
}

/** Toma de `GET /doses/current`. Trae `dateTime`, que es lo que pide `POST /doses`. */
export function medicineFromDose(dose, pictureFor) {
  return {
    id: dose?.medicineId || '',
    name: dose?.name || '',
    dose: dose?.dose || '',
    strength: '',
    time: dose?.mealMoment ? mealLabel(dose.mealMoment) : clockFromLocalDateTime(dose?.dateTime),
    image: pictureFor(dose?.form),
    dateTime: dose?.dateTime || '',
    mealMoment: dose?.mealMoment || null
  };
}

/**
 * `GET /doses` → los registros que dibuja la pantalla del historial.
 * `WITHOUT_REGISTRATION` se muestra como "sin registro": no afirma que no se la haya tomado.
 */
export function historyFromApi(payload) {
  const doses = Array.isArray(payload?.doses) ? payload.doses : [];
  return doses.map(dose => ({
    id: dose?.medicineId || '',
    name: dose?.medicineName || '',
    dose: dose?.dose || '',
    date: dose?.date || '',
    scheduledAt: dose?.scheduledAt || '',
    at: dose?.administeredAt || null,
    status: dose?.administeredAt ? 'taken' : 'missed'
  }));
}

/** Una toma se identifica por medicina y hora: la misma medicina puede tocar dos veces al día. */
export function doseKey(medicine) {
  return `${medicine?.id || ''}|${medicine?.dateTime || ''}`;
}
