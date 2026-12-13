import { Waves } from '../illustrations';
import Icon from '../ui/Icon';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import AccessibilityButton from '../accessibility/AccessibilityButton';
import PageReaderControls from '../accessibility/PageReaderControls';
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
        {page !== 'home' && !isCamera && <button className="mobile-back" onClick={onBack}><Icon name="arrowLeft" size={25} strokeWidth={2.6} /><span>Volver</span></button>}
        {!isCamera && <div className="mobile-tools">
          <AccessibilityButton />
          <button type="button" className="mobile-history icon-button" aria-label="Ver historial de tomas" title="Historial de tomas" onClick={() => onNavigate('takes', null, true)}><Icon name="history" size={27} /></button>
        </div>}
        {page !== 'home' && !isCamera && <PageReaderControls />}
        {children}
      </main>
    </div>
    <Navbar mobile page={page} onNavigate={onNavigate} />
    {overlays}
  </div>;
}
