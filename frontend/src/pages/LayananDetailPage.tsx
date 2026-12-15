import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, fetchLayanan, fetchLayananDetail } from "../lib/api";
import type { Layanan } from "../types/api";
import { NotFoundPage } from "./NotFoundPage";

export function LayananDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [layanan, setLayanan] = useState<Layanan | null>(null);
  const [lainnya, setLainnya] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta(
    layanan ? layanan.nama : "Detail Layanan",
    layanan ? layanan.ringkasan : "Detail layanan medis RS PKU Muhammadiyah Surakarta."
  );

  const loadData = useCallback(async () => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotFound(false);
    setError(null);
    try {
      const [detail, all] = await Promise.all([fetchLayananDetail(slug), fetchLayanan()]);
      setLayanan(detail);
      setLainnya(all.filter((item) => item.slug !== detail.slug).slice(0, 5));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof ApiError ? err.message : "Gagal memuat rincian layanan.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (notFound) {
    return <NotFoundPage />;
  }

  return (
    <>
      <header className="page-banner">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <Link to="/layanan">Layanan</Link>
            <span aria-hidden="true">/</span>
            <span>{layanan?.nama || "Detail"}</span>
          </nav>
          <h1 className="page-banner-title">{layanan?.nama || "Memuat layanan..."}</h1>
          {layanan && <p className="page-banner-desc">{layanan.ringkasan}</p>}
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loading ? (
            <LoadingState label="Memuat detail layanan medis..." />
          ) : error || !layanan ? (
            <ErrorState message={error || "Layanan tidak dapat dimuat."} onRetry={loadData} />
          ) : (
            <div className="detail-layout">
              <article className="detail-article">
                {layanan.gambar && (
                  <img
                    src={layanan.gambar}
                    alt={layanan.nama}
                    className="detail-cover"
                  />
                )}
                <div className="detail-body">
                  {layanan.deskripsi.split(/\n+/).map((paragraf, idx) => (
                    <p key={idx}>{paragraf}</p>
                  ))}
                  <div style={{ marginTop: "28px", display: "flex", flexWrap: "wrap", gap: "12px" }}>
                    <Link to="/kontak" className="btn btn-primary">
                      Tanyakan Informasi Layanan
                    </Link>
                    <Link to="/layanan" className="btn btn-outline">
                      Kembali ke Daftar Layanan
                    </Link>
                  </div>
                </div>
              </article>

              <aside className="detail-sidebar" aria-label="Layanan lainnya">
                <h2 className="sidebar-title">Layanan Medis Lainnya</h2>
                <ul className="related-list">
                  {lainnya.map((item) => (
                    <li key={item.id}>
                      <Link to={`/layanan/${item.slug}`}>{item.nama}</Link>
                      <p className="card-excerpt" style={{ fontSize: "0.86rem" }}>
                        {item.ringkasan}
                      </p>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
