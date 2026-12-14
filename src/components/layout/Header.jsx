import { logo } from '../../assets';
import Icon from '../ui/Icon';
export default function Header({
  variant = 'detail',
  className = '',
  title,
  subtitle,
  icon,
  iconSize = 45,
  onNavigate
}) {
  if (variant === 'home') return <header className="home-header">
    <button className="mobile-brand brand" onClick={() => onNavigate('home')} aria-label="MediAI Senior, inicio"><img src={logo} alt="MediAI Senior" /></button>
  </header>;
  return <header className={`detail-page-heading${className ? ' ' + className : ''}`}>
    <span className="heading-symbol"><Icon name={icon} size={iconSize} /></span>
    <div><h1>{title}</h1><p>{subtitle}</p></div>
  </header>;
}
