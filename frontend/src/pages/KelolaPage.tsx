import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CloseIcon } from "../components/Icons";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { useAuth } from "../context/AuthContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  ApiError,
  createKelolaBerita,
  deleteKelolaBerita,
  fetchKelolaBerita,
  fetchKelolaPesan,
  updateKelolaBerita,
  updatePesanDibaca,
} from "../lib/api";
import { formatTanggalWaktu, toDatetimeLocalValue } from "../lib/format";
import type { Berita, FieldErrors, PesanMasuk } from "../types/api";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function KelolaPage() {
  useDocumentMeta(
    "Dashboard Pengurus",
    "Panel pengelolaan berita dan pesan masuk untuk staf RS PKU Muhammadiyah Surakarta."
  );

  const { user, isAuthenticated, isChecking, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"berita" | "pesan">("berita");
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [pesanList, setPesanList] = useState<PesanMasuk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Modal Tambah/Edit Berita
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBerita, setEditingBerita] = useState<Berita | null>(null);
  const [judul, setJudul] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [isi, setIsi] = useState("");
  const [statusBerita, setStatusBerita] = useState<"draf" | "terbit">("terbit");
  const [tanggalTerbit, setTanggalTerbit] = useState("");
  const [fileGambar, setFileGambar] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);

  // Konfirmasi Hapus inline
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [beritaData, pesanData] = await Promise.all([
        fetchKelolaBerita(),
        fetchKelolaPesan(),
      ]);
      setBeritaList(beritaData);
      setPesanList(pesanData);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        logout();
        navigate("/masuk", { replace: true });
        return;
      }
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal memuat data dashboard pengurus."
      );
    } finally {
      setLoading(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    if (!isChecking && isAuthenticated) {
      loadDashboard();
    }
  }, [isChecking, isAuthenticated, loadDashboard]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  if (isChecking) {
    return (
      <section className="section">
        <div className="container">
          <LoadingState label="Memverifikasi akses pengurus..." />
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/masuk" replace />;
  }

  const openCreateModal = () => {
    setEditingBerita(null);
    setJudul("");
    setRingkasan("");
    setIsi("");
    setStatusBerita("terbit");
    setTanggalTerbit(toDatetimeLocalValue());
    setFileGambar(null);
    setFormErrors({});
    setFormBannerError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: Berita) => {
    setEditingBerita(item);
    setJudul(item.judul);
    setRingkasan(item.ringkasan);
    setIsi(item.isi);
    setStatusBerita(item.status);
    setTanggalTerbit(toDatetimeLocalValue(item.tanggal_terbit));
    setFileGambar(null);
    setFormErrors({});
    setFormBannerError(null);
    setModalOpen(true);
  };

  const handleSaveBerita = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrors({});
    setFormBannerError(null);

    if (fileGambar && fileGambar.size > MAX_UPLOAD_BYTES) {
      setFormErrors({ gambar_sampul: ["Ukuran gambar maksimal 4 MB."] });
      return;
    }

    const formData = new FormData();
    formData.append("judul", judul);
    formData.append("ringkasan", ringkasan);
    formData.append("isi", isi);
    formData.append("status", statusBerita);
    if (tanggalTerbit) {
      formData.append("tanggal_terbit", new Date(tanggalTerbit).toISOString());
    }
    if (fileGambar) {
      formData.append("gambar_sampul", fileGambar);
    }

    setSaving(true);
    try {
      if (editingBerita) {
        await updateKelolaBerita(editingBerita.id, formData);
        setNotice(`Berita "${judul}" berhasil diperbarui.`);
      } else {
        await createKelolaBerita(formData);
        setNotice(`Berita "${judul}" berhasil ditambahkan.`);
      }
      setModalOpen(false);
      await loadDashboard();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401 || err.status === 403) {
          logout();
          navigate("/masuk", { replace: true });
          return;
        }
        if (Object.keys(err.fieldErrors).length > 0) {
          setFormErrors(err.fieldErrors);
        } else {
          setFormBannerError(err.message);
        }
      } else {
        setFormBannerError("Gagal menyimpan berita. Silakan coba lagi.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBerita = async (id: number) => {
    setBusyId(id);
    setNotice(null);
    try {
      await deleteKelolaBerita(id);
      setConfirmDeleteId(null);
      setNotice("Berita berhasil dihapus.");
      setBeritaList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        logout();
        navigate("/masuk", { replace: true });
        return;
      }
      setError(err instanceof ApiError ? err.message : "Gagal menghapus berita.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleDibaca = async (pesan: PesanMasuk) => {
    setBusyId(pesan.id);
    try {
      const updated = await updatePesanDibaca(pesan.id, !pesan.sudah_dibaca);
      setPesanList((prev) => prev.map((item) => (item.id === pesan.id ? updated : item)));
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        logout();
        navigate("/masuk", { replace: true });
        return;
      }
      setError(err instanceof ApiError ? err.message : "Gagal memperbarui status pesan.");
    } finally {
      setBusyId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/masuk", { replace: true });
  };

  const unreadCount = pesanList.filter((item) => !item.sudah_dibaca).length;

  return (
    <>
      <header className="page-banner">
        <div className="container dashboard-header" style={{ marginBottom: 0 }}>
          <div>
            <span className="kicker">Dashboard Pengurus Staf</span>
            <h1 className="page-banner-title" style={{ marginBottom: "4px" }}>
              Kelola Konten Website
            </h1>
            <p className="page-banner-desc">
              Masuk sebagai <strong>{user?.username}</strong>. Anda dapat mengelola berita
              (termasuk draf dan gambar sampul) serta meninjau pesan masuk masyarakat.
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {notice && (
            <div className="alert alert-success" role="status" style={{ marginBottom: "20px" }}>
              {notice}
            </div>
          )}

          <div className="tab-bar" role="tablist" aria-label="Menu pengelolaan">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "berita"}
              className={`tab-btn${activeTab === "berita" ? " is-active" : ""}`}
              onClick={() => setActiveTab("berita")}
            >
              Kelola Berita ({beritaList.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pesan"}
              className={`tab-btn${activeTab === "pesan" ? " is-active" : ""}`}
              onClick={() => setActiveTab("pesan")}
            >
              Pesan Masuk ({unreadCount} belum dibaca)
            </button>
          </div>

          {loading ? (
            <LoadingState label="Memuat data pengelolaan..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadDashboard} />
          ) : activeTab === "berita" ? (
            <div>
              <div className="dashboard-header">
                <h2 style={{ margin: 0, fontSize: "1.45rem" }}>Daftar Berita (Terbit & Draf)</h2>
                <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                  Tambah Berita Baru
                </button>
              </div>

              {beritaList.length === 0 ? (
                <EmptyState
                  title="Belum Ada Berita"
                  description="Tambahkan berita pertama untuk ditampilkan di halaman publik."
                  actionLabel="Tambah Berita Baru"
                  onAction={openCreateModal}
                />
              ) : (
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Judul Berita</th>
                        <th>Status</th>
                        <th>Tanggal Terbit</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {beritaList.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.judul}</strong>
                            <p className="field-hint" style={{ marginTop: "4px" }}>
                              Slug: <code>{item.slug}</code>
                            </p>
                          </td>
                          <td>
                            <span
                              className={`status-tag ${
                                item.status === "terbit" ? "status-terbit" : "status-draf"
                              }`}
                            >
                              {item.status === "terbit" ? "Terbit" : "Draf"}
                            </span>
                          </td>
                          <td>{formatTanggalWaktu(item.tanggal_terbit)}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => openEditModal(item)}
                              >
                                Ubah
                              </button>
                              {confirmDeleteId === item.id ? (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    disabled={busyId === item.id}
                                    onClick={() => handleDeleteBerita(item.id)}
                                  >
                                    {busyId === item.id ? "Menghapus..." : "Konfirmasi Hapus"}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setConfirmDeleteId(null)}
                                  >
                                    Batal
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                >
                                  Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="dashboard-header">
                <h2 style={{ margin: 0, fontSize: "1.45rem" }}>Pesan Masuk Masyarakat</h2>
              </div>

              {pesanList.length === 0 ? (
                <EmptyState
                  title="Belum Ada Pesan Masuk"
                  description="Pesan yang dikirim pengunjung melalui halaman Kontak akan muncul di sini."
                />
              ) : (
                <div className="pesan-list">
                  {pesanList.map((item) => (
                    <article
                      key={item.id}
                      className={`pesan-card${item.sudah_dibaca ? "" : " pesan-card-unread"}`}
                    >
                      <div className="pesan-card-top">
                        <div>
                          <span
                            className={`status-tag ${
                              item.sudah_dibaca ? "status-terbit" : "status-unread"
                            }`}
                          >
                            {item.sudah_dibaca ? "Sudah dibaca" : "Belum dibaca"}
                          </span>
                          <h3 className="card-title" style={{ marginTop: "8px" }}>
                            {item.subjek}
                          </h3>
                          <p className="field-hint">
                            Dari <strong>{item.nama}</strong> (
                            <a href={`mailto:${item.email}`}>{item.email}</a>) ·{" "}
                            {formatTanggalWaktu(item.waktu_kirim)}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={busyId === item.id}
                          onClick={() => handleToggleDibaca(item)}
                        >
                          {busyId === item.id
                            ? "Menyimpan..."
                            : item.sudah_dibaca
                              ? "Tandai Belum Dibaca"
                              : "Tandai Sudah Dibaca"}
                        </button>
                      </div>
                      <p style={{ margin: 0, color: "var(--text-primary)", whiteSpace: "pre-line" }}>
                        {item.pesan}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-berita-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <div className="modal-card">
            <div className="modal-head">
              <h2 id="modal-berita-title">
                {editingBerita ? "Ubah Berita" : "Tambah Berita Baru"}
              </h2>
              <button
                type="button"
                className="mobile-menu-btn"
                aria-label="Tutup dialog"
                onClick={() => setModalOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            {formBannerError && (
              <div className="alert alert-error" role="alert" style={{ marginBottom: "16px" }}>
                {formBannerError}
              </div>
            )}

            <form className="form-stack" onSubmit={handleSaveBerita} noValidate>
              <div className="field-group">
                <label htmlFor="berita-judul" className="field-label">
                  Judul Berita
                </label>
                <input
                  id="berita-judul"
                  type="text"
                  className="input"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Masukkan judul berita"
                />
                {formErrors.judul && (
                  <p className="field-error" role="alert">
                    {formErrors.judul.join(" ")}
                  </p>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="berita-ringkasan" className="field-label">
                  Ringkasan Singkat
                </label>
                <textarea
                  id="berita-ringkasan"
                  className="textarea"
                  rows={2}
                  style={{ minHeight: "76px" }}
                  value={ringkasan}
                  onChange={(e) => setRingkasan(e.target.value)}
                  placeholder="Ringkasan singkat isi berita"
                />
                {formErrors.ringkasan && (
                  <p className="field-error" role="alert">
                    {formErrors.ringkasan.join(" ")}
                  </p>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="berita-isi" className="field-label">
                  Isi Lengkap Berita
                </label>
                <textarea
                  id="berita-isi"
                  className="textarea"
                  rows={6}
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  placeholder="Tulis isi berita lengkap..."
                />
                {formErrors.isi && (
                  <p className="field-error" role="alert">
                    {formErrors.isi.join(" ")}
                  </p>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="berita-status" className="field-label">
                  Status Publikasi
                </label>
                <select
                  id="berita-status"
                  className="select"
                  value={statusBerita}
                  onChange={(e) => setStatusBerita(e.target.value as "draf" | "terbit")}
                >
                  <option value="terbit">Terbit (Tampil di Publik)</option>
                  <option value="draf">Draf (Hanya di Dashboard)</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="berita-tanggal" className="field-label">
                  Tanggal & Waktu Terbit
                </label>
                <input
                  id="berita-tanggal"
                  type="datetime-local"
                  className="input"
                  value={tanggalTerbit}
                  onChange={(e) => setTanggalTerbit(e.target.value)}
                />
                {formErrors.tanggal_terbit && (
                  <p className="field-error" role="alert">
                    {formErrors.tanggal_terbit.join(" ")}
                  </p>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="berita-gambar" className="field-label">
                  Gambar Sampul (Opsional, maks. 4 MB)
                </label>
                <input
                  id="berita-gambar"
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={(e) => setFileGambar(e.target.files?.[0] || null)}
                />
                {editingBerita?.gambar_sampul && !fileGambar && (
                  <p className="field-hint">
                    Saat ini sudah terpasang gambar sampul. Pilih berkas baru jika ingin mengganti.
                  </p>
                )}
                {formErrors.gambar_sampul && (
                  <p className="field-error" role="alert">
                    {formErrors.gambar_sampul.join(" ")}
                  </p>
                )}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", paddingTop: "6px" }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Menyimpan..." : editingBerita ? "Simpan Perubahan" : "Simpan Berita"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
