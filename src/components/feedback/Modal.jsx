import { useEffect, useRef } from 'react';
import Icon from '../ui/Icon';
export default function Modal({
  title,
  onClose,
  children
}) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={dialogRef} className="modal" onCancel={onClose} onClick={event => {
    if (event.target === event.currentTarget) {
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose();
    }
  }} aria-labelledby="modal-title"><button className="icon-button modal-close" onClick={onClose} aria-label="Cerrar"><Icon name="x" /></button><h2 id="modal-title">{title}</h2>{children}</dialog>;
}
