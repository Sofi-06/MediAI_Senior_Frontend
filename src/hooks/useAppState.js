import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { medicines as demoMedicines } from '../data/medicines';
import { paths } from '../config/routes';
import { backendReady } from '../config/backend';
import { readProfile, readRecords, persistProfile, persistRecords } from '../services/storage';
import { generateDemoRecords } from '../data/demoHistory';
import { mergeHistory, filterHistory } from '../utils/history';
import { readHistoryDays } from '../utils/navigation';
import { clockFromLocalDateTime, doseKey, historyFromApi, nextDoseLabel, scheduledDoses } from '../services/mappers';
import { pictureFor } from '../utils/medicineImage';
import { confirmPrescription, loadCurrentDoses, loadDoseHistory, loadTreatment, registerDose } from '../services/backend';
import { readPhoto } from '../services/prescription';
import { ApiError } from '../services/api';
import { logout, signedInUser } from '../services/auth';
const todayKey = () => new Date().toLocaleDateString('en-CA');
// Con estas respuestas la confirmación terminó. KEPT_CURRENT también puede guardar las otras medicinas.
const FINAL_OUTCOMES = ['CONFIRMED', 'ALREADY_SAVED', 'KEPT_CURRENT'];
const errorText = (error, fallback) => (error instanceof ApiError || error instanceof Error ? error.message : fallback);
// El servidor manda una frase por oración y sin punto final: se muestran seguidas.
const phrasesText = (phrases = []) => {
  const text = phrases.map(phrase => String(phrase).trim().replace(/\.$/, '')).filter(Boolean).join('. ');
  return text ? `${text}.` : '';
};
// La tarjeta de "¿Qué me toca ahora?". Una respuesta vacía del servidor no prueba que la
// persona ya terminó sus tomas: "todo listo" solo cuando el historial muestra una toma
// registrada hoy y ninguna quedó sin registro.
const DOSE_NOW = 'now';
const DOSE_PENDING = 'pending';
const DOSE_NEXT = 'next';
// La fórmula no trae hora para esa medicina ("cuando haya dolor"): se muestra la indicación, no una hora.
const DOSE_UNSCHEDULED = 'unscheduled';
const DOSE_DONE = 'done';
const DOSE_LOADING = 'loading';
const DOSE_ERROR = 'error';
const DOSE_EMPTY = 'empty';
// "2026-12-14T06:00:00" ya pasó, en el reloj del equipo.
const elapsed = (value, now = new Date()) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(value || ''));
  if (!match) return false;
  const at = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]));
  return at.getTime() <= now.getTime();
};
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
  // Si la consulta de la toma de ahora terminó y si falló: sin respuesta no se puede decir que ya terminó.
  const [dosesReady, setDosesReady] = useState(!backendReady);
  const [dosesFailed, setDosesFailed] = useState(false);
  // Si GET /medicines falló: la lista en pantalla puede estar vieja y hay que decirlo.
  const [medicinesFailed, setMedicinesFailed] = useState(false);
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
    // Una toma se compara por medicina y hora: la misma medicina puede tocar dos veces al día, y dos
    // medicinas pueden tocar a la misma hora.
    if (med.dateTime) {
      if (takenNow.has(doseKey(med))) return true;
      return (apiHistory || []).some(record => record.status === 'taken' && record.id === med.id && record.scheduledAt === med.dateTime);
    }
    // Ya se marcó hoy, pero si le queda otra toma hoy todavía no está lista.
    if (med.nextDose?.dateTime.slice(0, 10) === todayKey()) return false;
    return takenToday.has(med.id) || taken.some(record => record.id === med.id);
  };
  const next = medicines.find(med => !done(med));
  // La medicina que se abrió desde "Mis medicamentos" o Inicio: /ahora?medicamento=<id>.
  const selected = selectedId ? medicines.find(med => med.id === selectedId) : null;
  const current = backendReady ? doses[0] || null : selected || next;
  // Tomas de hoy según el servidor (o los registros locales de la demostración).
  const todayRecords = apiHistory
    ? apiHistory.filter(record => record.date === todayKey())
    : taken.map(record => ({ id: record.id, status: 'taken', scheduledAt: record.at || '' }));
  // Tomas de hoy, una por cada hora que manda el servidor. El estado sale de lo que el
  // servidor ya reportó: el historial del día, la toma abierta de /doses/current y la hora.
  // Una hora que ya pasó y el servidor no reportó no se dibuja: el backend ya filtró las
  // tomas por el inicio y el fin del tratamiento, y adivinarla sería inventar.
  const todayTakes = (() => {
    const today = todayKey();
    const historyToday = (apiHistory || []).filter(record => record.date === today);
    const rows = [];
    medicines.forEach(med => {
      // Sin backend (demostración) cada medicina es una sola toma, con el texto de hora que trae.
      if (!backendReady) {
        rows.push({ ...med, dateTime: '', status: done(med) ? 'taken' : 'open' });
        return;
      }
      const dayDoses = scheduledDoses(med, today);
      // "Cada 10 horas" cambia de horas cada día y llega sin `hours`: sus tomas de hoy son las que el
      // servidor ya reportó y la próxima.
      [
        ...historyToday.map(record => ({ id: record.id, dateTime: record.scheduledAt })),
        ...doses,
        ...(med.nextDose ? [{ id: med.id, ...med.nextDose }] : [])
      ].forEach(({ id, dateTime, mealMoment = null }) => {
        if (id !== med.id || dateTime.slice(0, 10) !== today || dayDoses.some(dose => dose.dateTime === dateTime)) return;
        dayDoses.push({ id, dateTime, mealMoment, time: nextDoseLabel({ dateTime, mealMoment }) });
      });
      // Antes de la próxima toma no hay otra pendiente: si empieza mañana, hoy no toca ninguna.
      // Un backend anterior no manda `nextDose` y ahí solo queda el horario.
      // Después de la última toma del tratamiento tampoco hay ninguna, aunque el horario siga.
      const isAhead = dose => !elapsed(dose.dateTime)
        && (med.nextDose === undefined || Boolean(med.nextDose && dose.dateTime >= med.nextDose.dateTime))
        && (!med.lastDose || dose.dateTime <= med.lastDose);
      dayDoses.forEach(dose => {
        const record = historyToday.find(item => item.id === dose.id && item.scheduledAt === dose.dateTime);
        const open = doses.some(item => item.id === dose.id && item.dateTime === dose.dateTime);
        const taken = takenNow.has(doseKey(dose)) || record?.status === 'taken';
        const status = taken ? 'taken' : open ? 'open' : record ? 'missed' : isAhead(dose) ? 'pending' : '';
        if (status) rows.push({ ...med, ...dose, status });
      });
    });
    return rows.sort((a, b) => String(a.dateTime).localeCompare(String(b.dateTime)));
  })();
  // La próxima toma que todavía no llega: la misma que muestra "¿Qué me toca ahora?".
  const nextTake = todayTakes.find(take => take.status === 'pending') || null;
  const doseCard = (() => {
    // Al abrir una medicina se muestra esa, aunque otra sea la que toca ahora. Sin esto, la pantalla
    // de una fórmula nueva (por ejemplo una sin hora fija) mostraba la medicina anterior.
    if (selected) {
      // Mientras no se sepa si hay una toma abierta no se puede decir que es "Ahora".
      if (!dosesReady) return {
        state: DOSE_LOADING
      };
      // La única toma que se puede marcar es la que el servidor tiene abierta para esa medicina.
      const open = doses.find(dose => dose.id === selected.id);
      if (open) return {
        ...open,
        state: DOSE_NOW
      };
      // Una toma de hoy con la hora cumplida y sin registro.
      const missed = todayRecords.filter(record => record.id === selected.id && record.status !== 'taken' && elapsed(record.scheduledAt)).sort((a, b) => String(a.scheduledAt).localeCompare(String(b.scheduledAt)))[0];
      if (missed) return {
        state: DOSE_PENDING,
        id: selected.id,
        name: selected.name,
        dose: selected.dose,
        time: clockFromLocalDateTime(missed.scheduledAt) || selected.time,
        image: selected.image
      };
      // Sin `nextDose` la fórmula puede no traer hora ("cuando haya dolor"): se muestra la indicación
      // que mandó el servidor, sin inventar una hora.
      if (!selected.nextDose) return {
        state: DOSE_UNSCHEDULED,
        id: selected.id,
        name: selected.name,
        dose: selected.dose,
        time: selected.time,
        image: selected.image
      };
      return {
        state: DOSE_NEXT,
        id: selected.id,
        name: selected.name,
        dose: selected.dose,
        time: nextDoseLabel(selected.nextDose),
        image: selected.image
      };
    }
    if (current) return {
      ...current,
      state: DOSE_NOW
    };
    if (!dosesReady) return {
      state: DOSE_LOADING
    };
    // Una toma con la hora cumplida y sin registro es una toma pendiente, no "todo listo".
    const overdue = todayRecords.filter(record => record.status !== 'taken' && elapsed(record.scheduledAt)).sort((a, b) => String(a.scheduledAt).localeCompare(String(b.scheduledAt)))[0];
    if (overdue) {
      const known = medicines.find(med => med.id === overdue.id) || {};
      return {
        state: DOSE_PENDING,
        id: overdue.id,
        name: overdue.name || known.name || '',
        dose: overdue.dose || known.dose || '',
        time: clockFromLocalDateTime(overdue.scheduledAt) || known.time || '',
        image: known.image || pictureFor(null)
      };
    }
    if (dosesFailed) return {
      state: DOSE_ERROR
    };
    // Queda una toma del día sin llegar: se muestra esa, no "ya terminó".
    if (nextTake) return {
      state: DOSE_NEXT,
      id: nextTake.id,
      name: nextTake.name || '',
      dose: nextTake.dose || '',
      time: nextTake.time || '',
      image: nextTake.image || pictureFor(null)
    };
    // "Todo listo" solo cuando el día no deja ninguna toma sin registrar.
    if (todayTakes.length ? todayTakes.every(take => take.status === 'taken') : todayRecords.some(record => record.status === 'taken')) return {
      state: DOSE_DONE
    };
    return {
      state: DOSE_EMPTY
    };
  })();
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
      setDoseMessage(phrasesText(currentDoses.phrases));
      setDosesFailed(false);
    } catch {
      // Se queda lo que ya está en pantalla, pero la pantalla ya no afirma que terminó.
      setDosesFailed(true);
    } finally {
      setDosesReady(true);
    }
  }
  async function refreshMedicines() {
    try {
      const steps = await loadTreatment(pictureFor);
      setMedicines(steps);
      setMedicinesFailed(false);
      return steps;
    } catch {
      // La lista que ya está en pantalla puede ser la de antes: se avisa en vez de dejarla como si nada.
      setMedicinesFailed(true);
      setNotice('No pudimos actualizar tus medicamentos. Revisa tu conexión.');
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
        if (!cancelled) setMedicinesFailed(false);
      } catch {
        // Sin respuesta del backend se queda la lista de ejemplo, pero la pantalla lo dice.
        if (!cancelled) setMedicinesFailed(true);
      }
      try {
        const currentDoses = await loadCurrentDoses(pictureFor);
        if (!cancelled) {
          setDoses(currentDoses.doses);
          setDoseMessage(phrasesText(currentDoses.phrases));
          setDosesFailed(false);
        }
      } catch {
        // Sin respuesta no se sabe si hay una toma pendiente: la pantalla lo dice así.
        if (!cancelled) setDosesFailed(true);
      } finally {
        if (!cancelled) setDosesReady(true);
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
  async function markTaken(med) {
    if (done(med)) return;
    if (backendReady) {
      if (saving.current) return;
      saving.current = true;
      try {
        // Se marca con la medicina y la hora que entregó GET /doses/current.
        await registerDose(med.id, med.dateTime);
        setTakenNow(value => new Set(value).add(doseKey(med)));
        setNotice(`${med.name}: toma registrada.${firstName ? ` ¡Muy bien, ${firstName}!` : ''}`);
      } catch (error) {
        setNotice(errorText(error, 'No pudimos registrar la toma. Inténtalo de nuevo.'));
      } finally {
        // También si falló: la toma de pantalla pudo quedar vieja.
        await refreshAll();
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
    medicinesFailed,
    doseMessage,
    reading,
    historyFromBackend,
    historyDays,
    selectedId,
    fileRef,
    contentRef,
    next,
    current: doseCard,
    todayTakes,
    nextTake,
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
