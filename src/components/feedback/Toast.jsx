import Icon from '../ui/Icon';
export default function Toast({
  message,
  onClose
}) {
  if (!message) return null;
  return <div className="toast" role="status">{message}<button aria-label="Cerrar aviso" onClick={onClose}><Icon name="x" size={18} /></button></div>;
}
