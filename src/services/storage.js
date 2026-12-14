import { DEFAULT_PROFILE } from '../data/demoProfile';
import { medicines } from '../data/medicines';
import { backendReady } from '../config/backend';
// Con el backend conectado el perfil arranca vacío: el de ejemplo (Carmen López) es solo
// para la demostración sin servidor, nunca para una cuenta real.
const emptyProfile = () => Object.fromEntries(Object.keys(DEFAULT_PROFILE).map(key => [key, '']));
const fallbackProfile = () => (backendReady ? emptyProfile() : {
  ...DEFAULT_PROFILE
});
export function readProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem('mediai-perfil') || 'null');
    if (!saved || typeof saved !== 'object') return fallbackProfile();
    return Object.fromEntries(Object.entries(DEFAULT_PROFILE).map(([key, fallback]) => [key, typeof saved[key] === 'string' ? saved[key] : backendReady ? '' : fallback]));
  } catch {
    return fallbackProfile();
  }
}
export function readRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem('mediai-tomas') || '[]');
    return Array.isArray(saved) ? saved.filter(r => r && medicines.some(m => m.id === r.id) && typeof r.date === 'string' && !Number.isNaN(Date.parse(r.at))) : [];
  } catch {
    return [];
  }
}
export function persistProfile(profile) {
  localStorage.setItem('mediai-perfil', JSON.stringify(profile));
}
export function persistRecords(records) {
  localStorage.setItem('mediai-tomas', JSON.stringify(records));
}
