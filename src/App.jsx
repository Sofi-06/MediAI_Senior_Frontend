import { medicines } from './data/medicines';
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
export default function App() {
  const state = useAppState();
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
  if (page === 'login') return <LoginPage loginStep={state.loginStep} phone={state.phone} code={state.code} codeRef={state.codeRef} contentRef={contentRef} formError={state.formError} countdown={state.countdown} notice={state.notice} navigate={navigate} sendCode={state.sendCode} verifyCode={state.verifyCode} changeCode={state.changeCode} setPhone={state.setPhone} setLoginStep={state.setLoginStep} setFormError={state.setFormError} setCode={state.setCode} setCountdown={state.setCountdown} setNotice={setNotice} />;
  function goBack() {
    if (page === 'upload' && readStep !== 'upload') {
      state.setReadStep('upload');
      state.setPreview(null);
    } else navigate('home');
  }
  return <AppLayout page={page} readStep={readStep} contentRef={contentRef} onNavigate={navigate} onBack={goBack} overlays={<>{toast}<InformationModal panel={state.profilePanel} onClose={() => state.setProfilePanel(null)} /></>}>
    {page === 'home' && <HomePage name={state.name} medicines={medicines} done={state.done} navigate={navigate} openHistory={openHistory} startFormula={state.startFormula} />}
    {page === 'medicines' && <MedicinesPage medicines={medicines} done={state.done} navigate={navigate} />}
    {page === 'now' && <CurrentDosePage current={state.current} done={state.done} markTaken={state.markTaken} openHistory={openHistory} navigate={navigate} />}
    {page === 'takes' && <TakesPage medicines={medicines} profile={state.profile} records={state.historyRecords} history={state.history} days={state.historyDays} selectedId={state.selectedId} next={state.next} done={state.done} onTaken={state.markTaken} onViewChange={state.changeTakesView} onDaysChange={days => state.updateHistoryFilter(days, state.selectedId)} onMedicineChange={id => state.updateHistoryFilter(state.historyDays, id)} onHistory={openHistory} onNavigate={navigate} onSpeak={state.speak} />}
    {page === 'profile' && <ProfilePage profile={state.profile} records={state.allHistory} medicines={medicines} onSave={state.saveProfile} onHistory={openHistory} onNavigate={navigate} onNotice={setNotice} />}
    {page === 'upload' && <PrescriptionPage medicines={medicines} readStep={readStep} example={state.example} attempts={state.attempts} fileRef={state.fileRef} selectPhoto={state.selectPhoto} exampleFormula={state.exampleFormula} reviewAgain={state.reviewAgain} navigate={navigate} setReadStep={state.setReadStep} setPreview={state.setPreview} setProfilePanel={state.setProfilePanel} setNotice={setNotice} />}
  </AppLayout>;
}
