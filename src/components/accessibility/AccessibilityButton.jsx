import { useContext } from 'react';
import { AccessibilityContext } from './AccessibilityContext';
import Icon from '../ui/Icon';

export default function AccessibilityButton({ className = '', showLabel = false }) {
  const { open, openSettings, reader } = useContext(AccessibilityContext);
  return <button type="button" className={`a11y-trigger ${className}`} aria-label="Accesibilidad"
    title="Accesibilidad y lectura en voz alta" aria-haspopup="dialog" aria-expanded={open}
    aria-controls={open ? 'accessibility-panel' : undefined} onClick={openSettings}>
    <Icon name="accessibility" size={27} />
    {showLabel && <span>Accesibilidad</span>}
    {reader.active && <span className="a11y-reading-indicator" aria-hidden="true" />}
  </button>;
}
