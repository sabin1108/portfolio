import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

const AxPortfolio = React.lazy(() => import('./app/AxPortfolio'));
const CompanyAxPortfolio = React.lazy(() => import('./app/CompanyAxPortfolio'));
const path = window.location.search ? '' : window.location.pathname;
const inBody = path === '/InBody' || path === '/InBody/resume';
const company = inBody ? 'inbody' : path === '/TeamJCurve' ? 'teamjcurve' : null;
const resumeOnly = path === '/InBody/resume' || window.location.hash === '#resume';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      {path === '/ax' ? <AxPortfolio /> : company ? <CompanyAxPortfolio company={company} resumeOnly={inBody && resumeOnly} /> : <App />}
    </React.Suspense>
  </React.StrictMode>,
);
