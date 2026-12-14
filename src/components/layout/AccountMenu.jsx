import { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon';
export default function AccountMenu({
  profile,
  onProfile,
  onHistory,
  onLogout
}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef(null);
  useEffect(() => {
    const close = event => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !wrapper.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, []);
  const action = callback => {
    setOpen(false);
    callback();
  };
  return <div className="account-actions"><button className="account-history icon-button" onClick={onHistory} aria-label="Ver historial de tomas" title="Historial de tomas"><Icon name="history" size={26} /></button><div className="account-menu" ref={wrapper}><button className="account-trigger" aria-expanded={open} aria-controls="account-options" onClick={() => setOpen(!open)}><span className="account-avatar">{profile.avatar ? <img src={profile.avatar} alt="" /> : <Icon name="user" size={29} />}</span><strong>{profile.name || profile.email}</strong><Icon name="down" size={21} /></button>{open && <div id="account-options" className="account-dropdown"><button onClick={() => action(onProfile)}><Icon name="user" size={20} />Mi perfil</button><button onClick={() => action(onHistory)}><Icon name="history" size={20} />Historial de tomas</button><button onClick={() => action(onLogout)}><Icon name="logout" size={20} />Cerrar sesión</button></div>}</div></div>;
}
