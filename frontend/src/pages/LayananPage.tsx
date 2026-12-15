import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, fetchLayanan } from "../lib/api";
import type { Layanan } from "../types/api";

export function LayananPage() {
  useDocumentMeta(
    "Layanan Medis",
    "Daftar layanan medis dan fasilitas unggulan di RS PKU Muhammadiyah Surakarta: IGD 24 jam, poliklinik spesialis, hemodialisa, MCU, rawat inap, dan kemoterapi."
  );

  const [layanan, setLayanan] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLayanan();
      setLayanan(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal memuat daftar layanan medis."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <>
      <header className="page-banner">
        <div className="container">
          <span className="kicker">Fasilitas & Pelayanan</span>
          <h1 className="page-banner-title">Layanan Medis RS PKU Solo</h1>
          <p className="page-banner-desc">
            Informasi layanan kegawatdaruratan, rawat jalan spesialis, rawat inap, unit
            hemodialisa, hingga pemeriksaan kesehatan berkala.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loading ? (
            <LoadingState label="Memuat daftar layanan medis..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : layanan.length === 0 ? (
            <EmptyState
              title="Belum Ada Layanan"
              description="Daftar layanan medis belum tersedia di database."
            />
          ) : (
            <div className="layanan-grid">
              {layanan.map((item, idx) => (
                <article key={item.id} className="layanan-card">
                  {item.gambar && (
                    <img
                      src={item.gambar}
                      alt={item.nama}
                      className="layanan-card-img"
                    />
                  )}
                  <div className="layanan-card-body">
                    <span className="card-index">
                      Layanan {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h2 className="card-title">
                      <Link to={`/layanan/${item.slug}`}>{item.nama}</Link>
                    </h2>
                    <p className="card-excerpt">{item.ringkasan}</p>
                    <div style={{ marginTop: "auto", paddingTop: "8px" }}>
                      <Link to={`/layanan/${item.slug}`} className="text-action-link">
                        Lihat detail layanan
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
