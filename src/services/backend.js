// Las seis rutas del backend. El contrato está en el README del repositorio del backend.
import { api, uploadToS3 } from './api';
import { backendReady } from '../config/backend';
import { medicineFromDose, medicineFromStep } from './mappers';

export { uploadToS3 };

export function isBackendReady() {
  return backendReady;
}

/** GET /medicines?speed=normal|slow */
export async function loadTreatment(pictureFor, speed = 'normal') {
  const data = await api.get(`/medicines?speed=${encodeURIComponent(speed)}`);
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  return steps.map(step => medicineFromStep(step, pictureFor));
}

/** GET /doses/current */
export async function loadCurrentDoses(pictureFor) {
  const data = await api.get('/doses/current');
  return {
    doses: (data?.doses || []).map(dose => medicineFromDose(dose, pictureFor)),
    phrases: data?.message?.phrases || [],
    audioUrl: data?.message?.audioUrl || null
  };
}

/** GET /doses?days= — historial de tomas de los últimos días, hoy incluido. */
export function loadDoseHistory(days) {
  return api.get(`/doses?days=${encodeURIComponent(days)}`);
}

/** POST /doses — los valores salen de GET /doses/current, sin modificarlos. */
export function registerDose(medicineId, dateTime) {
  return api.post('/doses', { medicineId, dateTime });
}

/** GET /prescriptions/upload-url */
export function requestPhotoUpload() {
  return api.get('/prescriptions/upload-url');
}

/** POST /prescriptions/{id}/reading */
export function readPrescription(prescriptionId, attempt) {
  return api.post(`/prescriptions/${encodeURIComponent(prescriptionId)}/reading`, { attempt });
}

/**
 * POST /prescriptions/{id}/confirmation
 * `firstDoseAt` es una hora local sin zona y solo se envía si existe: el backend rechaza los campos que no conoce.
 */
export function confirmPrescription(prescriptionId, { replacedPrescriptionId = null, answer = null, firstDoseAt = null } = {}) {
  return api.post(`/prescriptions/${encodeURIComponent(prescriptionId)}/confirmation`, {
    replacedPrescriptionId,
    answer,
    ...(firstDoseAt && { firstDoseAt })
  });
}
