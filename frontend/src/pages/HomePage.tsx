import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarIcon, MapPinIcon, PhoneIcon } from "../components/Icons";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  ApiError,
  fetchAgenda,
  fetchBerita,
  fetchLayanan,
  fetchProfil,
} from "../lib/api";
import { formatAgendaParts, formatTanggal } from "../lib/format";
import type { Agenda, Berita, Layanan, Profil } from "../types/api";

export function HomePage() {
  useDocumentMeta(
    "Beranda",
    "Beranda website profil RS PKU Muhammadiyah Surakarta: layanan medis unggulan, berita terbaru, agenda kegiatan, dan informasi kontak resmi."
  );

  const [profil, setProfil] = useState<Profil | null>(null);
  const [layanan, setLayanan] = useState<Layanan[]>([]);
  const [berita, setBerita] = useState<Berita[]>([]);
  const [agenda, setAgenda] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profilData, layananData, beritaData, agendaData] = await Promise.all([
        fetchProfil(),
        fetchLayanan(),
        fetchBerita(1, ""),
        fetchAgenda("akan-datang"),
      ]);
      setProfil(profilData);
      setLayanan(layananData.slice(0, 3));
      setBerita(beritaData.results.slice(0, 3));
      setAgenda(agendaData.slice(0, 3));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Terjadi kesalahan saat mengambil data beranda."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <LoadingState label="Memuat profil dan layanan RS PKU Muhammadiyah Surakarta..." />
        </div>
      </section>
    );
  }

  if (error || !profil) {
    return (
      <section className="section">
        <div className="container">
          <ErrorState
            message={error || "Data profil organisasi belum tersedia di server."}
            onRetry={loadData}
          />
        </div>
      </section>
    );
  }

  const [leadLayanan, ...otherLayanan] = layanan;
  const [leadBerita, ...otherBerita] = berita;

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="hero-eyebrow">
              {profil.jenis} · {profil.organisasi_induk}
            </p>
            <h1 className="hero-title">{profil.nama}</h1>
            <p className="hero-tagline">{profil.tagline}</p>

            <div className="hero-actions">
              <Link to="/layanan" className="btn btn-primary">
                Lihat Layanan Medis
              </Link>
              <Link to="/kontak" className="btn btn-outline">
                Hubungi IGD & Kontak
              </Link>
            </div>

            <div className="metrics-ledger" aria-label="Tiga angka penting rumah sakit">
              {profil.angka_penting.map((metric) => (
                <div key={metric.label} className="metric-item">
                  <span className="metric-value">{metric.nilai}</span>
                  <span className="metric-label">{metric.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-visual-card">
            {profil.gambar_utama && (
              <img
                src={profil.gambar_utama}
                alt={`Ilustrasi identitas layanan ${profil.nama}`}
                className="hero-image"
              />
            )}
            <div className="hero-emergency-bar">
              <span>Layanan Gawat Darurat 24 Jam</span>
              <a
                href={`tel:${profil.telepon.replace(/[^0-9+]/g, "")}`}
                className="hero-emergency-phone"
              >
                <PhoneIcon size={16} />
                <span>{profil.telepon}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="kicker">Pelayanan Kesehatan</span>
              <h2 className="section-title">Layanan Medis Utama</h2>
              <p className="section-lead">
                Didukung tenaga medis profesional dan fasilitas terpadu untuk melayani kebutuhan
                pasien umum, asuransi mitra, dan peserta BPJS Kesehatan.
              </p>
            </div>
            <Link to="/layanan" className="section-link">
              Lihat semua layanan
            </Link>
          </div>

          {layanan.length === 0 ? (
            <EmptyState
              title="Belum Ada Data Layanan"
              description="Daftar layanan medis belum tersedia saat ini."
            />
          ) : (
            <div className="layanan-asymmetric">
              {leadLayanan && (
                <article className="layanan-lead-card">
                  {leadLayanan.gambar && (
                    <img
                      src={leadLayanan.gambar}
                      alt={leadLayanan.nama}
                      className="layanan-lead-media"
                    />
                  )}
                  <div className="layanan-lead-body">
                    <span className="card-index">01 · Layanan Prioritas</span>
                    <h3 className="card-title">
                      <Link to={`/layanan/${leadLayanan.slug}`}>{leadLayanan.nama}</Link>
                    </h3>
                    <p className="card-excerpt">{leadLayanan.ringkasan}</p>
                    <Link to={`/layanan/${leadLayanan.slug}`} className="text-action-link">
                      Baca rincian layanan
                    </Link>
                  </div>
                </article>
              )}

              <div className="layanan-side-stack">
                {otherLayanan.map((item, idx) => (
                  <article key={item.id} className="layanan-compact-card">
                    <div>
                      <span className="card-index">0{idx + 2}</span>
                      <h3 className="card-title" style={{ marginTop: "6px" }}>
                        <Link to={`/layanan/${item.slug}`}>{item.nama}</Link>
                      </h3>
                      <p className="card-excerpt" style={{ marginTop: "8px" }}>
                        {item.ringkasan}
                      </p>
                    </div>
                    <Link to={`/layanan/${item.slug}`} className="text-action-link">
                      Lihat informasi lengkap
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="kicker">Kabar Rumah Sakit</span>
              <h2 className="section-title">Berita Terbaru</h2>
            </div>
            <Link to="/berita" className="section-link">
              Buka arsip berita
            </Link>
          </div>

          {berita.length === 0 ? (
            <EmptyState
              title="Belum Ada Berita Terbit"
              description="Berita terbaru akan segera ditampilkan di sini."
            />
          ) : (
            <div className="berita-editorial-grid">
              {leadBerita && (
                <article className="berita-lead">
                  {leadBerita.gambar_sampul && (
                    <img
                      src={leadBerita.gambar_sampul}
                      alt={leadBerita.judul}
                      className="berita-lead-img"
                    />
                  )}
                  <div className="berita-lead-body">
                    <p className="berita-date">{formatTanggal(leadBerita.tanggal_terbit)}</p>
                    <h3 className="card-title">
                      <Link to={`/berita/${leadBerita.slug}`}>{leadBerita.judul}</Link>
                    </h3>
                    <p className="card-excerpt" style={{ marginTop: "10px" }}>
                      {leadBerita.ringkasan}
                    </p>
                    <Link
                      to={`/berita/${leadBerita.slug}`}
                      className="text-action-link"
                      style={{ marginTop: "10px" }}
                    >
                      Baca berita selengkapnya
                    </Link>
                  </div>
                </article>
              )}

              <div className="berita-list-stack">
                {otherBerita.map((item) => (
                  <article key={item.id} className="berita-row-card">
                    <p className="berita-date">{formatTanggal(item.tanggal_terbit)}</p>
                    <h3 className="card-title">
                      <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                    </h3>
                    <p className="card-excerpt">{item.ringkasan}</p>
                    <Link to={`/berita/${item.slug}`} className="text-action-link">
                      Baca artikel
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="kicker">Jadwal & Pengumuman</span>
              <h2 className="section-title">Agenda Mendatang</h2>
            </div>
            <Link to="/agenda" className="section-link">
              Lihat seluruh agenda
            </Link>
          </div>

          {agenda.length === 0 ? (
            <p className="agenda-row-desc">
              Belum ada agenda mendatang yang tercatat. Lihat riwayat kegiatan di halaman Agenda.
            </p>
          ) : (
            <div className="agenda-ledger">
              {agenda.map((item) => {
                const parts = formatAgendaParts(item.waktu_mulai);
                return (
                  <article key={item.id} className="agenda-ledger-row">
                    <div className="agenda-date-box">
                      <span className="agenda-day">{parts.hari}</span>
                      <span className="agenda-month">{parts.bulanTahun}</span>
                    </div>
                    <div>
                      <h3 className="agenda-row-title">{item.nama_kegiatan}</h3>
                      <div className="agenda-row-meta">
                        <span>
                          <CalendarIcon size={15} />
                          {parts.jam}
                        </span>
                        <span>
                          <MapPinIcon size={15} />
                          {item.tempat}
                        </span>
                      </div>
                      <p className="agenda-row-desc">{item.keterangan}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
