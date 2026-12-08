import { initClientShield } from './utils/clientShield';

initClientShield();

import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './common';
import { GetNitroInstance, GetRoomEngine } from './api';
import { getPlacingItemId, isObjectMoverRequested } from './api/inventory/InventoryUtilities';
import './index.scss';

(window as any).__hb = {
    engine: GetRoomEngine,
    nitro: GetNitroInstance,
    mover: isObjectMoverRequested,
    placing: getPlacingItemId
};

createRoot(document.getElementById('root')).render(
    <ErrorBoundary fallbackTitle="Error crítico en el cliente Habbten">
        <App />
    </ErrorBoundary>
);
