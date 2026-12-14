import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { medicines as demoMedicines } from '../data/medicines';
import { paths } from '../config/routes';
import { backendReady } from '../config/backend';
import { readProfile, readRecords, persistProfile, persistRecords } from '../services/storage';
import { generateDemoRecords } from '../data/demoHistory';
import { mergeHistory, filterHistory } from '../utils/history';
import { readHistoryDays } from '../utils/navigation';
import { doseKey, historyFromApi } from '../services/mappers';
import { pictureFor } from '../utils/medicineImage';
import { confirmPrescription, loadCurrentDoses, loadDoseHistory, loadTreatment, registerDose } from '../services/backend';
import { readPhoto } from '../services/prescription';
import { ApiError } from '../services/api';
import { logout, signedInUser } from '../services/auth';
const todayKey = () => new Date().toLocaleDateString('en-CA');
// Con estas respuestas la confirmación terminó. KEPT_CURRENT también puede guardar las otras medicinas.
const FINAL_OUTCOMES = ['CONFIRMED', 'ALREADY_SAVED', 'KEPT_CURRENT'];
const errorText = (error, fallback) => (error instanceof ApiError || error instanceof Error ? error.message : fallback);
export default function useAppState() {
  const [page, setPage] = useState(() => Object.keys(paths).find(key => paths[key] === window.location.pathname) || 'home');
  const [records, setRecords] = useState(readRecords);
  const [notice, setNotice] = useState('');
  const [history, setHistory] = useState(() => new URLSearchParams(window.location.search).get('vista') === 'historial');
  const [readStep, setReadStep] = useState('upload');
  const [example, setExample] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [preview, setPreview] = useState(null);
  const [profilePanel, setProfilePanel] = useState(null);
  const [profile, setProfile] = useState(readProfile);
  // Con el backend conectado la lista arranca vacía: la llena GET /medicines.
  const [medicines, setMedicines] = useState(() => (backendReady ? [] : demoMedicines));
  const [doses, setDoses] = useState([]);
  const [doseMessage, setDoseMessage] = useState('');
  const [apiHistory, setApiHistory] = useState(null);
  const [takenNow, setTakenNow] = useState(() => new Set());
  const [reading, setReading] = useState(null);
  const name = profile.name;
  // El saludo y los avisos usan el nombre solo si la cuenta tiene uno guardado.
  const firstName = name ? name.split(' ')[0] : '';
  // El historial de ejemplo es solo para la demostración sin servidor.
  const [demoRecords] = useState(() => (backendReady ? [] : generateDemoRecords()));
  const [historyDays, setHistoryDays] = useState(readHistoryDays);
  // La identidad que se muestra es la de la sesión real: el correo con el que se entró.
  useEffect(() => {
    if (!backendReady) return;
    let cancelled = false;
    signedInUser().then(user => {
      const email = user?.signInDetails?.loginId || user?.username || '';
      if (!cancelled && email) setProfile(current => ({
        ...current,
        email
      }));
    }).catch(() => {
      // Sin sesión no hay correo que mostrar.
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(window.location.search).get('medicamento'));
  const fileRef = useRef(null);
  const contentRef = useRef(null);
  // Un segundo toque mientras se guarda podría marcar también la toma siguiente.
  const saving = useRef(false);
  const taken = records.filter(record => record.date === todayKey());
  // Lo que ya se marcó hoy, según el historial del backend.
  const takenToday = new Set((apiHistory || [])
    .filter(record => record.date === todayKey() && record.status === 'taken')
    .map(record => record.id));
  const done = med => {
    if (!med) return false;
    // Una toma se compara por su hora programada: la misma medicina puede tocar dos veces al día.
    if (med.dateTime) {
      if (takenNow.has(doseKey(med))) return true;
      return (apiHistory || []).some(record => record.status === 'taken' && record.scheduledAt === med.dateTime);
    }
    // Ya se marcó hoy, pero si le queda otra toma hoy todavía no está lista.
    if (med.nextDose?.dateTime.slice(0, 10) === todayKey()) return false;
    return takenToday.has(med.id) || taken.some(record => record.id === med.id);
  };
  // La pendiente más cercana. Las que no tienen hora fija van al final.
  const doseOrder = med => med.nextDose?.dateTime || '9999';
  const next = medicines.filter(med => !done(med))
    .sort((a, b) => doseOrder(a).localeCompare(doseOrder(b)))[0];
  const current = backendReady ? doses[0] || null : medicines.find(med => med.id === selectedId) || next;
  const allHistory = apiHistory ?? mergeHistory(records, demoRecords);
  // El backend ya filtra por días; acá solo queda el filtro por medicina.
  const historyRecords = apiHistory
    ? selectedId ? apiHistory.filter(record => record.id === selectedId) : apiHistory
    : filterHistory(allHistory, historyDays, selectedId);
  const historyFromBackend = Boolean(apiHistory);
  async function refreshHistory() {
    try {
      setApiHistory(historyFromApi(await loadDoseHistory(historyDays)));
    } catch {
      // Se queda el historial que ya está en pantalla.
    }
  }
  async function refreshDoses() {
    try {
      const currentDoses = await loadCurrentDoses(pictureFor);
      setDoses(currentDoses.doses);
      setDoseMessage(currentDoses.phrases[0] || '');
    } catch {
      // Se queda lo que ya está en pantalla.
    }
  }
  /** Devuelve la lista nueva, o una vacía si no hubo respuesta. */
  async function refreshMedicines() {
    try {
      const steps = await loadTreatment(pictureFor);
      setMedicines(steps);
      return steps;
    } catch {
      // Se queda la lista que ya está en pantalla.
      return [];
    }
  }
  // Guardar una fórmula o marcar una toma cambia las tres cosas: medicinas, tomas e historial.
  function refreshAll() {
    return Promise.all([refreshMedicines(), refreshDoses(), refreshHistory()]);
  }
  // En el celular la aplicación queda abierta de un día para otro: al volver, "Mañana" ya sería hoy.
  const refreshOnReturn = useEffectEvent(() => {
    if (document.visibilityState === 'visible' && !saving.current) refreshAll();
  });
  useEffect(() => {
    if (!backendReady) return;
    const onVisibilityChange = () => refreshOnReturn();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);
  useEffect(() => {
    if (!backendReady) return;
    let cancelled = false;
    loadDoseHistory(historyDays)
      .then(payload => {
        if (!cancelled) setApiHistory(historyFromApi(payload));
      })
      .catch(() => {
        // Sin respuesta del backend se queda el historial de ejemplo.
      });
    return () => {
      cancelled = true;
    };
  }, [historyDays]);
  useEffect(() => {
    if (!backendReady) return;
    let cancelled = false;
    async function load() {
      try {
        const steps = await loadTreatment(pictureFor);
        // La lista es la del servidor, aunque venga vacía: con el backend conectado no se
        // rellena con datos de ejemplo.
        if (!cancelled) setMedicines(steps);
      } catch {
        // Sin respuesta del backend se queda la lista de ejemplo.
      }
      try {
        const currentDoses = await loadCurrentDoses(pictureFor);
        if (!cancelled) {
          setDoses(currentDoses.doses);
          setDoseMessage(currentDoses.phrases[0] || '');
        }
      } catch {
        // Igual: la pantalla muestra su texto de siempre.
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    window.dispatchEvent(new Event('mediai:page-change'));
  }, [page, readStep, history, historyDays, selectedId, records, profile]);
  useEffect(() => {
    const pop = () => {
      setPage(Object.keys(paths).find(key => paths[key] === window.location.pathname) || 'home');
      setSelectedId(new URLSearchParams(window.location.search).get('medicamento'));
      setHistory(new URLSearchParams(window.location.search).get('vista') === 'historial');
      setHistoryDays(readHistoryDays());
      setReadStep('upload');
      setPreview(null);
      setProfilePanel(null);
      setReading(null);
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (readStep !== 'processing') return;
    // Con el backend conectado la lectura responde sola; el temporizador es solo para la demostración.
    if (backendReady && !example) return;
    const timer = setTimeout(() => {
      setReadStep(example ? 'confirm' : 'error');
      if (!example) {
        setPreview(null);
        setAttempts(value => value + 1);
      }
    }, 2800);
    return () => clearTimeout(timer);
  }, [readStep, example]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);
  function navigate(destination, medId = null, showHistory = false) {
    if (destination === 'login') logout();
    setSelectedId(medId);
    setPage(destination);
    setHistory(showHistory);
    setProfilePanel(null);
    setPreview(null);
    setReadStep('upload');
    setReading(null);
    const params = new URLSearchParams();
    if (medId) params.set('medicamento', medId);
    if (showHistory) {
      params.set('vista', 'historial');
      params.set('periodo', String(historyDays));
    }
    window.history.pushState({}, '', paths[destination] + (params.size ? `?${params}` : ''));
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    });
    setTimeout(() => contentRef.current?.focus(), 0);
  }
  // Una toma del backend se marca con la medicina y la hora que entregó GET /doses/current.
  async function markOnServer(med) {
    // Las medicinas de la lista no traen esa hora: se pide la toma vigente, porque la de pantalla puede ser vieja.
    const dose = med.dateTime ? med : (await loadCurrentDoses(pictureFor)).doses.find(item => item.id === med.id);
    if (!dose) {
      const updated = (await refreshMedicines()).find(item => item.id === med.id);
      setNotice(updated?.nextDose
        ? `Todavía no es hora de ${med.name}. Próxima toma: ${updated.time}`
        : `No hay una toma de ${med.name} para marcar ahora.`);
      return;
    }
    await registerDose(dose.id, dose.dateTime);
    setTakenNow(value => new Set(value).add(doseKey(dose)));
    setNotice(`${med.name}: toma registrada.${firstName ? ` ¡Muy bien, ${firstName}!` : ''}`);
    await refreshAll();
  }
  async function markTaken(med) {
    if (done(med)) return;
    if (backendReady) {
      if (saving.current) return;
      saving.current = true;
      try {
        await markOnServer(med);
      } catch (error) {
        setNotice(errorText(error, 'No pudimos registrar la toma. Inténtalo de nuevo.'));
      } finally {
        saving.current = false;
      }
      return;
    }
    const updated = [...records, {
      id: med.id,
      date: todayKey(),
      at: new Date().toISOString()
    }];
    setRecords(updated);
    try {
      persistRecords(updated);
      setNotice(`${med.name}: toma registrada.${firstName ? ` ¡Muy bien, ${firstName}!` : ''}`);
    } catch {
      setNotice('La toma se registró para esta sesión. El navegador no permite guardarla.');
    }
  }
  function openHistory(medId = null) {
    navigate('takes', medId, true);
  }
  function changeTakesView(showHistory) {
    setHistory(showHistory);
    setSelectedId(null);
    window.history.replaceState({}, '', paths.takes + (showHistory ? `?vista=historial&periodo=${historyDays}` : ''));
  }
  function updateHistoryFilter(days, medId) {
    setHistoryDays(days);
    setSelectedId(medId);
    const params = new URLSearchParams({
      vista: 'historial',
      periodo: String(days)
    });
    if (medId) params.set('medicamento', medId);
    window.history.replaceState({}, '', paths.takes + '?' + params);
  }
  function saveProfile(value) {
    try {
      persistProfile(value);
      setProfile(value);
      setNotice('Tus cambios se guardaron en este dispositivo.');
    } catch {
      setNotice('No se pudieron guardar los cambios. Prueba con una foto más pequeña.');
    }
  }
  async function sendPhoto(file) {
    setReading(null);
    try {
      const result = await readPhoto(file, attempts + 1);
      const outcome = result.reading?.outcome;
      if (outcome === 'LEGIBLE') {
        setReading({
          ...result,
          phrases: result.reading?.message?.phrases || [],
          // La API manda nombre, dosis y forma; acá se les pone la imagen de la forma.
          medicines: (result.reading?.medicines || []).map((medicine, index) => ({
            id: `${medicine.name || 'medicina'}-${index}`,
            name: medicine.name || '',
            dose: medicine.dose || '',
            image: pictureFor(medicine.form)
          })),
          question: false
        });
        setReadStep('confirm');
        return;
      }
      // RETAKE_PHOTO deja la tarjeta de reintento; ASK_FOR_HELP, la de la farmacia.
      // Las frases de la respuesta explican el motivo ("La foto salió oscura").
      setReading({
        ...result,
        phrases: result.reading?.message?.phrases || [],
        question: false
      });
      setAttempts(outcome === 'ASK_FOR_HELP' ? 2 : 1);
      setPreview(null);
      setReadStep('error');
    } catch (error) {
      setPreview(null);
      setAttempts(value => value + 1);
      setReadStep('error');
      setNotice(errorText(error, 'No pudimos leer la fórmula. Inténtalo de nuevo.'));
    }
  }
  function selectPhoto(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice('Selecciona una imagen JPG, PNG o WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setNotice('La imagen debe pesar menos de 10 MB.');
      return;
    }
    setExample(false);
    setPreview(URL.createObjectURL(file));
    setReadStep('processing');
    if (backendReady) sendPhoto(file);
  }
  /** `answer` responde a ASK_CHANGE y `firstDoseAt` a ASK_FIRST_DOSE. La segunda llamada repite la primera respuesta. */
  async function confirmReading(answer = null, firstDoseAt = null) {
    if (!reading?.prescriptionId) {
      setPreview(null);
      setReadStep('deleted');
      return;
    }
    if (saving.current) return;
    saving.current = true;
    try {
      const response = await confirmPrescription(reading.prescriptionId, { answer, firstDoseAt });
      const outcome = response?.outcome;
      // Estas dos no guardan nada: preguntan si el médico cambió la fórmula o cuándo es la primera toma.
      if (outcome === 'ASK_CHANGE' || outcome === 'ASK_FIRST_DOSE') {
        const phrases = response?.message?.phrases || [];
        setReading(value => (value ? {
          ...value,
          phrases,
          answer,
          question: outcome === 'ASK_CHANGE',
          asksFirstDose: outcome === 'ASK_FIRST_DOSE'
        } : value));
        // La pregunta queda de título en la tarjeta: no hace falta repetirla en el aviso.
        return;
      }
      // Sin una respuesta conocida no se sabe si quedó guardada: no se puede dar por terminada.
      if (!FINAL_OUTCOMES.includes(outcome)) {
        setNotice('No pudimos guardar la receta. Inténtalo de nuevo.');
        return;
      }
      setReading(null);
      setPreview(null);
      setReadStep('deleted');
    } catch (error) {
      // El mensaje de un 400 es para quien programa. Acá pasa si la pregunta quedó abierta más de una hora.
      setNotice(firstDoseAt && error.code === 'INVALID_REQUEST'
        ? 'Esa hora ya no se puede usar. Elige otra, por favor.'
        : errorText(error, 'No pudimos guardar la receta. Inténtalo de nuevo.'));
      return;
    } finally {
      saving.current = false;
    }
    await refreshAll();
  }
  useEffect(() => {
    if (page !== 'splash') return;
    const timer = setTimeout(() => {
      setPage('login');
      window.history.replaceState({}, '', paths.login);
    }, 2400);
    return () => clearTimeout(timer);
  }, [page]);
  function startFormula() {
    navigate('upload');
    if (window.matchMedia('(max-width: 760px)').matches) setReadStep('camera');
  }
  function exampleFormula() {
    setExample(true);
    setReading(null);
    setPreview(null);
    setReadStep('processing');
  }
  function reviewAgain() {
    setReading(null);
    setPreview(null);
    setReadStep(window.matchMedia('(max-width: 760px)').matches ? 'camera' : 'upload');
  }
  return {
    page,
    notice,
    history,
    readStep,
    example,
    attempts,
    preview,
    profilePanel,
    profile,
    name,
    medicines,
    doses,
    doseMessage,
    reading,
    historyFromBackend,
    historyDays,
    selectedId,
    fileRef,
    contentRef,
    next,
    current,
    done,
    allHistory,
    historyRecords,
    navigate,
    markTaken,
    openHistory,
    changeTakesView,
    updateHistoryFilter,
    saveProfile,
    selectPhoto,
    confirmReading,
    startFormula,
    exampleFormula,
    reviewAgain,
    setNotice,
    setPreview,
    setReadStep,
    setProfilePanel
  };
}
