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
  const [loginStep, setLoginStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [formError, setFormError] = useState('');
  const [profilePanel, setProfilePanel] = useState(null);
  const [profile, setProfile] = useState(readProfile);
  const name = profile.name;
  const [demoRecords] = useState(generateDemoRecords);
  const [historyDays, setHistoryDays] = useState(readHistoryDays);
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(window.location.search).get('medicamento'));
  const fileRef = useRef(null);
  const codeRef = useRef(null);
  const contentRef = useRef(null);
  const taken = records.filter(record => record.date === todayKey());
  const next = medicines.find(med => !taken.some(record => record.id === med.id));
  const current = medicines.find(med => med.id === selectedId) || next;
  const done = med => taken.some(record => record.id === med.id);
  const allHistory = mergeHistory(records, demoRecords);
  const historyRecords = filterHistory(allHistory, historyDays, selectedId);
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
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);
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
    setFormError('');
    setPreview(null);
    setReadStep('upload');
    if (destination === 'login') {
      setLoginStep('phone');
      setCode('');
      setPhone('');
    }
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
  function sendCode(event) {
    event.preventDefault();
    if (!/^3\d{9}$/.test(phone.replace(/\s/g, ''))) {
      setFormError('Ingresa un celular colombiano de 10 dígitos que comience por 3.');
      return;
    }
    setFormError('');
    setLoginStep('code');
    setCountdown(59);
    setTimeout(() => codeRef.current?.focus(), 0);
  }
  function verifyCode(event) {
    event.preventDefault();
    if (code !== '123456') {
      setFormError('En esta demostración, el código es 123456.');
      return;
    }
    navigate('home');
    setNotice('Bienvenida a tu espacio de bienestar.');
  }
  function speak() {
    if (!('speechSynthesis' in window)) {
      setNotice('La lectura en voz alta no está disponible en este navegador.');
      return;
    }
    window.speechSynthesis.cancel();
    const med = page === 'now' ? current : next;
    const message = new SpeechSynthesisUtterance(med ? `Ejemplo de tratamiento. ${med.name}, ${med.dose}, a las ${med.time}. Sigue siempre las indicaciones de tu profesional de salud.` : 'Ya registraste todas las tomas del ejemplo de hoy.');
    message.lang = 'es-CO';
    message.rate = 0.85;
    window.speechSynthesis.speak(message);
  }
  useEffect(() => {
    if (page !== 'splash') return;
    const timer = setTimeout(() => {
      setPage('login');
      window.history.replaceState({}, '', paths.login);
    }, 2400);
    return () => clearTimeout(timer);
  }, [page]);
  function changeCode(value) {
    const digits = value.replace(/\D/g, '').slice(0, 6);
    setCode(digits);
    setFormError('');
    if (digits.length === 6) {
      if (digits === '123456') {
        navigate('home');
        setNotice('Bienvenida, Carmen. Estás en la demostración.');
      } else setFormError('El código de demostración es 123456.');
    }
  }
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
    loginStep,
    phone,
    code,
    countdown,
    formError,
    profilePanel,
    profile,
    name,
    historyDays,
    selectedId,
    fileRef,
    codeRef,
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
    sendCode,
    verifyCode,
    speak,
    changeCode,
    startFormula,
    exampleFormula,
    reviewAgain,
    setNotice,
    setLoginStep,
    setFormError,
    setCode,
    setPhone,
    setCountdown,
    setPreview,
    setReadStep,
    setProfilePanel
  };
}
