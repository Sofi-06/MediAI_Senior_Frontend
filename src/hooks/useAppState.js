import { useEffect, useRef, useState } from 'react';
import { medicines } from '../data/medicines';
import { paths } from '../config/routes';
import { readProfile, readRecords, persistProfile, persistRecords } from '../services/storage';
import { generateDemoRecords } from '../data/demoHistory';
import { mergeHistory, filterHistory } from '../utils/history';
import { readHistoryDays } from '../utils/navigation';
const todayKey = () => new Date().toLocaleDateString('en-CA');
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
  const name = profile.name;
  const [demoRecords] = useState(generateDemoRecords);
  const [historyDays, setHistoryDays] = useState(readHistoryDays);
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(window.location.search).get('medicamento'));
  const fileRef = useRef(null);
  const contentRef = useRef(null);
  const taken = records.filter(record => record.date === todayKey());
  const next = medicines.find(med => !taken.some(record => record.id === med.id));
  const current = medicines.find(med => med.id === selectedId) || next;
  const done = med => taken.some(record => record.id === med.id);
  const allHistory = mergeHistory(records, demoRecords);
  const historyRecords = filterHistory(allHistory, historyDays, selectedId);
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
    setSelectedId(medId);
    setPage(destination);
    setHistory(showHistory);
    setProfilePanel(null);
    setPreview(null);
    setReadStep('upload');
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
  function markTaken(med) {
    if (done(med)) return;
    const updated = [...records, {
      id: med.id,
      date: todayKey(),
      at: new Date().toISOString()
    }];
    setRecords(updated);
    try {
      persistRecords(updated);
      setNotice(`${med.name}: toma registrada. ¡Muy bien, ${name.split(' ')[0]}!`);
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
    setPreview(null);
    setReadStep('processing');
  }
  function reviewAgain() {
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
    startFormula,
    exampleFormula,
    reviewAgain,
    setNotice,
    setPreview,
    setReadStep,
    setProfilePanel
  };
}
