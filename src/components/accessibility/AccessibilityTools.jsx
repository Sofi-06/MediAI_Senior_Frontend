import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, Icon } from '../ui';
import { AccessibilityContext } from './AccessibilityContext';
import usePageReader from '../../hooks/usePageReader';

const STORAGE_KEY = 'mediai-accesibilidad';
const sizes = [
  { value: 1, label: 'Normal', percent: '100 %' },
  { value: 1.15, label: 'Grande', percent: '115 %' },
  { value: 1.3, label: 'Muy grande', percent: '130 %' }
];
const themes = [
  { value: 'default', label: 'Original' },
  { value: 'contrast', label: 'Alto contraste' },
  { value: 'dark', label: 'Oscuro' }
];
const readingRates = [0.75, 0.9, 1.1];
const defaults = { textScale: 1, theme: 'default', underlineLinks: false, reduceMotion: false, readingRate: 0.9 };

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      textScale: sizes.some(size => size.value === saved?.textScale) ? saved.textScale : 1,
      theme: themes.some(theme => theme.value === saved?.theme) ? saved.theme : 'default',
      underlineLinks: saved?.underlineLinks === true,
      reduceMotion: saved?.reduceMotion === true,
      readingRate: readingRates.includes(saved?.readingRate) ? saved.readingRate : defaults.readingRate
    };
  } catch {
    return { ...defaults };
  }
}

function SettingsDialog({ settings, onChange, onReset, onClose, saved, reader, onRead }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return <dialog id="accessibility-panel" ref={dialogRef} className="a11y-panel"
    aria-labelledby="accessibility-title" aria-describedby="accessibility-description" onCancel={onClose}
    onKeyDown={event => {
      if (event.key !== 'Tab') return;
      const controls = event.currentTarget.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    }}>
    <header className="a11y-panel-header">
      <span className="a11y-panel-symbol"><Icon name="accessibility" size={30} /></span>
      <h2 id="accessibility-title">Accesibilidad</h2>
      <button ref={closeRef} type="button" className="a11y-close icon-button" aria-label="Cerrar accesibilidad" onClick={onClose}><Icon name="x" size={26} /></button>
    </header>
    <p id="accessibility-description">Elige cómo prefieres ver la página.</p>
    <section className="a11y-audio" aria-labelledby="a11y-audio-title">
      <h3 id="a11y-audio-title"><Icon name="sound" size={24} />Lectura en voz alta</h3>
      <p>Escucha el contenido de esta página, de principio a fin.</p>
      <div className="a11y-audio-actions">
        {reader.active ? <>
          <Button type="button" icon={reader.paused ? 'play' : 'pause'} onClick={reader.paused ? reader.resume : reader.pause}>{reader.paused ? 'Continuar lectura' : 'Pausar lectura'}</Button>
          <Button type="button" secondary icon="stop" onClick={reader.stop}>Detener lectura</Button>
        </> : <Button type="button" icon="sound" onClick={onRead} disabled={!reader.supported}>Leer toda la página</Button>}
      </div>
      <div className="a11y-reading-rate"><label htmlFor="a11y-reading-rate">Velocidad de lectura</label>
        <select id="a11y-reading-rate" value={settings.readingRate} onChange={event => onChange('readingRate', Number(event.target.value))}>
          <option value={0.75}>Pausada</option><option value={0.9}>Normal</option><option value={1.1}>Más rápida</option>
        </select>
      </div>
      {!reader.supported && <p className="a11y-reader-message">La lectura en voz alta no está disponible en este navegador.</p>}
      {reader.message && <p className="a11y-reader-message">{reader.message}</p>}
    </section>
    <fieldset className="a11y-setting">
      <legend>Tamaño de letra</legend>
      <div className="a11y-choices">
        {sizes.map(size => <label className="a11y-choice" key={size.value}>
          <input className="sr-only" type="radio" name="a11y-text-size" value={size.value}
            checked={settings.textScale === size.value} onChange={() => onChange('textScale', size.value)} />
          <span className="a11y-font-sample" aria-hidden="true">Aa</span>
          <strong>{size.label}</strong><span>{size.percent}</span>
        </label>)}
      </div>
    </fieldset>
    <fieldset className="a11y-setting">
      <legend>Colores de la página</legend>
      <div className="a11y-choices">
        {themes.map(theme => <label className="a11y-choice" key={theme.value}>
          <input className="sr-only" type="radio" name="a11y-theme" value={theme.value}
            checked={settings.theme === theme.value} onChange={() => onChange('theme', theme.value)} />
          <span className={`a11y-color-sample sample-${theme.value}`} aria-hidden="true">Aa</span>
          <strong>{theme.label}</strong>
        </label>)}
      </div>
    </fieldset>
    <fieldset className="a11y-setting a11y-extra-options">
      <legend>Otras ayudas</legend>
      <label className="a11y-toggle">
        <span><strong>Resaltar enlaces</strong><span>Subrayados más visibles.</span></span>
        <input type="checkbox" checked={settings.underlineLinks} onChange={event => onChange('underlineLinks', event.target.checked)} />
      </label>
      <label className="a11y-toggle">
        <span><strong>Reducir movimiento</strong><span>Desactiva animaciones y transiciones.</span></span>
        <input type="checkbox" checked={settings.reduceMotion} onChange={event => onChange('reduceMotion', event.target.checked)} />
      </label>
    </fieldset>
    <p className="a11y-save-note" role="status">{saved ? 'Los cambios se aplican al instante y se guardan en este dispositivo.' : 'Los cambios están activos. Este navegador no permite guardarlos.'}</p>
    <div className="a11y-panel-actions">
      <Button type="button" secondary icon="refresh" onClick={onReset}>Restablecer ajustes</Button>
      <Button type="button" onClick={onClose}>Listo, seguir navegando</Button>
    </div>
  </dialog>;
}

export default function AccessibilityTools({ children }) {
  const [settings, setSettings] = useState(readSettings);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const triggerRef = useRef(null);
  const reader = usePageReader(settings.readingRate);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--a11y-text-scale', String(settings.textScale));
    root.dataset.a11yText = settings.textScale === 1 ? 'normal' : 'large';
    root.dataset.a11yTheme = settings.theme;
    root.dataset.a11yLinks = String(settings.underlineLinks);
    root.dataset.a11yMotion = String(settings.reduceMotion);
  }, [settings]);

  function saveSettings(next) {
    setSettings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  function close() {
    setOpen(false);
    requestAnimationFrame(() => {
      const target = triggerRef.current?.isConnected ? triggerRef.current
        : Array.from(document.querySelectorAll('.a11y-trigger')).find(button => button.getClientRects().length > 0);
      target?.focus({ preventScroll: true });
    });
  }

  function openSettings(event) {
    triggerRef.current = event.currentTarget;
    setOpen(true);
  }

  return <AccessibilityContext.Provider value={{ open, openSettings, reader }}>
    {children}
    <p className="sr-only" role="status">{reader.message}</p>
    {open && <SettingsDialog settings={settings} onChange={(key, value) => saveSettings({ ...settings, [key]: value })}
      onReset={() => {
        if (reader.active || reader.error) reader.stop();
        saveSettings({ ...defaults });
      }} onClose={close} saved={saved} reader={reader} onRead={() => {
        if (reader.start()) close();
      }} />}
  </AccessibilityContext.Provider>;
}
