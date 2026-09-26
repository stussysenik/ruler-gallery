import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'virtual:uno.css';
import './reset.css';
import { App } from './app';

const host = document.getElementById('root');
if (host === null) throw new Error('#root is missing from the document');

createRoot(host).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
