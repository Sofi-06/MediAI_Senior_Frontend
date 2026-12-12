import Icon from '../ui/Icon';
import MedicineImage from './MedicineImage';
export default function MedicineRow({
  medicine: med,
  taken,
  onOpen
}) {
  return <button className="medicine-row" onClick={() => onOpen(med)}>
    <MedicineImage medicine={med} />
    <span className="medicine-name"><strong>{med.name}</strong><span className="medicine-dose">{med.dose}</span><span className="mobile-medicine-time"><Icon name="clock" size={20} />{taken ? 'Tomado' : med.time}</span></span>
    <span className={`time-chip ${taken ? 'completed' : ''}`}><Icon name={taken ? 'check' : 'clock'} size={21} />{taken ? 'Tomado' : med.time}</span>
    <Icon className="medicine-chevron" name="arrow" size={20} />
  </button>;
}
