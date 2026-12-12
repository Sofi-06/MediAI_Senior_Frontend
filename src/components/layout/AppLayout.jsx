import { Waves } from '../illustrations';
import Icon from '../ui/Icon';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
export default function AppLayout({
  page,
  readStep,
  contentRef,
  onNavigate,
  onBack,
  overlays,
  children
}) {
  const flowMode = page === 'upload' && ['processing', 'confirm', 'deleted', 'error'].includes(readStep);
  const isCamera = page === 'upload' && readStep === 'camera';
  return <div className={`app-shell view-${page} ${flowMode ? 'flow-mode' : ''} ${isCamera ? 'camera-mode' : ''}`}>
    <a className="skip-link" href="#main-content">Saltar al contenido</a>
    <Waves className="app-waves" />
    <Sidebar page={page} onNavigate={onNavigate} />
    <div className="workspace">
      <main id="main-content" className={`main-content page-${page} step-${readStep}`} ref={contentRef} tabIndex={-1}>
        {page !== 'home' && !isCamera && <button className="mobile-back icon-button" aria-label="Volver" onClick={onBack}><Icon name="back" /></button>}
        {children}
      </main>
    </div>
    <Navbar mobile page={page} onNavigate={onNavigate} />
    {overlays}
  </div>;
}
