import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider } from './context/StoreContext';
import { BerandaPage } from './pages/BerandaPage';
import { KasirPage } from './pages/KasirPage';
import { KeuanganPage } from './pages/KeuanganPage';
import { PengeluaranPage } from './pages/PengeluaranPage';
import { StokAwalPage } from './pages/StokAwalPage';

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ToastContainer />
        <Routes>
          <Route path="/" element={<BerandaPage />} />
          <Route path="/stok" element={<StokAwalPage />} />
          <Route path="/kasir" element={<KasirPage />} />
          <Route path="/keuangan" element={<KeuanganPage />} />
          <Route path="/pengeluaran" element={<PengeluaranPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
};

export default App;
