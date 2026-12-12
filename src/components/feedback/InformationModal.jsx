import { logo } from '../../assets';
import { PharmacyArt } from '../illustrations';
import Button from '../ui/Button';
import Modal from './Modal';
export default function InformationModal({
  panel,
  onClose
}) {
  if (!panel) return null;
  return <Modal onClose={onClose} title={panel === 'pharmacy' ? 'Pide ayuda en tu farmacia' : 'Acerca de MediAI'}>
    <div className="modal-art">{panel === 'pharmacy' ? <PharmacyArt /> : <img src={logo} alt="MediAI Senior" />}</div>
    <p>{panel === 'pharmacy' ? 'Lleva tu fórmula médica a tu farmacia de confianza. Pide al personal que te ayude a confirmar los nombres, las dosis y los horarios con tu profesional de salud.' : 'MediAI Senior te acompaña en cada toma. Esta es una demostración con medicamentos de ejemplo. No se envían SMS ni se realiza lectura automática. Los registros de tomas se guardan solo en este navegador.'}</p>
    <Button onClick={onClose}>Entendido</Button>
  </Modal>;
}
