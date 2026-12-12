import { logo } from '../../assets';
import Icon from '../ui/Icon';
import AccountMenu from './AccountMenu';
export default function Header({
  variant = 'detail',
  className = '',
  title,
  subtitle,
  icon,
  iconSize = 45,
  profile,
  onNavigate,
  onHistory,
  showAccount = true
}) {
  if (variant === 'home') return <header className="home-header">
    <button className="mobile-brand brand" onClick={() => onNavigate('home')} aria-label="MediAI Senior, inicio"><img src={logo} alt="MediAI Senior" /></button>
    <button className="icon-button history-button" aria-label="Ver historial de tomas" title="Historial de tomas" onClick={() => onHistory()}><Icon name="history" size={28} /></button>
  </header>;
  return <header className={`detail-page-heading${className ? ' ' + className : ''}`}>
    <span className="heading-symbol"><Icon name={icon} size={iconSize} /></span>
    <div><h1>{title}</h1><p>{subtitle}</p></div>
    {showAccount && <AccountMenu profile={profile} onProfile={() => onNavigate('profile')} onHistory={() => onHistory()} onLogout={() => onNavigate('login')} />}
  </header>;
}
