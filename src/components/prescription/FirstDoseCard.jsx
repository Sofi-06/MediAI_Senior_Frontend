import { useState } from 'react';
import { Button, Icon } from '../ui';
import { clockFromLocalDateTime } from '../../services/mappers';
import { dateKey, firstDoseAtClock, firstDoseNow } from '../../utils/dates';
/** Pregunta cuándo es la primera toma: el backend cuenta las demás desde esa hora. */
export default function FirstDoseCard({
  phrases,
  onConfirm
}) {
  const [choosing, setChoosing] = useState(false);
  const [clock, setClock] = useState('');
  // Se calcula al elegir la hora y no al confirmar: lo que se guarda es lo que se leyó en pantalla.
  const [firstDose, setFirstDose] = useState('');
  function chooseClock(value) {
    setClock(value);
    setFirstDose(firstDoseAtClock(value));
  }
  return <section className="flow-card first-dose-card">
    <span className="first-dose-symbol"><Icon name="clock" size={54} /></span>
    <h2>{phrases.at(-1) || '¿Cuándo es la primera toma?'}</h2>
    <p>Las demás tomas se cuentan desde esa hora.</p>
    {choosing && <div className="first-dose-time">
      <label htmlFor="first-dose-clock">Hora de la primera toma</label>
      <input id="first-dose-clock" type="time" value={clock} autoFocus onChange={event => chooseClock(event.target.value)} />
      <strong role="status">{firstDose && `Será ${firstDose.startsWith(dateKey()) ? 'hoy' : 'mañana'}, ${clockFromLocalDateTime(firstDose)}`}</strong>
      {/* Una hora que hoy ya pasó se guarda como la primera toma de mañana: se dice antes de confirmar. */}
      {firstDose && !firstDose.startsWith(dateKey()) && <p className="first-dose-note">Esa hora ya pasó hoy: será la primera toma de mañana.</p>}
    </div>}
    <div className="flow-buttons">{choosing
      ? <><Button icon="check" disabled={!firstDose} onClick={() => onConfirm(firstDose)}>Confirmar hora</Button><Button secondary icon="back" onClick={() => setChoosing(false)}>Volver</Button></>
      : <><Button icon="check" onClick={() => onConfirm(firstDoseNow())}>Ahora</Button><Button secondary icon="clock" onClick={() => setChoosing(true)}>Elegir otra hora</Button></>}</div>
  </section>;
}
