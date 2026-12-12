import { capsule } from '../../assets';
import { Button, MedicineImage } from '../ui';
export default function ConfirmationCard({
  medicines,
  onConfirm,
  onRetry
}) {
  return <section className="confirm-card flow-card">
    <h2>Encontré 3 medicinas,<br />¿está bien?</h2>
    <div className="confirm-medicines">{medicines.map(med => <div key={med.id}><MedicineImage medicine={{
          ...med,
          image: capsule
        }} /><strong>{med.name} <span>{med.strength}</span></strong></div>)}</div>
    <div className="flow-buttons"><Button icon="check" onClick={onConfirm}>Sí, es correcto</Button><Button secondary icon="refresh" onClick={onRetry}>No, volver a leer</Button></div>
    <span className="example-caption">Fórmula de ejemplo</span>
  </section>;
}
