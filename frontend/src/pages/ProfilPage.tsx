import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, fetchPengurus, fetchProfil } from "../lib/api";
import { getInitials } from "../lib/format";
import type { Pengurus, Profil } from "../types/api";

export function ProfilPage() {
  useDocumentMeta(
    "Profil & Jajaran Direksi",
    "Profil, sejarah sejak 1928, visi, misi, dan susunan jajaran direksi RS PKU Muhammadiyah Surakarta periode 2025-2029."
  );

  const [profil, setProfil] = useState<Profil | null>(null);
  const [pengurus, setPengurus] = useState<Pengurus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profilData, pengurusData] = await Promise.all([
        fetchProfil(),
        fetchPengurus(),
      ]);
      setProfil(profilData);
      setPengurus(pengurusData);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal mengambil data profil dan jajaran direksi."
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
          <span className="kicker">Identitas Institusi</span>
          <h1 className="page-banner-title">Profil RS PKU Muhammadiyah Surakarta</h1>
          <p className="page-banner-desc">
            Sejarah pengabdian sejak 1928, visi dan misi pelayanan Islami, serta jajaran direksi
            masa bakti 2025-2029 di bawah Pimpinan Daerah Muhammadiyah Kota Surakarta.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loading ? (
            <LoadingState label="Memuat informasi profil dan direksi..." />
          ) : error || !profil ? (
            <ErrorState
              message={error || "Data profil belum tersedia."}
              onRetry={loadData}
            />
          ) : (
            <div className="profil-grid">
              <div className="prose-block">
                <h2>Tentang Rumah Sakit</h2>
                <p>{profil.tentang}</p>

                <h2>Sejarah Singkat</h2>
                <p>{profil.sejarah}</p>
              </div>

              <aside className="visi-misi-card" aria-label="Visi dan Misi">
                <h2>Visi</h2>
                <p className="visi-quote">{profil.visi}</p>

                <h2>Misi</h2>
                <ol className="misi-list">
                  {profil.misi_list.map((poin, idx) => (
                    <li key={idx}>{poin}</li>
                  ))}
                </ol>
              </aside>
            </div>
          )}
        </div>
      </section>

      {!loading && !error && profil && (
        <section className="section section-muted">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="kicker">Tata Kelola Manajemen</span>
                <h2 className="section-title">Jajaran Direksi & Pimpinan</h2>
                <p className="section-lead">
                  Susunan direksi yang dilantik oleh Pimpinan Daerah Muhammadiyah Kota Surakarta.
                </p>
              </div>
            </div>

            {pengurus.length === 0 ? (
              <EmptyState
                title="Data Direksi Belum Tersedia"
                description="Susunan pengurus atau direksi belum diisi pada sistem."
              />
            ) : (
              <div className="pengurus-grid">
                {pengurus.map((orang) => (
                  <article key={orang.id} className="pengurus-card">
                    <div className="pengurus-avatar" aria-hidden={!orang.foto}>
                      {orang.foto ? (
                        <img src={orang.foto} alt={orang.nama} />
                      ) : (
                        <span>{getInitials(orang.nama)}</span>
                      )}
                    </div>
                    <div>
                      <h3 className="pengurus-name">{orang.nama}</h3>
                      <p className="pengurus-role">{orang.jabatan}</p>
                      <p className="pengurus-period">Periode {orang.periode}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
