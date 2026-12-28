import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import PqcChainPage from './PqcChainPage.jsx';
import './styles.css';
import './chain.css';

const route = window.location.pathname.replace(/\/+$/, '') || '/';
const Page = route === '/pqc-chain' ? PqcChainPage : App;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>,
);
