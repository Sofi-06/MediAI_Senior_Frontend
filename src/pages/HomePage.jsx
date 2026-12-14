import { bottle } from '../assets';
import Header from '../components/layout/Header';
import Icon from '../components/ui/Icon';
import MedicineRow from '../components/medicines/MedicineRow';
import MedicationEmptyState from '../components/medicines/MedicationEmptyState';
import PageReaderControls from '../components/accessibility/PageReaderControls';
export default function HomePage({
  name,
  medicines,
  done,
  navigate,
  startFormula
}) {
  return <>
          <Header variant="home" onNavigate={navigate} />
          <PageReaderControls />
          <div className="home-heading"><h1>{name ? `¡Hola, ${name.split(' ')[0]}!` : '¡Hola!'}</h1><p>Aquí puedes gestionar tus<br className="mobile-only" /> medicamentos y tomas.</p><img className="home-bottle-mobile" src={bottle} alt="" /></div>
          <div className="action-grid">
            <button className="action-card action-now" onClick={() => navigate('now')}><Icon name="calendar" size={56} /><strong>¿Qué me toca<br />ahora?</strong><Icon name="arrow" size={27} /></button>
            <button className="action-card action-scan" onClick={startFormula}><Icon name="camera" size={56} /><span><strong>Leer mi fórmula</strong><span>Toma una foto y recibe<br />instrucciones claras</span></span><Icon name="arrow" size={27} /></button>
          </div>
          <button className="mobile-medicines-link" onClick={() => navigate('medicines')}><Icon name="medicines" size={27} /><span><strong>Mis medicamentos</strong>{!medicines.length && <small>Aquí aparecerán tus medicamentos.</small>}</span><Icon name="arrow" size={24} /></button>
          <div className="home-medicines-layout desktop-only"><section className="medicines-card"><h2>Mis medicamentos</h2>{medicines.length ? medicines.map(med => <MedicineRow key={med.id} medicine={med} taken={done(med)} onOpen={medicine => navigate('now', medicine.id)} />) : <MedicationEmptyState onAdd={startFormula} />}</section><img className="home-bottle" src={bottle} alt="Frasco de medicamentos con una cápsula" /></div></>;
}
