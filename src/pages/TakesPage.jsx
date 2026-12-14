import { bottle } from '../assets';
import { Button, Icon, MedicineImage } from '../components/ui';
import Header from '../components/layout/Header';
import HistoryPanel from '../components/history/HistoryPanel';
import MedicationEmptyState from '../components/medicines/MedicationEmptyState';
export default function TakesPage({
  medicines,
  takes = [],
  nextTake = null,
  records,
  history,
  days,
  selectedId,
  onTaken,
  onViewChange,
  onDaysChange,
  onMedicineChange,
  onHistory,
  onNavigate,
  onSpeak,
  historyDemo
}) {
  // Una toma por cada hora del día: la misma medicina puede tocar varias veces.
  const recorded = takes.filter(take => take.status === 'taken').length;
  const openTake = takes.find(take => take.status === 'open') || null;
  // Sin tomas hoy puede quedar una para otro día: no es lo mismo que no tener hora fija.
  const upcoming = medicines.filter(med => med.nextDose)
    .sort((a, b) => a.nextDose.dateTime.localeCompare(b.nextDose.dateTime))[0];
  // Medicinas que la fórmula no puso a horas fijas ("cuando haya dolor"): se nombran aparte para que
  // se vea que sí quedaron guardadas, sin inventarles una toma.
  const unscheduled = medicines.filter(med => !med.nextDose && !med.hours.length && !med.mealMoments.length);
  const unscheduledText = unscheduled.map(med => med.time && med.time !== 'Sin hora fija' ? `${med.name}, ${med.time.toLowerCase()}` : med.name).join(' · ');
  return <div className="takes-page-content">
    <Header title="Tomas" subtitle="Aquí puedes ver tus medicamentos y las horas de hoy." icon="calendar" />
    <div className="takes-layout"><div className="takes-main-column">
      {takes.length > 0 && <section className="next-dose-banner"><span className="next-dose-symbol"><Icon name="calendar" size={47} /><i /><i /><i /></span><div><h2>{nextTake || openTake ? '¿Qué me toca ahora?' : '¡Todo listo por hoy!'}</h2><p>{openTake ? `Ahora le toca ${openTake.name}, ${openTake.time}.` : nextTake ? `Sigue ${nextTake.name}, ${nextTake.time}.` : 'Ya registraste todas tus tomas de hoy.'}</p></div><Button onClick={() => onNavigate('now')}>¿Qué me toca ahora?<Icon name="arrow" size={24} /></Button></section>}
      <div className="takes-list-heading"><h2>{history ? 'Historial de tomas' : 'Tomas de hoy'}</h2><div className="segmented" role="group" aria-label="Periodo de tomas"><button className={!history ? 'selected' : ''} aria-pressed={!history} onClick={() => onViewChange(false)}>Hoy</button><button className={history ? 'selected' : ''} aria-pressed={history} onClick={() => onViewChange(true)}>Historial</button></div></div>
      {history ? <HistoryPanel key={`${days}-${selectedId || 'all'}`} records={records} medicines={medicines} days={days} selectedId={selectedId} demo={historyDemo} onDaysChange={onDaysChange} onMedicineChange={onMedicineChange} /> : !medicines.length ? <MedicationEmptyState takes panel onAdd={() => onNavigate('upload')} /> : <>
        {takes.length > 0 ? <>
        <div className="today-progress"><span><strong>{recorded} de {takes.length}</strong> tomas registradas</span><div role="progressbar" aria-label="Tomas registradas hoy" aria-valuenow={recorded} aria-valuemin={0} aria-valuemax={takes.length}><span style={{
                width: `${takes.length ? recorded / takes.length * 100 : 0}%`
              }} /></div></div>
        <div className="today-dose-list">{takes.map(take => {
          const taken = take.status === 'taken';
          const open = take.status === 'open';
          const missed = take.status === 'missed';
          const text = taken ? 'Tomada' : open ? 'Marcar como tomada' : missed ? 'Fuera de hora' : 'Todavía no es la hora';
          const label = taken ? `${take.name}: toma registrada` : open ? `Marcar como tomada: ${take.name}, ${take.time}` : missed ? `${take.name}: la toma de las ${take.time} quedó sin registro` : `${take.name}: toma de las ${take.time}, todavía no es la hora`;
          return <article className={`today-dose-card ${taken ? 'dose-recorded' : ''}`} key={`${take.id}|${take.dateTime}`}><span className="today-dose-image"><MedicineImage medicine={take} /></span><div className="today-dose-name"><h3>{take.name}</h3><p>{take.dose}{take.strength ? ` (${take.strength})` : ''}</p></div><span className="today-dose-time"><Icon name="clock" size={25} />{take.time}</span><div className="today-dose-actions"><Button icon="check" secondary={!open} disabled={!open} aria-label={label} onClick={() => onTaken(take)}>{text}</Button><button className="dose-history-link icon-button" onClick={() => onHistory(take.id)} aria-label={`Ver historial de ${take.name}`} title={`Historial de ${take.name}`}><Icon name="history" size={21} /></button></div>{missed && <p className="today-dose-note">{`La toma de las ${take.time} quedó sin registro. Pasó más de una hora y ya no se puede marcar.`}</p>}</article>;
        })}</div>
        {unscheduled.length > 0 && <p className="today-dose-empty">Sin hora fija: {unscheduledText}.</p>}
        </> : <p className="today-dose-empty">{upcoming ? `Hoy no tienes tomas. Próxima toma de ${upcoming.name}: ${upcoming.time}` : 'Tus medicamentos no tienen una hora fija. Sigue las indicaciones de tu fórmula.'}</p>}
      </>}
    </div><aside className="takes-side-column"><section className="takes-summary-card"><img src={bottle} alt="" /><h2>Mis medicamentos</h2><p>{medicines.length ? `Tienes ${medicines.length} ${medicines.length === 1 ? 'medicamento registrado' : 'medicamentos registrados'}.` : 'Aún no tienes medicamentos registrados.'}</p><Button secondary onClick={() => onNavigate('medicines')}>Ver todos<Icon name="arrow" size={23} /></Button></section><section className="takes-help-card"><h2><span><Icon name="headset" size={32} /></span>Escuchar ayuda</h2><p>Reproduce las instrucciones en voz.</p><Button secondary icon="sound" onClick={onSpeak}>Escuchar</Button></section></aside></div>
  </div>;
}
