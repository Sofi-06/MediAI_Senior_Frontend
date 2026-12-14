import Button from '../ui/Button';
import Icon from '../ui/Icon';

export default function MedicationEmptyState({ takes = false, panel = false, onAdd }) {
  return <div className={`medication-empty-state${panel ? ' medication-empty-panel' : ''}`}>
    <span className="medication-empty-symbol"><Icon name={takes ? 'calendar' : 'medicines'} size={32} /></span>
    <h3>{takes ? 'Aquí aparecerán tus tomas' : 'Aquí aparecerán tus medicamentos'}</h3>
    <p>{takes
      ? 'Cuando agregues tu fórmula médica, verás aquí tus medicamentos y las horas de cada toma.'
      : 'Agrega tu primera fórmula médica para ver tus medicamentos y horarios en un solo lugar.'}</p>
    <Button type="button" secondary icon="camera" onClick={onAdd}>Leer mi fórmula</Button>
  </div>;
}
