import MedicineRow from '../components/medicines/MedicineRow';
import MedicationEmptyState from '../components/medicines/MedicationEmptyState';
export default function MedicinesPage({
  medicines,
  done,
  navigate
}) {
  return <><h1 className="screen-title">Mis medicamentos</h1><section className="full-medicine-list">{medicines.length ? medicines.map(med => <MedicineRow key={med.id} medicine={med} taken={done(med)} onOpen={medicine => navigate('now', medicine.id)} />) : <MedicationEmptyState panel onAdd={() => navigate('upload')} />}</section></>;
}
