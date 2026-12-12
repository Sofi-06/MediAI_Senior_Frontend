import { useRef, useState } from 'react';
import { bottle } from '../assets';
import { Button, Icon } from '../components/ui';
import AccountMenu from '../components/layout/AccountMenu';
import Header from '../components/layout/Header';
import ProfileField from '../components/profile/ProfileField';
import { formatPhone } from '../utils/formatters';
export default function ProfilePage({
  profile,
  records,
  medicines,
  onSave,
  onHistory,
  onNavigate,
  onNotice
}) {
  const [draft, setDraft] = useState(profile);
  const [editingPhone, setEditingPhone] = useState(false);
  const [error, setError] = useState('');
  const photoInput = useRef(null);
  const phoneInput = useRef(null);
  const update = (key, value) => setDraft(current => ({
    ...current,
    [key]: value
  }));
  const recent = records.filter(record => record.status === 'taken').slice(0, 3);
  function submit(event) {
    event.preventDefault();
    if (!draft.name.trim() || !draft.emergencyName.trim()) {
      setError('Completa tu nombre y el de tu contacto de emergencia.');
      return;
    }
    if (!/^3\d{9}$/.test(draft.phone) || !/^3\d{9}$/.test(draft.emergencyPhone)) {
      setError('Los celulares deben tener 10 dígitos y comenzar por 3.');
      return;
    }
    if (!draft.birthDate || draft.birthDate > new Date().toLocaleDateString('en-CA')) {
      setError('Revisa tu fecha de nacimiento.');
      return;
    }
    setError('');
    onSave({
      ...draft,
      name: draft.name.trim(),
      emergencyName: draft.emergencyName.trim()
    });
    setEditingPhone(false);
  }
  function choosePhoto(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      onNotice('Selecciona una foto JPG, PNG o WebP de hasta 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update('avatar', reader.result);
    reader.onerror = () => onNotice('No se pudo abrir la foto. Intenta con otra imagen.');
    reader.readAsDataURL(file);
  }
  return <div className="profile-page-content"><div className="profile-toolbar"><AccountMenu profile={profile} onProfile={() => onNavigate('profile')} onHistory={() => onHistory()} onLogout={() => onNavigate('login')} /></div><Header className="profile-page-heading" title="Mi perfil" subtitle="Administra tu información y preferencias de MediAI Senior." icon="user" iconSize={48} showAccount={false} />
    <form className="profile-details-form" onSubmit={submit}><div className="profile-details-grid"><div className="profile-left-column"><section className="profile-section personal-section"><h2>Información personal</h2><div className="personal-fields-layout"><div className="editable-avatar"><span>{draft.avatar ? <img src={draft.avatar} alt="Tu foto de perfil" /> : <Icon name="user" size={96} />}</span><button type="button" aria-label="Cambiar foto de perfil" onClick={() => photoInput.current?.click()}><Icon name="camera" size={26} /></button><input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event => {
                  choosePhoto(event.target.files[0]);
                  event.target.value = '';
                }} /></div><div className="personal-inputs"><ProfileField label="Nombre completo" icon="user" value={draft.name} onChange={value => update('name', value)} maxLength={60} autoComplete="name" required /><ProfileField label="Fecha de nacimiento" icon="calendar" type="date" value={draft.birthDate} onChange={value => update('birthDate', value)} max={new Date().toLocaleDateString('en-CA')} autoComplete="bday" required /></div></div></section>
      <section className="profile-section phone-section"><h2>Número de celular <span>(inicio de sesión)</span></h2><div className="profile-phone-display"><span className="phone-symbol"><Icon name="phone" size={29} /></span><strong>{formatPhone(draft.phone)}</strong><span className="example-phone-badge"><Icon name="check" size={20} />De ejemplo</span></div><p>Este es el número con el que ingresas a MediAI Senior.<br />El envío de códigos por SMS está en demostración.</p>{editingPhone && <ProfileField inputRef={phoneInput} label="Nuevo número de celular" icon="phone" type="tel" inputMode="numeric" value={draft.phone} onChange={value => update('phone', value.replace(/\D/g, '').slice(0, 10))} required />}<Button secondary icon="edit" type="button" onClick={() => {
              setEditingPhone(!editingPhone);
              setTimeout(() => phoneInput.current?.focus(), 0);
            }}>{editingPhone ? 'Listo' : 'Cambiar número'}</Button></section></div>
      <div className="profile-right-column"><section className="profile-section profile-history-section"><h2><Icon name="history" size={35} />Historial de tomas</h2><p>Consulta tus últimos medicamentos registrados.</p><div className="profile-recent-records">{recent.length ? recent.map(record => <div className="profile-recent-row" key={`${record.date}-${record.id}`}><Icon name="check" size={20} /><div><strong>{medicines.find(med => med.id === record.id)?.name}</strong><span>{new Date(record.at).toLocaleString('es-CO', {
                      day: 'numeric',
                      month: 'short',
                      hour: 'numeric',
                      minute: '2-digit'
                    })}</span></div><span className="recent-status">Tomada</span></div>) : <p>Las tomas que registres aparecerán aquí.</p>}</div><Button secondary icon="history" type="button" onClick={() => onHistory()}>Ver historial completo</Button></section>
      <section className="profile-section emergency-section"><h2><Icon name="users" size={35} />Contacto de emergencia</h2><p>Una persona de confianza que podamos contactar si lo necesitas.</p><ProfileField label="Nombre del contacto de emergencia" hideLabel icon="user" value={draft.emergencyName} onChange={value => update('emergencyName', value)} maxLength={80} required /><ProfileField label="Celular del contacto de emergencia" hideLabel icon="phone" type="tel" inputMode="numeric" prefix="+57" value={draft.emergencyPhone} onChange={value => update('emergencyPhone', value.replace(/\D/g, '').slice(0, 10))} required /></section></div></div>
      <div className="profile-save-footer"><img src={bottle} alt="" /><div>{error && <p className="profile-form-error" role="alert">{error}</p>}<Button type="submit" icon="check">Guardar cambios</Button><span>Datos de ejemplo guardados en este dispositivo.</span><button className="profile-mobile-logout" type="button" onClick={() => onNavigate('login')}><Icon name="logout" size={19} />Cerrar sesión</button></div></div></form>
  </div>;
}
