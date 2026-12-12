import { symbol, leaves } from '../assets';
import { Waves } from '../components/illustrations';
export default function SplashPage({
  navigate
}) {
  return <main className="splash-page">
    <Waves className="splash-top-wave" /><Waves />
    <button className="splash-logo" aria-label="MediAI Senior, continuar a iniciar sesión" onClick={() => navigate('login')}><img src={symbol} alt="" /><strong>MediAI</strong><span>SENIOR</span></button>
    <img className="splash-leaves" src={leaves} alt="" />
  </main>;
}
