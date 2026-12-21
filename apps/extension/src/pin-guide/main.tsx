import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@dama/shared/styles/tokens.css';
import '@dama/shared/styles/base.css';
import { damaApi } from '@dama/shared';
import { PinGuideView } from './PinGuideView';

function PinGuidePage() {
  const handleGoShorts = async () => {
    await damaApi.markPinGuideSeen();
    window.location.href = 'https://www.youtube.com/shorts';
  };

  const handleLater = async () => {
    await damaApi.markPinGuideSeen();
    window.close();
  };

  return <PinGuideView onGoShorts={handleGoShorts} onLater={handleLater} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PinGuidePage />
  </StrictMode>,
);
