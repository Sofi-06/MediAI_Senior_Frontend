import { capsule } from '../../assets';
export default function MedicineImage({
  medicine
}) {
  return <span className={`medicine-art ${medicine.image === capsule ? 'capsule-art' : 'tablet-art'}`} aria-hidden="true">{medicine.image === capsule ? <span className="capsule-model" /> : <img src={medicine.image} alt="" />}</span>;
}
