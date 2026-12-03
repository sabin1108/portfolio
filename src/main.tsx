import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

const AxPortfolio = React.lazy(() => import('./app/AxPortfolio'));
const InBodyPortfolio = React.lazy(() => import('./app/InBodyPortfolio'));
const path = window.location.search ? '' : window.location.pathname;
const Route = path === '/ax' ? AxPortfolio : path === '/InBody' ? InBodyPortfolio : App;

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <React.Suspense fallback={null}><Route /></React.Suspense>
  </React.StrictMode>,
);
