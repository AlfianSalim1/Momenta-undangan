import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CatalogPage } from './pages/CatalogPage';
import { InvitationPage } from './pages/InvitationPage';
import { AdminPage } from './pages/AdminPage';
import { OrderPage } from './pages/OrderPage';
import { ClientGuestPortalPage } from './pages/ClientGuestPortalPage';
import { ClientRsvpPortalPage } from './pages/ClientRsvpPortalPage';
import { IS_STATIC_MODE } from './utils/assets';

export const App: React.FC = () => {
  const Router = IS_STATIC_MODE ? HashRouter : BrowserRouter;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/katalog" element={<CatalogPage />} />
        <Route path="/pesan" element={<OrderPage />} />
        <Route path="/pesan/:themeId" element={<OrderPage />} />
        <Route path="/u/:slug" element={<InvitationPage />} />
        {/* Exact einve-style client portal URLs (?id=<slug>&akses=<token>) */}
        <Route path="/kirim-undangan" element={<ClientGuestPortalPage />} />
        <Route path="/kirim-undangan/" element={<ClientGuestPortalPage />} />
        <Route path="/rsvp" element={<ClientRsvpPortalPage />} />
        <Route path="/rsvp/" element={<ClientRsvpPortalPage />} />
        {/* Legacy aliases kept working */}
        <Route path="/klien/:slug/tamu" element={<ClientGuestPortalPage />} />
        <Route path="/klien/:slug/rsvp" element={<ClientRsvpPortalPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
