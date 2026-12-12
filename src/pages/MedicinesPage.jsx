import MedicineRow from '../components/medicines/MedicineRow';
export default function MedicinesPage({
  medicines,
  done,
  navigate
}) {
  return <><h1 className="screen-title">Mis medicamentos</h1><section className="full-medicine-list">{medicines.map(med => <MedicineRow key={med.id} medicine={med} taken={done(med)} onOpen={medicine => navigate('now', medicine.id)} />)}</section></>;
}
