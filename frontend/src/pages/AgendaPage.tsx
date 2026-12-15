import { useCallback, useEffect, useState } from "react";
import { CalendarIcon, MapPinIcon } from "../components/Icons";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, fetchAgenda } from "../lib/api";
import { formatAgendaParts } from "../lib/format";
import type { Agenda } from "../types/api";

export function AgendaPage() {
  useDocumentMeta(
    "Agenda Kegiatan",
    "Daftar agenda mendatang dan kegiatan yang sudah terlaksana di RS PKU Muhammadiyah Surakarta."
  );

  const [akanDatang, setAkanDatang] = useState<Agenda[]>([]);
  const [selesai, setSelesai] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [upcoming, past] = await Promise.all([
        fetchAgenda("akan-datang"),
        fetchAgenda("selesai"),
      ]);
      setAkanDatang(upcoming);
      setSelesai(past);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal memuat daftar agenda kegiatan."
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
          <span className="kicker">Jadwal & Riwayat</span>
          <h1 className="page-banner-title">Agenda Kegiatan</h1>
          <p className="page-banner-desc">
            Pengumuman jadwal layanan, agenda mendatang, serta arsip kegiatan yang telah
            terlaksana di RS PKU Muhammadiyah Surakarta.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loading ? (
            <LoadingState label="Memuat jadwal agenda..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : (
            <div className="agenda-columns">
              <section aria-labelledby="heading-akan-datang">
                <div className="section-header" style={{ marginBottom: "20px" }}>
                  <div>
                    <span className="kicker">Terdekat</span>
                    <h2 id="heading-akan-datang" className="section-title">
                      Agenda Akan Datang
                    </h2>
                  </div>
                </div>

                {akanDatang.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Agenda Mendatang"
                    description="Saat ini belum ada jadwal kegiatan atau pengumuman layanan mendatang."
                  />
                ) : (
                  <div className="agenda-card-list">
                    {akanDatang.map((item) => {
                      const parts = formatAgendaParts(item.waktu_mulai);
                      return (
                        <article key={item.id} className="agenda-card">
                          <div className="agenda-date-chip">
                            <span className="agenda-chip-day">{parts.hari}</span>
                            <span className="agenda-chip-month">{parts.bulanTahun}</span>
                          </div>
                          <div>
                            <h3 className="card-title">{item.nama_kegiatan}</h3>
                            <div className="agenda-meta-inline">
                              <span>
                                <CalendarIcon size={15} />
                                {parts.jam}
                              </span>
                              <span>
                                <MapPinIcon size={15} />
                                {item.tempat}
                              </span>
                            </div>
                            <p className="card-excerpt">{item.keterangan}</p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section aria-labelledby="heading-selesai">
                <div className="section-header" style={{ marginBottom: "20px" }}>
                  <div>
                    <span className="kicker">Arsip Kegiatan</span>
                    <h2 id="heading-selesai" className="section-title">
                      Sudah Terlaksana
                    </h2>
                  </div>
                </div>

                {selesai.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Arsip Agenda"
                    description="Daftar kegiatan yang sudah terlaksana belum tersedia."
                  />
                ) : (
                  <div className="agenda-card-list">
                    {selesai.map((item) => {
                      const parts = formatAgendaParts(item.waktu_mulai);
                      return (
                        <article key={item.id} className="agenda-card agenda-card-past">
                          <div className="agenda-date-chip">
                            <span className="agenda-chip-day">{parts.hari}</span>
                            <span className="agenda-chip-month">{parts.bulanTahun}</span>
                          </div>
                          <div>
                            <h3 className="card-title">{item.nama_kegiatan}</h3>
                            <div className="agenda-meta-inline">
                              <span>
                                <CalendarIcon size={15} />
                                {parts.jam}
                              </span>
                              <span>
                                <MapPinIcon size={15} />
                                {item.tempat}
                              </span>
                            </div>
                            <p className="card-excerpt">{item.keterangan}</p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
