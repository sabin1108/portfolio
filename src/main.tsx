import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

const AxPortfolio = React.lazy(() => import('./app/AxPortfolio'));
const CompanyAxPortfolio = React.lazy(() => import('./app/CompanyAxPortfolio'));
const AxAutomationPortfolio = React.lazy(() => import('./app/AxAutomationPortfolio'));
const FrontendPortfolio = React.lazy(() => import('./app/FrontendPortfolio'));
const path = window.location.pathname.replace(/(.)\/+$/, '$1');
const inBody = path === '/InBody' || path === '/InBody/resume';
const mPlayground = path === '/MPlayground';
const frontendVariant = path === '/Frontend' ? 'common' : path === '/MakeItAll' ? 'makeitall' : undefined;
const company = inBody ? 'inbody' : path === '/MPlayground/resume' ? 'mplayground' : path === '/TeamJCurve' ? 'teamjcurve' : null;
const frontendCompany = ['/ax/bitdal', '/ax/tpc', '/ax/tubeplus', '/ax/gunganguri'].includes(path) ? path.slice(4) : undefined;
const resumeOnly = path.endsWith('/resume') || (inBody && window.location.hash === '#resume');

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      {path === '/Frontend' ? <FrontendPortfolio /> : frontendCompany ? <FrontendPortfolio company={frontendCompany} /> : path === '/Kmong' ? <AxAutomationPortfolio variant="kmong" /> : path === '/ax' || path.startsWith('/ax/') ? <AxAutomationPortfolio variant={path.split('/')[2]} /> : mPlayground || frontendVariant ? <AxPortfolio mPlayground={mPlayground} frontendVariant={frontendVariant} /> : company ? <CompanyAxPortfolio company={company} resumeOnly={resumeOnly} /> : <App />}
    </React.Suspense>
  </React.StrictMode>,
);
