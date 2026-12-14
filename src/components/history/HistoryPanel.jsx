import { useState } from 'react';
import Icon from '../ui/Icon';
import { dateKey } from '../../utils/dates';
export default function HistoryPanel({
  records,
  medicines,
  days,
  selectedId,
  demo = false,
  onDaysChange,
  onMedicineChange
}) {
  const [visibleDays, setVisibleDays] = useState(7);
  const completed = records.filter(record => record.status === 'taken').length;
  const omitted = records.filter(record => record.status === 'missed').length;
  const groups = Object.entries(records.reduce((result, record) => {
    (result[record.date] ||= []).push(record);
    return result;
  }, {})).sort(([a], [b]) => b.localeCompare(a));
  return <div className="history-panel"><div className="history-filter-toolbar"><div className="history-ranges" role="group" aria-label="Rango del historial">{[[7, '7 días'], [14, '14 días'], [30, '1 mes']].map(([value, label]) => <button key={value} className={days === value ? 'selected' : ''} aria-pressed={days === value} onClick={() => onDaysChange(value)}>{label}</button>)}</div><label className="medicine-filter"><Icon name="pill" size={19} /><select aria-label="Filtrar historial por medicamento" value={selectedId || ''} onChange={event => onMedicineChange(event.target.value || null)}><option value="">Todos los medicamentos</option>{medicines.map(med => <option key={med.id} value={med.id}>{med.name}</option>)}</select><Icon name="down" size={16} /></label></div>
    {demo && <div className="history-demo-note"><span><Icon name="info" size={16} />Datos de prueba</span><p>Ejemplo de seguimiento de las últimas semanas.</p></div>}
    <div className="history-statistics"><div><span className="stat-icon recorded"><Icon name="check" size={20} /></span><strong>{completed}</strong><span>Registradas</span></div><div><span className="stat-icon omitted"><Icon name="clock" size={20} /></span><strong>{omitted}</strong><span>Omitidas</span></div><div><span className="stat-icon"><Icon name="calendar" size={20} /></span><strong>{records.length ? Math.round(completed / records.length * 100) : 0}%</strong><span>Del periodo</span></div></div>
    {groups.length ? <div className="history-day-groups">{groups.slice(0, visibleDays).map(([date, dayRecords]) => <section className="history-day" key={date}><h3>{dayLabel(date)}<span>{dayRecords.filter(record => record.status === 'taken').length}/{dayRecords.length} registradas</span></h3><div className="history-day-list">{dayRecords.map(record => {
            const med = medicines.find(medicine => medicine.id === record.id);
            const recorded = record.status === 'taken';
            const detail = [record.dose || med?.dose, med?.strength].filter(Boolean).join(' · ');
            return <article className={`history-entry ${recorded ? 'entry-recorded' : 'entry-missed'}`} key={`${record.scheduledAt}-${record.id}`}><span className="history-entry-status"><Icon name={recorded ? 'check' : 'clock'} size={20} /></span><div className="history-entry-info"><strong>{record.name || med?.name}</strong><span>{detail}</span><small>{recorded ? `Registrada a las ${formatTime(record.at)}` : 'Sin registro de toma'}</small></div><div className="history-entry-time"><span>{formatTime(record.scheduledAt || record.at)}</span><small>{recorded ? 'Tomada' : 'Omitida'}</small></div></article>;
          })}</div></section>)}</div> : <div className="history-empty"><Icon name="history" size={43} /><h3>No hay tomas en este periodo</h3><p>Prueba otro rango o registra una toma desde Hoy.</p></div>}
    {groups.length > visibleDays && <button className="history-load-more" onClick={() => setVisibleDays(value => value + 7)}>Ver más días<Icon name="down" size={19} /></button>}
  </div>;
}
function formatTime(value) {
  return new Date(value).toLocaleTimeString('es-CO', {
    hour: 'numeric',
    minute: '2-digit'
  });
}
function dayLabel(value) {
  if (value === dateKey()) return 'Hoy';
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (value === dateKey(yesterday)) return 'Ayer';
  return new Date(`${value}T12:00:00`).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}
