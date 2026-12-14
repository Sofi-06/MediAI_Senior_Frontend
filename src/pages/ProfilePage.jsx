import { useRef, useState } from 'react';
import { bottle } from '../assets';
import { Button, Icon } from '../components/ui';
import { Waves } from '../components/illustrations';
import Header from '../components/layout/Header';
import ProfileField from '../components/profile/ProfileField';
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
  const [error, setError] = useState('');
  const photoInput = useRef(null);
  const emailInput = useRef(null);
  const update = (key, value) => setDraft(current => ({
    ...current,
    [key]: value
  }));
  const recent = records.filter(record => record.status === 'taken').slice(0, 3);
  function submit(event) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      setError('Revisa tu correo electrónico.');
      emailInput.current?.focus();
      return;
    }
    setError('');
    onSave({
      ...draft,
      email: draft.email.trim().toLowerCase()
    });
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
  return <div className="profile-page-content">
    <Header className="profile-page-heading" title="Mi perfil"
      subtitle="Administra tu información y conoce más sobre MediAI Senior."
      icon="user" iconSize={48} showAccount={false} />
    <form className="profile-details-form" onSubmit={submit}>
      <div className="profile-details-grid">
        <section className="profile-section personal-section" aria-labelledby="profile-personal-title">
          <h2 id="profile-personal-title">Información personal</h2>
          <div className="personal-fields-layout">
            <div className="editable-avatar">
              <span>{draft.avatar ? <img src={draft.avatar} alt="Tu foto de perfil" /> : <Icon name="user" size={96} />}</span>
              <button type="button" aria-label="Cambiar foto de perfil" onClick={() => photoInput.current?.click()}><Icon name="camera" size={24} /></button>
              <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event => {
                choosePhoto(event.target.files[0]);
                event.target.value = '';
              }} />
            </div>
            <ProfileField label="Correo electrónico" icon="mail" inputRef={emailInput}
              type="email" autoComplete="email" required maxLength={254}
              value={draft.email} aria-invalid={Boolean(error)} aria-describedby={error ? 'profile-email-error' : undefined}
              onChange={value => { update('email', value); setError(''); }} />
          </div>
        </section>
        <section className="profile-section profile-history-section" aria-labelledby="profile-history-title">
          <h2 id="profile-history-title"><Icon name="history" size={35} />Historial de tomas</h2>
          <p>Consulta tus últimos medicamentos registrados.</p>
          <div className="profile-recent-records">
            {recent.length ? recent.map(record => <div className="profile-recent-row" key={`${record.date}-${record.id}`}>
              <Icon name="check" size={20} />
              <div><strong>{record.name || medicines.find(med => med.id === record.id)?.name || 'Medicamento'}</strong>
                <span>{new Date(record.at).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
              </div>
              <span className="recent-status">Tomada</span>
            </div>) : <p className="profile-history-empty">Las tomas que registres aparecerán aquí.</p>}
          </div>
          <Button secondary icon="history" type="button" onClick={() => onHistory()}>Ver historial completo</Button>
        </section>
        <section className="profile-section profile-about-section" aria-labelledby="profile-about-title">
          <h2 id="profile-about-title"><Icon name="info" size={35} />Acerca de la app</h2>
          <p>MediAI Senior te acompaña a cuidar de ti, paso a paso. Entiende tu fórmula médica, organiza tus medicamentos y lleva el registro de cada toma en un solo lugar. Con información clara y ayuda por voz, tu bienestar está siempre a tu alcance.</p>
          <div className="profile-about-art" aria-hidden="true">
            <Waves className="profile-about-waves" />
            <img src={bottle} alt="" />
          </div>
        </section>
      </div>
      <div className="profile-save-footer"><div>
        {error && <p className="profile-form-error" id="profile-email-error" role="alert">{error}</p>}
        <Button type="submit" icon="check">Guardar cambios</Button>
        <span>Los cambios se guardan en este dispositivo.</span>
        <button className="profile-mobile-logout" type="button" onClick={() => onNavigate('login')}><Icon name="logout" size={19} />Cerrar sesión</button>
      </div></div>
    </form>
  </div>;
}
