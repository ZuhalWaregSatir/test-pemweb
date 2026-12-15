import { BrowserRouter, Route, Routes } from "react-router-dom";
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

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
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
