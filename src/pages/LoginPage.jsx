import { useRef, useState } from 'react';
import { logo, leaves } from '../assets';
import { Waves } from '../components/illustrations';
import { Icon, Button } from '../components/ui';
import AuthField from '../components/auth/AuthField';
import AccessibilityButton from '../components/accessibility/AccessibilityButton';
import PageReaderControls from '../components/accessibility/PageReaderControls';
import { paths } from '../config/routes';
import {
  DEMO_ACCOUNT, loginDemo, registerDemo, requestDemoPasswordReset,
  resetDemoPassword, passwordError
} from '../services/authDemo';
import { backendReady } from '../config/backend';
import {
  authMessage, confirmPasswordReset, confirmRegistration, login, register,
  requestPasswordReset
} from '../services/auth';

const copy = {
  login: { title: 'Iniciar sesión', description: 'Ingresa con tu usuario y contraseña para continuar.', submit: 'Iniciar sesión' },
  register: { title: 'Crear una cuenta', description: 'Crea tu acceso a MediAI Senior.', submit: 'Registrarme' },
  forgotPassword: { title: '¿Olvidaste tu contraseña?', description: 'Ingresa el correo electrónico que usaste al registrarte.', submit: 'Recuperar contraseña' },
  reset: { title: 'Crea una nueva contraseña', description: 'Elige una contraseña que puedas recordar y mantenla privada.', submit: 'Guardar contraseña' }
};

// Con el backend conectado, los errores y las reglas de la contraseña son las de Cognito.
const failure = error => (backendReady ? authMessage(error) : error instanceof Error ? error.message : 'No se pudo continuar. Inténtalo de nuevo.');
const passwordProblem = value => (backendReady && value.length < 10 ? 'La contraseña necesita al menos 10 caracteres.' : passwordError(value));
const resultTitle = {
  registered: backendReady ? '¡Tu cuenta está lista!' : '¡Tu cuenta de prueba está lista!',
  reset: 'Contraseña actualizada',
  requested: backendReady ? 'Revisa tu correo' : 'Recuperación de prueba',
  confirm: 'Confirma tu correo'
};

function AuthLink({ destination, navigate, children, ...props }) {
  return <a {...props} href={paths[destination]} onClick={event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(destination);
  }}>{children}</a>;
}

export default function LoginPage({ mode = 'login', contentRef, navigate, onLogin }) {
  const [values, setValues] = useState({ username: '', email: '', password: '', confirmPassword: '', code: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState('');
  const [resetToken, setResetToken] = useState(null);
  const [resetting, setResetting] = useState(false);
  const formRef = useRef(null);
  const resultRef = useRef(null);
  const errorRef = useRef(null);
  const view = resetting ? 'reset' : mode;
  const { title, description, submit } = copy[view];
  const creatingPassword = view === 'register' || view === 'reset';

  function update(name, value) {
    setValues(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: '', ...(name === 'password' ? { confirmPassword: '' } : {}) }));
    setFormError('');
  }

  function validate() {
    const nextErrors = {};
    // Con el backend conectado la cuenta es el correo de Cognito: no hay nombre de usuario.
    if (!backendReady && (view === 'login' || view === 'register')) {
      if (!values.username.trim()) nextErrors.username = 'Ingresa tu nombre de usuario.';
      else if (view === 'register' && !/^[a-zA-Z0-9._-]{3,30}$/.test(values.username.trim())) {
        nextErrors.username = 'Usa de 3 a 30 letras, números, puntos, guiones o guiones bajos.';
      }
    }
    if (view === 'register' || view === 'forgotPassword' || (backendReady && view === 'login')) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = 'Ingresa un correo electrónico válido.';
    }
    if (backendReady && view === 'reset' && !values.code.trim()) {
      nextErrors.code = 'Ingresa el código que te enviamos por correo.';
    }
    if (view !== 'forgotPassword') {
      if (!values.password) nextErrors.password = 'Ingresa tu contraseña.';
      else if (creatingPassword && passwordProblem(values.password)) nextErrors.password = passwordProblem(values.password);
    }
    if (creatingPassword && (!values.confirmPassword || values.password !== values.confirmPassword)) {
      nextErrors.confirmPassword = values.confirmPassword ? 'Las contraseñas no coinciden.' : 'Confirma tu contraseña.';
    }
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) formRef.current?.elements.namedItem(first)?.focus();
    return !first;
  }

  function showResult(value) {
    setResult(value);
    setValues(current => ({ ...current, password: '', confirmPassword: '', code: '' }));
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  // El código de confirmación de Cognito se pide en el mismo panel del resultado.
  async function handleConfirmCode() {
    if (pending) return;
    if (!values.code.trim()) {
      setFormError('Ingresa el código que te enviamos por correo.');
      return;
    }
    setPending(true);
    setFormError('');
    try {
      await confirmRegistration({ email: values.email, code: values.code });
      showResult('registered');
    } catch (error) {
      setFormError(failure(error));
    } finally {
      setPending(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || !validate()) return;
    setPending(true);
    setFormError('');
    try {
      if (view === 'login') {
        if (backendReady) {
          await login({ email: values.email, password: values.password });
          // Se arranca la app de nuevo para que las primeras llamadas ya lleven el token:
          // sin esto hay que recargar a mano después de entrar.
          window.location.assign(paths.home);
          return;
        }
        await loginDemo(values);
        onLogin();
      } else if (view === 'register') {
        if (backendReady) {
          await register({ email: values.email, password: values.password });
          showResult('confirm');
        } else {
          await registerDemo(values);
          showResult('registered');
        }
      } else if (view === 'forgotPassword') {
        if (backendReady) {
          await requestPasswordReset(values.email);
          setResetToken('cognito');
        } else {
          setResetToken(await requestDemoPasswordReset(values.email));
        }
        showResult('requested');
      } else {
        if (backendReady) await confirmPasswordReset({ email: values.email, code: values.code, password: values.password });
        else await resetDemoPassword(resetToken, values.password);
        setResetToken(null);
        showResult('reset');
      }
    } catch (error) {
      setFormError(failure(error));
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setPending(false);
    }
  }

  function restartRecovery() {
    setResult('');
    setResetting(false);
    setResetToken(null);
    setErrors({});
    setFormError('');
    setValues(current => ({ ...current, password: '', confirmPassword: '' }));
    requestAnimationFrame(() => formRef.current?.elements.namedItem('email')?.focus());
  }

  const field = (name, props) => <AuthField {...props} name={name} value={values[name]} error={errors[name]}
    onChange={event => update(name, event.target.value)} required />;

  return <main className={`auth-page auth-${mode}`} ref={contentRef} tabIndex={-1}>
    <Waves className="auth-top-wave" /><Waves className="auth-bottom-wave" />
    <AccessibilityButton className="auth-accessibility" />
    {mode !== 'login' && <AuthLink className="auth-back" destination="login" navigate={navigate}>
      <Icon name="back" size={20} /><span>Volver al inicio de sesión</span>
    </AuthLink>}
    <AuthLink className="auth-brand" destination="splash" navigate={navigate} aria-label="MediAI Senior, ir al inicio">
      <img src={logo} alt="MediAI Senior" />
    </AuthLink>
    <PageReaderControls />
    <div className="auth-panels">
      <section className="auth-card" aria-labelledby="auth-title">
        {result ? <div className="auth-result" ref={resultRef} tabIndex={-1}>
          <span className="auth-status-icon"><Icon name={result === 'requested' ? 'mail' : 'check'} size={32} /></span>
          <h1 id="auth-title">{resultTitle[result]}</h1>
          {result === 'registered' && (backendReady
            ? <p>Ya puedes iniciar sesión con <strong>{values.email.trim()}</strong> y la contraseña que elegiste.</p>
            : <p>Ya puedes iniciar sesión con el usuario <strong>{values.username.trim()}</strong> y la contraseña que elegiste. Tu cuenta estará disponible hasta que recargues la página.</p>)}
          {result === 'reset' && (backendReady
            ? <p>Ya puedes iniciar sesión con tu contraseña nueva.</p>
            : <p>Guardamos la nueva contraseña para esta demostración. Ya puedes usarla para iniciar sesión.</p>)}
          {result === 'confirm' && <>
            <p>Te enviamos un código a <strong>{values.email.trim()}</strong>. Escríbelo para activar tu cuenta.</p>
            {field('code', {
              label: 'Código del correo', icon: 'mail', inputMode: 'numeric', autoComplete: 'one-time-code',
              autoCapitalize: 'none', spellCheck: false, placeholder: '123456', maxLength: 12
            })}
            {formError && <p className="auth-form-error" role="alert"><Icon name="info" size={20} /><span>{formError}</span></p>}
            <Button type="button" disabled={pending} onClick={handleConfirmCode}>{pending ? 'Un momento…' : 'Confirmar cuenta'}</Button>
          </>}
          {result === 'requested' && (backendReady ? <>
            <p>Si <strong>{values.email.trim()}</strong> tiene una cuenta, te enviamos un código para cambiar la contraseña.</p>
            <Button type="button" onClick={() => {
              setResult('');
              setFormError('');
              setResetting(true);
              requestAnimationFrame(() => formRef.current?.elements.namedItem('code')?.focus());
            }}>Ya tengo el código</Button>
            <button type="button" className="auth-text-link" onClick={restartRecovery}>Usar otro correo</button>
          </> : <>
            <p>Si <strong>{values.email.trim()}</strong> corresponde a una cuenta de prueba, puedes continuar con el cambio de contraseña aquí.</p>
            <p className="auth-recovery-note">No se envían correos en esta demostración. Para probarla, usa <strong>{DEMO_ACCOUNT.email}</strong> o el correo de una cuenta que acabas de crear.</p>
            {resetToken && <Button type="button" onClick={() => {
              setResult('');
              setResetting(true);
              requestAnimationFrame(() => formRef.current?.elements.namedItem('password')?.focus());
            }}>Probar cambio de contraseña</Button>}
            <button type="button" className="auth-text-link" onClick={restartRecovery}>Usar otro correo</button>
          </>)}
          <AuthLink destination="login" navigate={navigate} className={`button ${result === 'requested' ? 'secondary' : 'primary'}`}>Volver a iniciar sesión</AuthLink>
        </div> : <>
          {(view === 'forgotPassword' || view === 'reset') && <span className="auth-status-icon"><Icon name="lock" size={30} /></span>}
          <h1 id="auth-title">{title}</h1>
          <p className="auth-description">{description}</p>
          <form ref={formRef} onSubmit={handleSubmit} noValidate aria-busy={pending}>
            <fieldset disabled={pending} className="auth-fields">
              <legend className="sr-only">{title}</legend>
              {!backendReady && (view === 'login' || view === 'register') && field('username', {
                label: 'Usuario', icon: 'user', autoComplete: 'username', autoCapitalize: 'none', spellCheck: false,
                placeholder: 'Tu nombre de usuario', maxLength: 30,
                hint: view === 'register' ? 'Entre 3 y 30 caracteres, sin espacios.' : undefined
              })}
              {(view === 'register' || view === 'forgotPassword' || (backendReady && view === 'login')) && field('email', {
                label: 'Correo electrónico', icon: 'mail', type: 'email', autoComplete: 'email',
                autoCapitalize: 'none', spellCheck: false, placeholder: 'tucorreo@ejemplo.com', maxLength: 254
              })}
              {backendReady && view === 'reset' && field('code', {
                label: 'Código del correo', icon: 'mail', inputMode: 'numeric', autoComplete: 'one-time-code',
                autoCapitalize: 'none', spellCheck: false, placeholder: '123456', maxLength: 12
              })}
              {view !== 'forgotPassword' && field('password', {
                label: view === 'reset' ? 'Nueva contraseña' : 'Contraseña', icon: 'lock', type: 'password',
                autoComplete: creatingPassword ? 'new-password' : 'current-password', maxLength: 128,
                placeholder: creatingPassword ? 'Crea tu contraseña' : 'Tu contraseña',
                hint: creatingPassword ? (backendReady ? 'Al menos 10 caracteres.' : 'Al menos 8 caracteres, una letra y un número.') : undefined
              })}
              {creatingPassword && field('confirmPassword', {
                label: 'Confirmar contraseña', icon: 'lock', type: 'password', autoComplete: 'new-password',
                placeholder: 'Repite la contraseña', maxLength: 128
              })}
              {view === 'login' && <AuthLink className="auth-forgot auth-text-link" destination="forgotPassword" navigate={navigate}>Olvidé mi contraseña</AuthLink>}
              {formError && <p className="auth-form-error" role="alert" tabIndex={-1} ref={errorRef}><Icon name="info" size={20} /><span>{formError}</span></p>}
              <Button type="submit" disabled={pending}>{pending ? 'Un momento…' : submit}</Button>
            </fieldset>
          </form>
          {view === 'login' ? <div className="auth-footer">
            <p>¿Aún no tienes una cuenta?</p>
            <AuthLink className="button secondary" destination="register" navigate={navigate}>Crear una cuenta</AuthLink>
          </div> : <div className="auth-footer auth-footer-inline">
            {view === 'register' && <p>¿Ya tienes una cuenta?</p>}
            <AuthLink className="auth-text-link" destination="login" navigate={navigate}>Iniciar sesión</AuthLink>
            {view === 'reset' && <button type="button" className="auth-text-link" onClick={restartRecovery}>Solicitar otra recuperación</button>}
          </div>}
        </>}
      </section>
      <aside className="auth-demo" aria-label="Información de la demostración">
        <Icon name="info" size={20} />
        <div>
          {mode === 'login' ? (backendReady ? <p><strong>Conectado al servidor.</strong> Entra con el correo y la contraseña de tu cuenta.</p> : <>
            <div className="auth-demo-heading"><strong>Modo demostración</strong>
            <button type="button" className="auth-text-link" aria-label="Completar datos de prueba" disabled={pending} onClick={() => {
              setValues({ username: DEMO_ACCOUNT.username, password: DEMO_ACCOUNT.password, email: '', confirmPassword: '' });
              setErrors({});
              setFormError('');
              formRef.current?.elements.namedItem('username')?.focus();
            }}>Usar datos de prueba</button>
            </div>
            <p>Usuario: <b>{DEMO_ACCOUNT.username}</b> · Clave inicial: <b>{DEMO_ACCOUNT.password}</b></p>
          </>) : <p><strong>Demostración.</strong> Datos ficticios; se borran al recargar. No se envían correos.</p>}
        </div>
      </aside>
    </div>
    <img className="auth-leaves" src={leaves} alt="" />
  </main>;
}
