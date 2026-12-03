import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

const AxPortfolio = React.lazy(() => import('./app/AxPortfolio'));
const InBodyPortfolio = React.lazy(() => import('./app/InBodyPortfolio'));
const path = window.location.search ? '' : window.location.pathname;
const inBody = path === '/InBody' || path === '/InBody/resume';
const resumeOnly = path === '/InBody/resume' || window.location.hash === '#resume';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      {path === '/ax' ? <AxPortfolio /> : inBody ? <InBodyPortfolio resumeOnly={resumeOnly} /> : <App />}
    </React.Suspense>
  </React.StrictMode>,
);
