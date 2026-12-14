import { bottle } from '../assets';
import { Button, Icon, MedicineImage } from '../components/ui';
import Header from '../components/layout/Header';
import HistoryPanel from '../components/history/HistoryPanel';
import MedicationEmptyState from '../components/medicines/MedicationEmptyState';
export default function TakesPage({
  medicines,
  records,
  history,
  days,
  selectedId,
  next,
  closedTakes = [],
  done,
  onTaken,
  onViewChange,
  onDaysChange,
  onMedicineChange,
  onHistory,
  onNavigate,
  onSpeak,
  historyDemo
}) {
  return <div className="takes-page-content">
    <Header title="Tomas" subtitle="Aquí puedes ver tus medicamentos y las horas de hoy." icon="calendar" />
    <div className="takes-layout"><div className="takes-main-column">
      {medicines.length > 0 && <section className="next-dose-banner"><span className="next-dose-symbol"><Icon name="calendar" size={47} /><i /><i /><i /></span><div><h2>{next ? '¿Qué me toca ahora?' : '¡Todo listo por hoy!'}</h2><p>{next ? 'Te muestro tu siguiente medicamento.' : 'Ya registraste todas tus tomas de hoy.'}</p></div><Button onClick={() => onNavigate('now')}>¿Qué me toca ahora?<Icon name="arrow" size={24} /></Button></section>}
      <div className="takes-list-heading"><h2>{history ? 'Historial de tomas' : 'Tomas de hoy'}</h2><div className="segmented" role="group" aria-label="Periodo de tomas"><button className={!history ? 'selected' : ''} aria-pressed={!history} onClick={() => onViewChange(false)}>Hoy</button><button className={history ? 'selected' : ''} aria-pressed={history} onClick={() => onViewChange(true)}>Historial</button></div></div>
      {history ? <HistoryPanel key={`${days}-${selectedId || 'all'}`} records={records} medicines={medicines} days={days} selectedId={selectedId} demo={historyDemo} onDaysChange={onDaysChange} onMedicineChange={onMedicineChange} /> : !medicines.length ? <MedicationEmptyState takes panel onAdd={() => onNavigate('upload')} /> : <>
        <div className="today-progress"><span><strong>{medicines.filter(done).length} de {medicines.length}</strong> tomas registradas</span><div role="progressbar" aria-label="Tomas registradas hoy" aria-valuenow={medicines.filter(done).length} aria-valuemin={0} aria-valuemax={medicines.length}><span style={{
                width: `${medicines.length ? medicines.filter(done).length / medicines.length * 100 : 0}%`
              }} /></div></div>
        <div className="today-dose-list">{medicines.map(med => {
          // Una toma cuya ventana ya cerró no se puede marcar: el servidor la rechaza.
          const closed = closedTakes.find(take => take.id === med.id);
          return <article className={`today-dose-card ${done(med) ? 'dose-recorded' : ''}`} key={med.id}><span className="today-dose-image"><MedicineImage medicine={med} /></span><div className="today-dose-name"><h3>{med.name}</h3><p>{med.dose}{med.strength ? ` (${med.strength})` : ''}</p></div><span className="today-dose-time"><Icon name="clock" size={25} />{med.time}</span><div className="today-dose-actions"><Button icon="check" secondary={Boolean(closed) || med.id !== next?.id && !done(med)} disabled={done(med) || Boolean(closed)} aria-label={closed ? `${med.name}: ${closed.reason === 'none' ? 'no hay una toma abierta ahora' : `la toma de las ${closed.time} ya no se puede marcar`}` : done(med) ? `${med.name}: toma registrada` : `Marcar como tomada: ${med.name}`} onClick={() => onTaken(med)}>{done(med) ? 'Tomada' : closed ? closed.reason === 'none' ? 'Sin toma abierta' : 'Fuera de hora' : 'Marcar como tomada'}</Button><button className="dose-history-link icon-button" onClick={() => onHistory(med.id)} aria-label={`Ver historial de ${med.name}`} title={`Historial de ${med.name}`}><Icon name="history" size={21} /></button></div>{closed && <p className="today-dose-note">{closed.reason === 'none' ? 'No hay una toma abierta de este medicamento ahora.' : `La toma de las ${closed.time} quedó sin registro. Pasó más de una hora y ya no se puede marcar.`}</p>}</article>;
        })}</div>
      </>}
    </div><aside className="takes-side-column"><section className="takes-summary-card"><img src={bottle} alt="" /><h2>Mis medicamentos</h2><p>{medicines.length ? `Tienes ${medicines.length} ${medicines.length === 1 ? 'medicamento registrado' : 'medicamentos registrados'}.` : 'Aún no tienes medicamentos registrados.'}</p><Button secondary onClick={() => onNavigate('medicines')}>Ver todos<Icon name="arrow" size={23} /></Button></section><section className="takes-help-card"><h2><span><Icon name="headset" size={32} /></span>Escuchar ayuda</h2><p>Reproduce las instrucciones en voz.</p><Button secondary icon="sound" onClick={onSpeak}>Escuchar</Button></section></aside></div>
  </div>;
}
