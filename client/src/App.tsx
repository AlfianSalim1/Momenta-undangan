import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BookingPage } from './pages/BookingPage';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { InvitationPage } from './pages/InvitationPage';
import { AdminPage } from './pages/AdminPage';
import { OrderPage } from './pages/OrderPage';
import { ClientGuestPortalPage } from './pages/ClientGuestPortalPage';
import { ClientRsvpPortalPage } from './pages/ClientRsvpPortalPage';
import { ClientAddonPortalPage } from './pages/ClientAddonPortalPage';
import { MomentaSheetPage } from './pages/MomentaSheetPage';
import { IS_STATIC_MODE } from './utils/assets';

export const App: React.FC = () => {
  const Router = IS_STATIC_MODE ? HashRouter : BrowserRouter;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/booking-photobooth" element={<BookingPage />} />
        <Route path="/katalog" element={<CatalogPage />} />
        <Route path="/pesan" element={<OrderPage />} />
        <Route path="/pesan/:themeId" element={<OrderPage />} />
        <Route path="/u/:slug" element={<InvitationPage />} />
        {/* Exact einve-style client portal URLs (?id=<slug>&akses=<token>) */}
        <Route path="/kirim-undangan" element={<ClientGuestPortalPage />} />
        <Route path="/kirim-undangan/" element={<ClientGuestPortalPage />} />
        <Route path="/rsvp" element={<ClientRsvpPortalPage />} />
        <Route path="/rsvp/" element={<ClientRsvpPortalPage />} />
        {/* Integrated Momenta Parent Sheets (contohgalery & Fotoboothmomenta inside momenta.biz.id!) */}
        <Route path="/galeri-contoh" element={<MomentaSheetPage sheet="galeri-contoh" />} />
        <Route path="/galeri-contoh/" element={<MomentaSheetPage sheet="galeri-contoh" />} />
        <Route path="/galerycontoh" element={<MomentaSheetPage sheet="galeri-contoh" />} />
        <Route path="/contohgalery" element={<MomentaSheetPage sheet="galeri-contoh" />} />
        <Route path="/photobooth-contoh" element={<MomentaSheetPage sheet="fotobooth-momenta" />} />
        <Route path="/photobooth-contoh/" element={<MomentaSheetPage sheet="fotobooth-momenta" />} />
        <Route path="/fotoboothmomenta" element={<MomentaSheetPage sheet="fotobooth-momenta" />} />
        {/* Dedicated Standalone Couple Add-on Links (separate from main invitation!) */}
        <Route path="/photobooth" element={<ClientAddonPortalPage mode="photobooth" />} />
        <Route path="/photobooth/" element={<ClientAddonPortalPage mode="photobooth" />} />
        <Route path="/photobooth/:slug" element={<ClientAddonPortalPage mode="photobooth" />} />
        <Route path="/galeri-tamu" element={<ClientAddonPortalPage mode="galeri" />} />
        <Route path="/galeri-tamu/" element={<ClientAddonPortalPage mode="galeri" />} />
        <Route path="/galeri-tamu/:slug" element={<ClientAddonPortalPage mode="galeri" />} />
        <Route path="/video-lovestory" element={<ClientAddonPortalPage mode="video" />} />
        <Route path="/video-lovestory/" element={<ClientAddonPortalPage mode="video" />} />
        <Route path="/video-lovestory/:slug" element={<ClientAddonPortalPage mode="video" />} />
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
