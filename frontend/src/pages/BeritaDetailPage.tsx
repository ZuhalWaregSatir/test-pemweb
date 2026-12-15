import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, fetchBerita, fetchBeritaDetail } from "../lib/api";
import { formatTanggal } from "../lib/format";
import type { Berita } from "../types/api";
import { NotFoundPage } from "./NotFoundPage";

export function BeritaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [berita, setBerita] = useState<Berita | null>(null);
  const [lainnya, setLainnya] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta(
    berita ? berita.judul : "Detail Berita",
    berita ? berita.ringkasan : "Detail berita RS PKU Muhammadiyah Surakarta."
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
      const [detail, listRes] = await Promise.all([
        fetchBeritaDetail(slug),
        fetchBerita(1, ""),
      ]);
      setBerita(detail);
      setLainnya(listRes.results.filter((item) => item.slug !== detail.slug).slice(0, 4));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof ApiError ? err.message : "Gagal memuat detail berita.");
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
            <Link to="/berita">Berita</Link>
            <span aria-hidden="true">/</span>
            <span>Artikel</span>
          </nav>
          {berita && <p className="berita-date">{formatTanggal(berita.tanggal_terbit)}</p>}
          <h1 className="page-banner-title">{berita?.judul || "Memuat berita..."}</h1>
          {berita && <p className="page-banner-desc">{berita.ringkasan}</p>}
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loading ? (
            <LoadingState label="Memuat isi berita..." />
          ) : error || !berita ? (
            <ErrorState message={error || "Berita tidak dapat ditampilkan."} onRetry={loadData} />
          ) : (
            <div className="detail-layout">
              <article className="detail-article">
                {berita.gambar_sampul && (
                  <img
                    src={berita.gambar_sampul}
                    alt={berita.judul}
                    className="detail-cover"
                  />
                )}
                <div className="detail-body">
                  {berita.isi.split(/\n+/).map((paragraf, idx) => (
                    <p key={idx}>{paragraf}</p>
                  ))}
                  <div style={{ marginTop: "28px" }}>
                    <Link to="/berita" className="btn btn-outline">
                      Kembali ke Daftar Berita
                    </Link>
                  </div>
                </div>
              </article>

              <aside className="detail-sidebar" aria-label="Berita lainnya">
                <h2 className="sidebar-title">Berita Lainnya</h2>
                <ul className="related-list">
                  {lainnya.map((item) => (
                    <li key={item.id}>
                      <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                      <span className="berita-date" style={{ display: "block", marginBottom: 0 }}>
                        {formatTanggal(item.tanggal_terbit)}
                      </span>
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
