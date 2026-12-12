import { DEFAULT_PROFILE } from '../data/demoProfile';
import { medicines } from '../data/medicines';
export function readProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem('mediai-perfil') || 'null');
    if (!saved || typeof saved !== 'object') return {
      ...DEFAULT_PROFILE
    };
    return Object.fromEntries(Object.entries(DEFAULT_PROFILE).map(([key, fallback]) => [key, typeof saved[key] === 'string' ? saved[key] : fallback]));
  } catch {
    return {
      ...DEFAULT_PROFILE
    };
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
