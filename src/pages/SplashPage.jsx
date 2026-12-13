import { symbol, leaves } from '../assets';
import { Waves } from '../components/illustrations';
import AccessibilityButton from '../components/accessibility/AccessibilityButton';
export default function SplashPage({
  navigate
}) {
  return <main className="splash-page">
    <AccessibilityButton className="auth-accessibility" />
    <Waves className="splash-top-wave" /><Waves />
    <button className="splash-logo" aria-label="MediAI Senior, continuar a iniciar sesión" onClick={() => navigate('login')}><img src={symbol} alt="" /><strong>MediAI</strong><span>SENIOR</span></button>
    <img className="splash-leaves" src={leaves} alt="" />
  </main>;
}
