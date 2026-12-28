import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import PqcChainPage from './PqcChainPage.jsx';
import './styles.css';
import './chain.css';

const route = window.location.pathname.replace(/\/+$/, '') || '/';
const isChainRoute = route === '/pqc-chain';
const Page = isChainRoute ? PqcChainPage : App;
const favicon = document.querySelector('link[rel="icon"]');
if (favicon) favicon.href = isChainRoute ? '/brand/pqc-chain-icon.svg' : '/brand/pqc-workbench-icon.svg';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>,
);
