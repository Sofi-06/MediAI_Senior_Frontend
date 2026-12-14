import { scanner } from '../assets';
import { DocumentArt, PharmacyArt, TrashArt } from '../components/illustrations';
import { Icon, Button } from '../components/ui';
import CameraView from '../components/prescription/CameraView';
import ConfirmationCard from '../components/prescription/ConfirmationCard';
import { isBackendReady } from '../services/backend';
export default function PrescriptionPage({
  medicines,
  readStep,
  example,
  attempts,
  reading,
  onConfirmReading,
  fileRef,
  selectPhoto,
  exampleFormula,
  reviewAgain,
  navigate,
  setReadStep,
  setProfilePanel,
  setNotice
}) {
  const isCamera = readStep === 'camera';
  const confirmCard = <ConfirmationCard medicines={medicines} phrases={reading?.phrases || []} readMedicines={reading?.medicines || []} question={Boolean(reading?.question)} onConfirm={() => onConfirmReading(reading?.question ? 'YES' : null)} onReject={() => onConfirmReading('NO')} onRetry={reviewAgain} />;
  // Con el backend conectado el motivo lo dice la respuesta; sin él, la tarjeta sigue siendo de demostración.
  const failureText = reading?.phrases?.length
    ? reading.phrases.join(' ')
    : isBackendReady() ? 'No pudimos leer la foto.' : 'La lectura automática aún no está disponible. Intenta con la fórmula de ejemplo.';
  const errorCard = <section className={`flow-card error-card ${attempts >= 2 ? 'inactive-error' : ''}`}>
    <DocumentArt type="error" />
    <h2>No pude leer<br />la fórmula</h2>
    <p>{failureText}</p>
    <div className="flow-buttons"><Button icon="camera" onClick={reviewAgain}>Volver a tomar foto</Button><button className="example-link" onClick={exampleFormula}>Ver fórmula de ejemplo</button></div>
  </section>;
  const pharmacyCard = <section className={`flow-card pharmacy-card ${attempts < 2 ? 'inactive-error' : ''}`}>
    <PharmacyArt />
    <h2>Aún no puedo<br />leer la fórmula</h2>
    <p>He intentado 2 veces y no logré leerla con seguridad.<br /><span>Por tu salud, te recomiendo pedir ayuda en la farmacia para registrar tus medicamentos.</span></p>
    <div className="flow-buttons"><Button icon="store" onClick={() => setProfilePanel('pharmacy')}>Ir a la farmacia</Button><Button secondary icon="home" className="mobile-only" onClick={() => navigate('home')}>Volver al inicio</Button></div>
    <div className="privacy-note desktop-only"><Icon name="info" /><p>Prefiero no adivinar una dosis<br />para evitar riesgos.</p></div>
  </section>;
  return <>
          {readStep === 'upload' && <><div className="upload-heading"><h1>Leer mi fórmula</h1><p>Toma una foto de la fórmula médica o súbela desde tu computador.</p></div>
            <div className="upload-layout"><section className="upload-card">
              <div className="drop-zone" onDragOver={e => e.preventDefault()} onDrop={e => {
            e.preventDefault();
            selectPhoto(e.dataTransfer.files[0]);
          }}>
                <DocumentArt /><p>Toma una foto de la fórmula<br />o arrástrala aquí</p>
                <Button secondary icon="camera" onClick={() => setReadStep('camera')}>Tomar foto</Button>
                <button className="upload-link" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Subir imagen</button>
              </div>
              <div className="privacy-note"><Icon name="shield" size={30} /><p>Tu foto se eliminará después<br />de procesarla</p></div>
              <button className="example-link" onClick={exampleFormula}>Probar con una fórmula de ejemplo</button>
            </section><div className="desktop-confirm desktop-only">{confirmCard}</div></div>
          </>}
          {isCamera && <CameraView onBack={() => setReadStep('upload')} onPhoto={selectPhoto} onGallery={() => fileRef.current?.click()} onExample={exampleFormula} onNotice={setNotice} onNavigate={navigate} />}
          {readStep === 'processing' && <section className="processing-card" role="status"><img src={scanner} alt="" /><h1>Estamos leyendo<br />tu fórmula...</h1><div className="processing-steps"><div><span className="check-circle checked"><Icon name="check" size={20} /></span>Analizando imagen</div><div><span className={`check-circle ${example ? 'checked' : ''}`}>{example && <Icon name="check" size={20} />}</span>{example ? 'Identificando medicamentos' : 'Preparando imagen'}</div><div><span className="check-circle spinner" />Preparando instrucciones</div></div>{!example && !isBackendReady() && <small>Demostración: la lectura automática aún no está conectada.</small>}</section>}
          {readStep === 'confirm' && confirmCard}
          {readStep === 'deleted' && <section className="flow-card deleted-card"><TrashArt /><h1>Tu foto fue<br />eliminada</h1><p>Por tu seguridad, la imagen de la fórmula se borra automáticamente después de procesarla.</p><div className="flow-buttons"><Button onClick={() => navigate('medicines')}>Continuar</Button></div></section>}
          {readStep === 'error' && <div className="error-layout">{errorCard}{pharmacyCard}</div>}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event => {
      selectPhoto(event.target.files[0]);
      event.target.value = '';
    }} /></>;
}
