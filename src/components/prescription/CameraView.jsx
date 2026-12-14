import { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon';
import AccessibilityButton from '../accessibility/AccessibilityButton';
import PageReaderControls from '../accessibility/PageReaderControls';
import MobileAccountMenu from '../layout/MobileAccountMenu';
export default function CameraView({
  onBack,
  onPhoto,
  onGallery,
  onExample,
  onNotice,
  onNavigate
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [available, setAvailable] = useState(false);
  const [torch, setTorch] = useState(false);
  useEffect(() => {
    let disposed = false;
    const openCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {
              ideal: 'environment'
            }
          },
          audio: false
        });
        if (disposed) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        setAvailable(true);
      } catch {/* The example stays available when camera permission is declined. */}
    };
    openCamera();
    return () => {
      disposed = true;
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);
  function capture() {
    const video = videoRef.current;
    if (!available) {
      onExample();
      return;
    }
    if (!video.videoWidth) {
      onNotice('Espera un momento a que la cámara esté lista.');
      return;
    }
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 2000 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
      if (blob) onPhoto(new File([blob], 'formula.jpg', {
        type: 'image/jpeg'
      }));
    }, 'image/jpeg', 0.9);
  }
  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track?.getCapabilities?.().torch) {
      onNotice('El flash no está disponible en este dispositivo.');
      return;
    }
    try {
      await track.applyConstraints({
        advanced: [{
          torch: !torch
        }]
      });
      setTorch(!torch);
    } catch {
      onNotice('No se pudo activar el flash. Busca un lugar con buena luz.');
    }
  }
  return <section className={`camera-view ${available ? 'camera-live' : 'camera-example'}`} aria-label="Cámara para leer fórmula">
    <video ref={videoRef} autoPlay playsInline muted aria-label="Vista de la cámara" />
    <div className="camera-top"><button className="icon-button" onClick={onBack} aria-label="Volver a leer fórmula"><Icon name="back" size={29} /></button><AccessibilityButton /><button className={`icon-button ${torch ? 'torch-on' : ''}`} onClick={toggleTorch} aria-label="Activar o desactivar flash"><Icon name="flash" size={26} /></button><MobileAccountMenu onNavigate={onNavigate} /></div>
    <PageReaderControls />
    <p className="camera-guide">Coloca toda la fórmula<br />dentro del recuadro</p>
    <div className="camera-frame"><i /><i /><i /><i />{!available && <div className="example-paper"><strong>FÓRMULA MÉDICA</strong><p>Acetaminofén 500 mg.<br />1 tableta 8:00 a. m.</p><p>Omeprazol 20 mg.<br />1 cápsula 2:00 p. m.</p><p>Losartán 50 mg.<br />1 tableta 8:00 p. m.</p><span>Fórmula de ejemplo</span></div>}</div>
    {!available && <button className="camera-demo-label" onClick={onExample}>Vista de ejemplo · Toca para probar</button>}
    <div className="camera-controls"><button className="gallery-button" onClick={onGallery} aria-label="Subir imagen de la galería"><Icon name="image" size={29} /></button><button className="shutter-button" onClick={capture} aria-label={available ? 'Capturar foto de la fórmula' : 'Leer fórmula de ejemplo'}><Icon name="camera" size={42} /></button><span /></div>
  </section>;
}
