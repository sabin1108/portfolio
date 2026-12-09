import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

const AxPortfolio = React.lazy(() => import('./app/AxPortfolio'));
const CompanyAxPortfolio = React.lazy(() => import('./app/CompanyAxPortfolio'));
const path = window.location.search ? '' : window.location.pathname;
const inBody = path === '/InBody' || path === '/InBody/resume';
const mPlayground = path === '/MPlayground';
const frontendCompany = path === '/MakeItAll' ? 'makeitall' : path === '/Kmong' ? 'kmong' : undefined;
const company = inBody ? 'inbody' : path === '/MPlayground/resume' ? 'mplayground' : path === '/TeamJCurve' ? 'teamjcurve' : null;
const resumeOnly = path.endsWith('/resume') || (inBody && window.location.hash === '#resume');

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      {path === '/ax' || mPlayground || frontendCompany ? <AxPortfolio mPlayground={mPlayground} frontendCompany={frontendCompany} /> : company ? <CompanyAxPortfolio company={company} resumeOnly={resumeOnly} /> : <App />}
    </React.Suspense>
  </React.StrictMode>,
);
