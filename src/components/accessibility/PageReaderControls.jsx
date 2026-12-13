import { useContext } from 'react';
import { AccessibilityContext } from './AccessibilityContext';
import Icon from '../ui/Icon';

export default function PageReaderControls() {
  const { reader } = useContext(AccessibilityContext);
  if (reader.error) return <div className="page-reader-bar page-reader-error" role="alert">
    <span>{reader.message}</span><button type="button" className="icon-button" aria-label="Cerrar aviso de lectura" onClick={reader.stop}><Icon name="x" /></button>
  </div>;
  if (!reader.active) return null;
  return <div className="page-reader-bar" role="region" aria-label="Controles de lectura en voz alta">
    <span className="page-reader-state"><Icon name="sound" size={23} /><strong>{reader.paused ? 'En pausa' : 'Leyendo'}</strong></span>
    <div className="page-reader-actions">
      <button type="button" onClick={reader.paused ? reader.resume : reader.pause}>
        <Icon name={reader.paused ? 'play' : 'pause'} size={20} />{reader.paused ? 'Continuar' : 'Pausar'}
      </button>
      <button type="button" onClick={reader.stop}><Icon name="stop" size={20} />Detener</button>
    </div>
  </div>;
}
