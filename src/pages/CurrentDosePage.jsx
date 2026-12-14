import { Icon, Button, MedicineImage } from '../components/ui';
export default function CurrentDosePage({
  current,
  message,
  done,
  markTaken,
  openHistory,
  navigate
}) {
  return <><h1 className="screen-title">¿Qué me toca ahora?</h1><section className="dose-card">{current ? <>
          <div className="dose-art"><MedicineImage medicine={current} /></div><h2>{current.name}</h2><p>{current.dose}</p><span className="dose-time"><Icon name="clock" size={25} /> Ahora: {current.time}</span>
          <div className="dose-buttons"><Button icon="check" disabled={done(current)} onClick={() => markTaken(current)}>{done(current) ? 'Toma registrada' : 'Ya lo tomé'}</Button><Button secondary icon="history" onClick={() => openHistory(current.id)}>Ver historial</Button></div>
        </> : <><span className="success-circle"><Icon name="check" size={60} /></span><h2>¡Todo listo por hoy!</h2><p>{message || 'Registraste todas tus tomas.'}</p><Button icon="calendar" onClick={() => navigate('takes')}>Ver mis tomas</Button></>}</section></>;
}
