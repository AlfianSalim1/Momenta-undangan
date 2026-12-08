import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CatalogPage } from './pages/CatalogPage';
import { InvitationPage } from './pages/InvitationPage';
import { AdminPage } from './pages/AdminPage';
import { OrderPage } from './pages/OrderPage';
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
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
