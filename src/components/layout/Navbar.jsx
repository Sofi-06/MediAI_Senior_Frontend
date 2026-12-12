import { navItems } from '../../config/routes';
import Icon from '../ui/Icon';
export default function Navbar({
  page,
  onNavigate,
  mobile = false
}) {
  return <nav className={mobile ? 'bottom-nav' : undefined} aria-label={mobile ? 'Navegación móvil' : 'Navegación principal'}>
    {navItems.map(([destination, icon, label]) => {
      const active = page === destination || destination === 'takes' && ['medicines', 'now'].includes(page);
      return <button key={destination} className={`nav-item ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => onNavigate(destination)}><Icon name={icon} /><span>{label}</span></button>;
    })}
  </nav>;
}
