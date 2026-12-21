import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@dama/shared/styles/tokens.css';
import '@dama/shared/styles/base.css';
import { ExtensionPreview } from './ExtensionPreview';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ExtensionPreview />
  </StrictMode>,
);
