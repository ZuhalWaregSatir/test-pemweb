import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SearchIcon } from "../components/Icons";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, fetchBerita } from "../lib/api";
import { formatTanggal } from "../lib/format";
import type { Berita, PaginatedResponse } from "../types/api";

const PAGE_SIZE = 6;

export function BeritaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const currentQuery = searchParams.get("q") || "";

  useDocumentMeta(
    currentQuery ? `Pencarian Berita: ${currentQuery}` : "Berita & Kegiatan",
    "Arsip berita, penghargaan, kegiatan sosial, dan pembaruan layanan RS PKU Muhammadiyah Surakarta."
  );

  const [inputQuery, setInputQuery] = useState(currentQuery);
  const [data, setData] = useState<PaginatedResponse<Berita> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInputQuery(currentQuery);
  }, [currentQuery]);

  const loadBerita = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchBerita(currentPage, currentQuery);
      setData(response);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal mengambil daftar berita."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, currentQuery]);

  useEffect(() => {
    loadBerita();
  }, [loadBerita]);

  const updateParams = (nextPage: number, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextPage > 1) params.set("page", String(nextPage));
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    setSearchParams(params);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateParams(1, inputQuery);
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1;

  return (
    <>
      <header className="page-banner">
        <div className="container">
          <span className="kicker">Publikasi Resmi</span>
          <h1 className="page-banner-title">Berita & Kegiatan</h1>
          <p className="page-banner-desc">
            Liputan milad, pencapaian layanan, kegiatan edukasi masyarakat, serta pembaruan
            fasilitas RS PKU Muhammadiyah Surakarta.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <form className="search-bar" onSubmit={handleSearchSubmit} role="search">
            <div className="search-input-wrap">
              <SearchIcon className="search-icon-pos" />
              <label htmlFor="cari-berita" className="skip-link">
                Cari berita berdasarkan judul atau isi
              </label>
              <input
                id="cari-berita"
                type="search"
                className="input input-with-icon"
                placeholder="Cari berita (mis. Milad, Perhumasri, BPJS, Priority)..."
                value={inputQuery}
                onChange={(event) => setInputQuery(event.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Cari Berita
            </button>
            {currentQuery && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => updateParams(1, "")}
              >
                Atur Ulang
              </button>
            )}
          </form>

          {loading ? (
            <LoadingState label="Memuat daftar berita..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadBerita} />
          ) : !data || data.results.length === 0 ? (
            <EmptyState
              title="Berita Tidak Ditemukan"
              description={
                currentQuery
                  ? `Tidak ada berita terbit yang cocok dengan kata kunci "${currentQuery}".`
                  : "Belum ada berita yang diterbitkan saat ini."
              }
              actionLabel={currentQuery ? "Tampilkan Semua Berita" : undefined}
              onAction={currentQuery ? () => updateParams(1, "") : undefined}
            />
          ) : (
            <>
              <p className="field-hint" style={{ marginBottom: "20px" }}>
                Menampilkan {data.results.length} dari {data.count} berita terbit
                {currentQuery ? ` untuk kata kunci "${currentQuery}"` : ""} (halaman {currentPage}{" "}
                dari {totalPages}).
              </p>

              <div className="berita-grid">
                {data.results.map((item) => (
                  <article key={item.id} className="berita-card">
                    {item.gambar_sampul && (
                      <img
                        src={item.gambar_sampul}
                        alt={item.judul}
                        className="berita-card-img"
                      />
                    )}
                    <div className="berita-card-body">
                      <p className="berita-date">{formatTanggal(item.tanggal_terbit)}</p>
                      <h2 className="card-title">
                        <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                      </h2>
                      <p className="card-excerpt">{item.ringkasan}</p>
                      <div style={{ marginTop: "auto", paddingTop: "8px" }}>
                        <Link to={`/berita/${item.slug}`} className="text-action-link">
                          Baca selengkapnya
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="pagination" aria-label="Navigasi halaman berita">
                  <button
                    type="button"
                    className="page-btn"
                    disabled={currentPage <= 1}
                    onClick={() => updateParams(currentPage - 1, currentQuery)}
                  >
                    Sebelumnya
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`page-btn${pageNum === currentPage ? " is-active" : ""}`}
                      aria-current={pageNum === currentPage ? "page" : undefined}
                      onClick={() => updateParams(pageNum, currentQuery)}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="page-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => updateParams(currentPage + 1, currentQuery)}
                  >
                    Berikutnya
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
