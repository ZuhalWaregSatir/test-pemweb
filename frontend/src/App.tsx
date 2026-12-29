import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { AuthProvider } from "./context/AuthContext";
import { AgendaPage } from "./pages/AgendaPage";
import { BeritaDetailPage } from "./pages/BeritaDetailPage";
import { BeritaPage } from "./pages/BeritaPage";
import { HomePage } from "./pages/HomePage";
import { KelolaPage } from "./pages/KelolaPage";
import { KontakPage } from "./pages/KontakPage";
import { LayananDetailPage } from "./pages/LayananDetailPage";
import { LayananPage } from "./pages/LayananPage";
import { MasukPage } from "./pages/MasukPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilPage } from "./pages/ProfilPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="profil" element={<ProfilPage />} />
            <Route path="layanan" element={<LayananPage />} />
            <Route path="layanan/:slug" element={<LayananDetailPage />} />
            <Route path="berita" element={<BeritaPage />} />
            <Route path="berita/:slug" element={<BeritaDetailPage />} />
            <Route path="agenda" element={<AgendaPage />} />
            <Route path="kontak" element={<KontakPage />} />
            <Route path="masuk" element={<MasukPage />} />
            <Route path="kelola" element={<KelolaPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
