import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Update document title
document.title = 'Tienes una invitación 🕷️';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
