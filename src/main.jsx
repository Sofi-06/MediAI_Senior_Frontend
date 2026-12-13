import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import './styles/accessibility.css';
import App from './App.jsx';
import AccessibilityTools from './components/accessibility/AccessibilityTools.jsx';
createRoot(document.getElementById('root')).render(<StrictMode>
    <AccessibilityTools><App /></AccessibilityTools>
  </StrictMode>);
