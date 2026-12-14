import useAppState from './hooks/useAppState';
import AppLayout from './components/layout/AppLayout';
import Toast from './components/feedback/Toast';
import InformationModal from './components/feedback/InformationModal';
import SplashPage from './pages/SplashPage';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import MedicinesPage from './pages/MedicinesPage';
import CurrentDosePage from './pages/CurrentDosePage';
import PrescriptionPage from './pages/PrescriptionPage';
import TakesPage from './pages/TakesPage';
import ProfilePage from './pages/ProfilePage';
import { useContext } from 'react';
import { AccessibilityContext } from './components/accessibility/AccessibilityContext';
export default function App() {
  const state = useAppState();
  // La lista de medicamentos sale del hook: con el backend conectado puede venir de GET /medicines.
  const { medicines } = state;
  const { reader } = useContext(AccessibilityContext);
  const {
    page,
    readStep,
    contentRef,
    navigate,
    openHistory,
    setNotice
  } = state;
  const toast = <Toast message={state.notice} onClose={() => setNotice('')} />;
  if (page === 'splash') return <SplashPage navigate={navigate} />;
  if (['login', 'register', 'forgotPassword'].includes(page)) return <LoginPage key={page} mode={page} contentRef={contentRef} navigate={navigate} onLogin={() => {
    navigate('home');
    setNotice('Bienvenido a la demostración de MediAI Senior.');
  }} />;
  function goBack() {
    if (page === 'upload' && readStep !== 'upload') {
      state.setReadStep('upload');
      state.setPreview(null);
    } else navigate('home');
  }
  return <AppLayout page={page} profile={state.profile} readStep={readStep} contentRef={contentRef} onNavigate={navigate} onBack={goBack} overlays={<>{toast}<InformationModal panel={state.profilePanel} onClose={() => state.setProfilePanel(null)} /></>}>
    {page === 'home' && <HomePage name={state.name} medicines={medicines} done={state.done} navigate={navigate} startFormula={state.startFormula} />}
    {page === 'medicines' && <MedicinesPage medicines={medicines} done={state.done} navigate={navigate} failed={state.medicinesFailed} />}
    {page === 'now' && <CurrentDosePage current={state.current} message={state.doseMessage} done={state.done} markTaken={state.markTaken} openHistory={openHistory} navigate={navigate} />}
    {page === 'takes' && <TakesPage medicines={medicines} takes={state.todayTakes} nextTake={state.nextTake} records={state.historyRecords} history={state.history} days={state.historyDays} selectedId={state.selectedId} onTaken={state.markTaken} onViewChange={state.changeTakesView} onDaysChange={days => state.updateHistoryFilter(days, state.selectedId)} onMedicineChange={id => state.updateHistoryFilter(state.historyDays, id)} onHistory={openHistory} onNavigate={navigate} onSpeak={reader.start} historyDemo={!state.historyFromBackend} />}
    {page === 'profile' && <ProfilePage key={state.profile.email} profile={state.profile} records={state.allHistory} medicines={medicines} onSave={state.saveProfile} onHistory={openHistory} onNavigate={navigate} onNotice={setNotice} />}
    {page === 'upload' && <PrescriptionPage medicines={medicines} readStep={readStep} example={state.example} attempts={state.attempts} reading={state.reading} onConfirmReading={state.confirmReading} fileRef={state.fileRef} selectPhoto={state.selectPhoto} exampleFormula={state.exampleFormula} reviewAgain={state.reviewAgain} navigate={navigate} setReadStep={state.setReadStep} setProfilePanel={state.setProfilePanel} setNotice={setNotice} />}
  </AppLayout>;
}
