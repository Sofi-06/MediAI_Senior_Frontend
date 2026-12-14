import MedicineRow from '../components/medicines/MedicineRow';
import MedicationEmptyState from '../components/medicines/MedicationEmptyState';
export default function MedicinesPage({
  medicines,
  done,
  navigate,
  failed = false
}) {
  // Si la consulta al servidor falló, la lista puede ser la de antes: se dice, no se muestra como si estuviera al día.
  const warning = <p className="today-dose-empty" role="status">No pudimos consultar tus medicamentos. Revisa tu conexión e inténtalo de nuevo.</p>;
  if (failed && !medicines.length) return <><h1 className="screen-title">Mis medicamentos</h1><section className="full-medicine-list">{warning}</section></>;
  return <><h1 className="screen-title">Mis medicamentos</h1><section className="full-medicine-list">{failed && warning}{medicines.length ? medicines.map(med => <MedicineRow key={med.id} medicine={med} taken={done(med)} onOpen={medicine => navigate('now', medicine.id)} />) : <MedicationEmptyState panel onAdd={() => navigate('upload')} />}</section></>;
}
