import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

const AxPortfolio = React.lazy(() => import('./app/AxPortfolio'));
const isAxPortfolio = window.location.pathname === '/ax' && !window.location.search;

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isAxPortfolio ? <React.Suspense fallback={null}><AxPortfolio /></React.Suspense> : <App />}
  </React.StrictMode>,
);
