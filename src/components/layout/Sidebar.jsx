import { logo } from '../../assets';
import { Waves } from '../illustrations';
import Icon from '../ui/Icon';
import Navbar from './Navbar';
import AccessibilityButton from '../accessibility/AccessibilityButton';
export default function Sidebar({
  page,
  onNavigate
}) {
  return <aside className="sidebar">
    <button className="brand" onClick={() => onNavigate('home')} aria-label="MediAI Senior, ir al inicio"><img src={logo} alt="MediAI Senior" /></button>
    <Navbar page={page} onNavigate={onNavigate} />
    <AccessibilityButton className="sidebar-accessibility" showLabel />
    <button className="logout" onClick={() => onNavigate('login')}><Icon name="logout" /> Cerrar sesión</button>
    <Waves />
  </aside>;
}
