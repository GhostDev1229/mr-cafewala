import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';

const still = new URLSearchParams(location.search).get('still');
if (still) {
  // developer tool used by scripts/render-stills.mjs to photograph the 3D models
  import('./scenes/still.js').then((m) => m.renderStill(still));
} else {
  createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
}
