import { Link } from "react-router-dom";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

export function NotFoundPage() {
  useDocumentMeta(
    "Halaman Tidak Ditemukan (404)",
    "Halaman yang Anda cari tidak tersedia pada website profil RS PKU Muhammadiyah Surakarta."
  );

  return (
    <section className="section">
      <div className="container">
        <div className="state-box" style={{ maxWidth: "600px", margin: "0 auto" }}>
          <span className="kicker">Kode Kesalahan 404</span>
          <h1 className="page-banner-title" style={{ marginBottom: "8px" }}>
            Halaman Tidak Ditemukan
          </h1>
          <p className="state-description">
            Maaf, alamat halaman atau artikel yang Anda tuju tidak ditemukan atau belum
            diterbitkan untuk publik.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "8px" }}>
            <Link to="/" className="btn btn-primary">
              Kembali ke Beranda
            </Link>
            <Link to="/berita" className="btn btn-outline">
              Lihat Daftar Berita
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
