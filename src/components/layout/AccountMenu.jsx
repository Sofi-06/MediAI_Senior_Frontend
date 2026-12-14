import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../ui/Icon';
export default function AccountMenu({
  profile,
  onProfile,
  onHistory,
  onLogout
}) {
  const [open, setOpen] = useState(false);
  const optionsId = useId();
  const wrapper = useRef(null);
  const trigger = useRef(null);
  const accountLabel = profile.name || profile.email || 'Mi cuenta';
  useEffect(() => {
    if (!open) return;
    const close = event => {
      if (event.type === 'keydown') {
        if (event.key === 'Escape') {
          setOpen(false);
          trigger.current?.focus();
        }
      } else if (!wrapper.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  const action = callback => {
    setOpen(false);
    callback();
  };
  return <div className="account-actions">
    <button type="button" className="account-history icon-button" onClick={onHistory}
      aria-label="Ver historial de tomas" title="Historial de tomas"><Icon name="history" size={26} /></button>
    <div className="account-menu" ref={wrapper} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={trigger} type="button" className="account-trigger" title={accountLabel}
        aria-expanded={open} aria-controls={open ? optionsId : undefined} onClick={() => setOpen(!open)}>
        <span className="account-avatar">{profile.avatar ? <img src={profile.avatar} alt="" /> : <Icon name="user" size={29} />}</span>
        <strong>{accountLabel}</strong><Icon name="down" size={21} />
      </button>
      {open && <div id={optionsId} className="account-dropdown" role="group" aria-label="Opciones de cuenta">
        <button type="button" onClick={() => action(onProfile)}><Icon name="user" size={20} />Mi perfil</button>
        <button type="button" onClick={() => action(onHistory)}><Icon name="history" size={20} />Historial de tomas</button>
        <button type="button" onClick={() => action(onLogout)}><Icon name="logout" size={20} />Cerrar sesión</button>
      </div>}
    </div>
  </div>;
}
