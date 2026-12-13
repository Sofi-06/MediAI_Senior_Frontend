import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getReadablePageText, splitSpeechText } from '../services/pageReader';

export default function usePageReader(rate) {
  const supported = typeof window !== 'undefined' && typeof window.speechSynthesis?.speak === 'function'
    && typeof window.SpeechSynthesisUtterance === 'function';
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const engine = useRef({ generation: 0, utterance: null, paused: false, next: null, rate });

  useLayoutEffect(() => {
    engine.current.rate = rate;
  }, [rate]);

  function stop() {
    engine.current.generation += 1;
    engine.current.utterance = null;
    engine.current.next = null;
    engine.current.paused = false;
    if (supported) window.speechSynthesis.cancel();
    setStatus('idle');
    setMessage('Lectura detenida.');
  }

  useEffect(() => {
    const controller = engine.current;
    const stopOnNavigation = () => {
      controller.generation += 1;
      controller.utterance = null;
      controller.next = null;
      controller.paused = false;
      if (supported) window.speechSynthesis.cancel();
      setStatus('idle');
      setMessage('');
    };
    window.addEventListener('popstate', stopOnNavigation);
    window.addEventListener('mediai:page-change', stopOnNavigation);
    window.addEventListener('pagehide', stopOnNavigation);
    return () => {
      window.removeEventListener('popstate', stopOnNavigation);
      window.removeEventListener('mediai:page-change', stopOnNavigation);
      window.removeEventListener('pagehide', stopOnNavigation);
      controller.generation += 1;
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  function start() {
    if (!supported) {
      setStatus('error');
      setMessage('La lectura en voz alta no está disponible en este navegador.');
      return false;
    }
    const chunks = splitSpeechText(getReadablePageText());
    if (!chunks.length) {
      setStatus('error');
      setMessage('Esta página todavía no tiene texto disponible para leer.');
      return false;
    }
    const controller = engine.current;
    const generation = ++controller.generation;
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    controller.paused = false;
    controller.utterance = null;
    setStatus('reading');
    setMessage('Leyendo la página. Puedes pausar o detener el audio cuando quieras.');
    let index = 0;
    const fail = () => {
      if (generation !== controller.generation) return;
      controller.generation += 1;
      controller.utterance = null;
      controller.next = null;
      setStatus('error');
      setMessage('No se pudo reproducir la voz. Revisa el audio del dispositivo y vuelve a pulsar Leer toda la página.');
    };
    const next = () => {
      if (generation !== controller.generation || controller.paused) return;
      if (index >= chunks.length) {
        controller.utterance = null;
        controller.next = null;
        setStatus('idle');
        setMessage('Lectura terminada.');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(item => item.lang.toLowerCase() === 'es-co')
        || voices.find(item => item.lang.toLowerCase().startsWith('es'));
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'es-CO';
      utterance.rate = controller.rate;
      utterance.onend = () => {
        if (generation !== controller.generation) return;
        controller.utterance = null;
        index += 1;
        next();
      };
      utterance.onerror = fail;
      controller.utterance = utterance;
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        fail();
      }
    };
    controller.next = next;
    next();
    return generation === controller.generation;
  }

  function pause() {
    if (!supported || status !== 'reading') return;
    engine.current.paused = true;
    window.speechSynthesis.pause();
    setStatus('paused');
    setMessage('Lectura en pausa.');
  }

  function resume() {
    if (!supported || status !== 'paused') return;
    engine.current.paused = false;
    setStatus('reading');
    setMessage('Leyendo la página.');
    window.speechSynthesis.resume();
    if (!engine.current.utterance) engine.current.next?.();
  }

  return { supported, active: status === 'reading' || status === 'paused', error: status === 'error', paused: status === 'paused', message, start, stop, pause, resume };
}
