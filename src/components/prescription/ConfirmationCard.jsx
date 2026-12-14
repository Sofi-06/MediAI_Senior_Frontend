import { capsule } from '../../assets';
import { Button, MedicineImage } from '../ui';
export default function ConfirmationCard({
  medicines,
  readMedicines = [],
  phrases = [],
  question = false,
  onConfirm,
  onRetry,
  onReject
}) {
  // Lo que devolvió la lectura del backend: nombre, dosis y forma de cada medicina.
  const fromReading = readMedicines.length > 0;
  const fromBackend = phrases.length > 0;
  const shortHeading = `Encontré ${readMedicines.length === 1 ? 'una medicina' : `${readMedicines.length} medicinas`}, ¿está bien?`;
  // Cuando el backend pregunta si el médico cambió la fórmula, la pregunta va de título.
  // Con medicinas leídas el título corto basta: la frase larga del backend no se muestra.
  const heading = question && fromBackend
    ? phrases[phrases.length - 1]
    : fromReading
      ? shortHeading
      : fromBackend ? phrases[0] : <>Encontré 3 medicinas,<br />¿está bien?</>;
  const details = question
    ? fromBackend ? phrases.slice(0, -1) : []
    : fromReading ? [] : fromBackend ? phrases.slice(1) : [];
  return <section className="confirm-card flow-card">
    <h2>{heading}</h2>
    {fromReading && !question
      ? <div className="confirm-medicines">{readMedicines.map(medicine => <div key={medicine.id}><MedicineImage medicine={medicine} /><strong>{medicine.name} <span>{medicine.dose}</span></strong></div>)}</div>
      : fromBackend
        ? <div className="confirm-medicines is-phrases">{details.map(detail => <div key={detail}><strong>{detail}</strong></div>)}</div>
        : <div className="confirm-medicines">{medicines.map(med => <div key={med.id}><MedicineImage medicine={{
          ...med,
          image: capsule
        }} /><strong>{med.name} <span>{med.strength}</span></strong></div>)}</div>}
    <div className="flow-buttons"><Button icon="check" onClick={onConfirm}>Sí, es correcto</Button>{question && <Button secondary icon="x" onClick={onReject}>No, mi médico no cambió nada</Button>}<Button secondary icon="refresh" onClick={onRetry}>No, volver a leer</Button></div>
    {!fromBackend && <span className="example-caption">Fórmula de ejemplo</span>}
  </section>;
}
