import { Icon, Button, MedicineImage } from '../components/ui';
export default function CurrentDosePage({
  current,
  message,
  done,
  markTaken,
  openHistory,
  navigate
}) {
  // Sin tarjeta del servidor la pantalla no puede decir que ya terminó.
  const state = current?.state || (current ? 'now' : 'empty');
  return <><h1 className="screen-title">¿Qué me toca ahora?</h1><section className="dose-card">{state === 'now' ? <>
          <div className="dose-art"><MedicineImage medicine={current} /></div><h2>{current.name}</h2><p>{current.dose}</p><span className="dose-time"><Icon name="clock" size={25} /> Ahora: {current.time}</span>
          <div className="dose-buttons"><Button icon="check" disabled={done(current)} onClick={() => markTaken(current)}>{done(current) ? 'Toma registrada' : 'Ya lo tomé'}</Button><Button secondary icon="history" onClick={() => openHistory(current.id)}>Ver historial</Button></div>
        </> : state === 'next' ? <>
          <div className="dose-art"><MedicineImage medicine={current} /></div><h2>{current.name}</h2><p>{current.dose}</p><span className="dose-time"><Icon name="clock" size={25} /> Próxima toma: {current.time}</span><p>Todavía no es la hora de esta toma. Cuando llegue, podrás marcarla.</p>
          <div className="dose-buttons"><Button icon="calendar" onClick={() => navigate('takes')}>Ver mis tomas</Button><Button secondary icon="history" onClick={() => openHistory(current.id)}>Ver historial</Button></div>
        </> : state === 'unscheduled' ? <>
          <div className="dose-art"><MedicineImage medicine={current} /></div><h2>{current.name}</h2><p>{current.dose}</p><span className="dose-time"><Icon name="info" size={25} /> {current.time}</span><p>Tu fórmula no trae una hora fija para esta medicina. Sigue la indicación del médico.</p>
          <div className="dose-buttons"><Button icon="calendar" onClick={() => navigate('takes')}>Ver mis tomas</Button><Button secondary icon="history" onClick={() => openHistory(current.id)}>Ver historial</Button></div>
        </> : state === 'pending' ? <>
          <div className="dose-art"><MedicineImage medicine={current} /></div><h2>{current.name}</h2><p>{current.dose}</p><span className="dose-time"><Icon name="clock" size={25} /> {current.time} · sin registrar</span><p>La hora de esta toma ya pasó y no quedó registrada.</p>
          <div className="dose-buttons"><Button icon="calendar" onClick={() => navigate('takes')}>Ver mis tomas</Button><Button secondary icon="history" onClick={() => openHistory(current.id)}>Ver historial</Button></div>
        </> : state === 'done' ? <><span className="success-circle"><Icon name="check" size={60} /></span><h2>¡Todo listo por hoy!</h2><p>{message || 'Registraste todas tus tomas.'}</p><Button icon="calendar" onClick={() => navigate('takes')}>Ver mis tomas</Button></> : state === 'loading' ? <>
          <h2>Buscando tu toma de ahora</h2><p>Un momento, por favor.</p>
        </> : state === 'error' ? <>
          <h2>No pudimos consultar tus tomas</h2><p>Revisa tu conexión e inténtalo de nuevo.</p><Button icon="calendar" onClick={() => navigate('takes')}>Ver mis tomas</Button>
        </> : <>
          <h2>Aún no registras tomas de hoy</h2><p>{message || 'Cuando registres una toma, aquí verás el resumen del día.'}</p><Button icon="calendar" onClick={() => navigate('takes')}>Ver mis tomas</Button>
        </>}</section></>;
}
