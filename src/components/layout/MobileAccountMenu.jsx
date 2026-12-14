import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../ui/Icon';

export default function MobileAccountMenu({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const optionsId = useId();
  const wrapper = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = event => {
      if (!wrapper.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = event => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function navigate(destination, showHistory = false) {
    setOpen(false);
    onNavigate(destination, null, showHistory);
  }

  return <div className="mobile-account-menu" ref={wrapper} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button ref={trigger} type="button" className="mobile-account-trigger icon-button"
      aria-label={open ? 'Cerrar menú de cuenta' : 'Abrir menú de cuenta'} title="Mi cuenta"
      aria-expanded={open} aria-controls={open ? optionsId : undefined} onClick={() => setOpen(!open)}>
      <Icon name="menu" size={27} />
    </button>
    {open && <div className="account-dropdown mobile-account-dropdown" id={optionsId} role="group" aria-label="Opciones de cuenta">
      <p>Mi cuenta</p>
      <button type="button" onClick={() => navigate('profile')}><Icon name="user" size={23} />Mi perfil</button>
      <button type="button" onClick={() => navigate('takes', true)}><Icon name="history" size={23} />Historial de tomas</button>
      <button type="button" className="mobile-account-logout" onClick={() => navigate('login')}><Icon name="logout" size={23} />Cerrar sesión</button>
    </div>}
  </div>;
}
