import { useState } from 'react';
import Icon from '../ui/Icon';

export default function AuthField({ label, name, icon, type = 'text', error, hint, ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const description = error ? `${name}-error` : hint ? `${name}-hint` : undefined;

  return <div className="auth-field-group">
    <label htmlFor={name}>{label}</label>
    <div className={`auth-field ${error ? 'has-error' : ''}`}>
      <Icon name={icon} size={22} />
      <input {...props} id={name} name={name} type={isPassword && visible ? 'text' : type}
        aria-invalid={Boolean(error)} aria-describedby={description || undefined} />
      {isPassword && <button type="button" className="password-toggle icon-button"
        aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`} aria-pressed={visible}
        onClick={() => setVisible(!visible)}><Icon name={visible ? 'eyeOff' : 'eye'} size={22} /></button>}
    </div>
    {hint && !error && <p className="auth-field-hint" id={`${name}-hint`}>{hint}</p>}
    {error && <p className="form-error" id={`${name}-error`}>{error}</p>}
  </div>;
}
