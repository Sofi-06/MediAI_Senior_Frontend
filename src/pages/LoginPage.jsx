import { logo, leaves } from '../assets';
import { Waves } from '../components/illustrations';
import { Icon, Button } from '../components/ui';
import Toast from '../components/feedback/Toast';
export default function LoginPage({
  loginStep,
  phone,
  code,
  codeRef,
  formError,
  countdown,
  contentRef,
  notice,
  navigate,
  sendCode,
  verifyCode,
  changeCode,
  setPhone,
  setLoginStep,
  setFormError,
  setCode,
  setCountdown,
  setNotice
}) {
  const phonePanel = <section className={`auth-card phone-card ${loginStep === 'phone' ? 'current' : ''}`}>
    <h1>Iniciar sesión</h1>
    <p>Ingresa tu número de celular<br />para enviarte un código por SMS.</p>
    <form onSubmit={sendCode}>
      <label className="phone-field"><Icon name="phone" /><input type="tel" inputMode="numeric" autoComplete="tel-national" aria-label="Número de celular" placeholder="Número de celular" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d ]/g, '').slice(0, 13))} required /></label>
      {formError && loginStep === 'phone' && <p className="form-error" role="alert">{formError}</p>}
      <Button type="submit">Enviar código</Button>
    </form>
  </section>;
  const codePanel = <section className={`auth-card code-card ${loginStep === 'code' ? 'current' : ''}`}>
    <h1>Ingresa el código</h1>
    <p>Escribe el código de 6 dígitos<br />que te enviamos por SMS al<br />+57 {phone || '300 123 4567'}.</p>
    <form onSubmit={verifyCode}>
      <div className="otp-field">
        <div className="otp-boxes" aria-hidden="true">{Array.from({
            length: 6
          }, (_, i) => <span key={i}>{code[i]}</span>)}</div>
        <input ref={codeRef} aria-label="Código de seis dígitos" autoComplete="one-time-code" inputMode="numeric" maxLength={6} value={code} disabled={loginStep !== 'code'} onChange={e => changeCode(e.target.value)} />
      </div>
      {formError && loginStep === 'code' && <p className="form-error" role="alert">{formError}</p>}
      <button className="sr-only" type="submit" disabled={loginStep !== 'code'}>Verificar código</button>
    </form>
    <div className="resend"><p>¿No recibiste el código?</p><button disabled={countdown > 0 || loginStep !== 'code'} onClick={() => {
        setCountdown(59);
        setNotice('Código de demostración: 123456');
      }}>Reenviar código <span>{countdown > 0 ? `(00:${String(countdown).padStart(2, '0')})` : ''}</span></button></div>
  </section>;
  return <main className={`auth-page auth-${loginStep}`} ref={contentRef} tabIndex={-1}>
    <Waves className="auth-top-wave" /><Waves />
    {loginStep === 'code' && <button className="auth-back icon-button" aria-label="Cambiar número de celular" onClick={() => {
      setLoginStep('phone');
      setFormError('');
      setCode('');
    }}><Icon name="back" /></button>}
    <button className="auth-brand" onClick={() => navigate('splash')} aria-label="MediAI Senior"><img src={logo} alt="MediAI Senior" /></button>
    <div className="auth-panels">{loginStep === 'phone' ? phonePanel : codePanel}</div>
    <button className="demo-access" onClick={() => {
      setNotice('Demostración: no se envían SMS. Usa el código 123456.');
      if (loginStep === 'phone') {
        setPhone('300 123 4567');
        setLoginStep('code');
      }
    }}>Demo · Código 123456</button>
    <img className="auth-leaves" src={leaves} alt="" />
    <Toast message={notice} onClose={() => setNotice('')} />
  </main>;
}
