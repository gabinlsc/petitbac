import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { setupPwa } from './lib/pwa';
import { createGameClient } from './net/client';
import { ClientProvider } from './net/context';
import '@fontsource/playwrite-fr-moderne/400.css';
import './styles/global.css';

setupPwa(import.meta.env.PROD);
const client = createGameClient();

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');

createRoot(root).render(
  <StrictMode>
    <ClientProvider client={client}>
      <App />
    </ClientProvider>
  </StrictMode>,
);
