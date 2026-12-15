import { type FormEvent, useCallback, useEffect, useState } from "react";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "../components/Icons";
import { ErrorState, LoadingState } from "../components/StateViews";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, fetchProfil, submitPesan } from "../lib/api";
import type { FieldErrors, Profil } from "../types/api";

export function KontakPage() {
  useDocumentMeta(
    "Kontak & Pesan",
    "Alamat lengkap, nomor telepon IGD 24 jam, email resmi, jam layanan, dan formulir pesan untuk RS PKU Muhammadiyah Surakarta."
  );

  const [profil, setProfil] = useState<Profil | null>(null);
  const [loadingProfil, setLoadingProfil] = useState(true);
  const [profilError, setProfilError] = useState<string | null>(null);

  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadProfil = useCallback(async () => {
    setLoadingProfil(true);
    setProfilError(null);
    try {
      const data = await fetchProfil();
      setProfil(data);
    } catch (err) {
      setProfilError(
        err instanceof ApiError ? err.message : "Gagal memuat informasi kontak."
      );
    } finally {
      setLoadingProfil(false);
    }
  }, []);

  useEffect(() => {
    loadProfil();
  }, [loadProfil]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    setSuccessMsg(null);

    try {
      await submitPesan({ nama, email, subjek, pesan });
      setNama("");
      setEmail("");
      setSubjek("");
      setPesan("");
      setSuccessMsg(
        "Pesan Anda berhasil terkirim dan tersimpan di sistem. Pengurus akan meninjau pesan Anda melalui dashboard."
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError("Gagal mengirim pesan. Silakan coba beberapa saat lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <header className="page-banner">
        <div className="container">
          <span className="kicker">Informasi & Layanan Masyarakat</span>
          <h1 className="page-banner-title">Kontak RS PKU Muhammadiyah Surakarta</h1>
          <p className="page-banner-desc">
            Hubungi saluran resmi rumah sakit atau kirim pertanyaan dan masukan melalui formulir di
            bawah ini.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loadingProfil ? (
            <LoadingState label="Memuat informasi kontak resmi..." />
          ) : profilError || !profil ? (
            <ErrorState
              message={profilError || "Informasi kontak belum tersedia."}
              onRetry={loadProfil}
            />
          ) : (
            <div className="kontak-grid">
              <aside className="info-panel" aria-label="Informasi kontak resmi">
                <h2 style={{ fontSize: "1.4rem", marginBottom: "20px" }}>
                  Alamat & Jam Operasional
                </h2>
                <ul className="info-list">
                  <li className="info-item">
                    <MapPinIcon className="info-item-icon" size={20} />
                    <div>
                      <p className="info-item-label">Alamat Resmi</p>
                      <p className="info-item-value">{profil.alamat}</p>
                    </div>
                  </li>
                  <li className="info-item">
                    <PhoneIcon className="info-item-icon" size={20} />
                    <div>
                      <p className="info-item-label">Telepon / IGD 24 Jam</p>
                      <p className="info-item-value">
                        <a href={`tel:${profil.telepon.replace(/[^0-9+]/g, "")}`}>
                          {profil.telepon}
                        </a>
                      </p>
                    </div>
                  </li>
                  <li className="info-item">
                    <MailIcon className="info-item-icon" size={20} />
                    <div>
                      <p className="info-item-label">Email Resmi</p>
                      <p className="info-item-value">
                        <a href={`mailto:${profil.email}`}>{profil.email}</a>
                      </p>
                    </div>
                  </li>
                  {profil.jam_layanan && (
                    <li className="info-item">
                      <ClockIcon className="info-item-icon" size={20} />
                      <div>
                        <p className="info-item-label">Jam Layanan</p>
                        <p className="info-item-value">{profil.jam_layanan}</p>
                      </div>
                    </li>
                  )}
                </ul>
              </aside>

              <div className="form-panel">
                <h2 style={{ fontSize: "1.4rem", marginBottom: "8px" }}>Kirim Pesan</h2>
                <p className="field-hint" style={{ marginBottom: "22px" }}>
                  Gunakan formulir ini untuk pertanyaan layanan atau masukan. Demi keamanan privasi,
                  mohon tidak mencantumkan data rekam medis pasien.
                </p>

                {successMsg && (
                  <div className="alert alert-success" role="status" style={{ marginBottom: "18px" }}>
                    {successMsg}
                  </div>
                )}

                {formError && (
                  <div className="alert alert-error" role="alert" style={{ marginBottom: "18px" }}>
                    {formError}
                  </div>
                )}

                <form className="form-stack" onSubmit={handleSubmit} noValidate>
                  <div className="field-group">
                    <label htmlFor="kontak-nama" className="field-label">
                      Nama Lengkap
                    </label>
                    <input
                      id="kontak-nama"
                      name="nama"
                      type="text"
                      className="input"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Masukkan nama Anda"
                      aria-invalid={Boolean(fieldErrors.nama)}
                    />
                    {fieldErrors.nama && (
                      <p className="field-error" role="alert">
                        {fieldErrors.nama.join(" ")}
                      </p>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor="kontak-email" className="field-label">
                      Alamat Email
                    </label>
                    <input
                      id="kontak-email"
                      name="email"
                      type="email"
                      className="input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@contoh.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                    />
                    {fieldErrors.email && (
                      <p className="field-error" role="alert">
                        {fieldErrors.email.join(" ")}
                      </p>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor="kontak-subjek" className="field-label">
                      Subjek Pesan
                    </label>
                    <input
                      id="kontak-subjek"
                      name="subjek"
                      type="text"
                      className="input"
                      value={subjek}
                      onChange={(e) => setSubjek(e.target.value)}
                      placeholder="Contoh: Informasi Paket Medical Check Up"
                      aria-invalid={Boolean(fieldErrors.subjek)}
                    />
                    {fieldErrors.subjek && (
                      <p className="field-error" role="alert">
                        {fieldErrors.subjek.join(" ")}
                      </p>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor="kontak-pesan" className="field-label">
                      Isi Pesan
                    </label>
                    <textarea
                      id="kontak-pesan"
                      name="pesan"
                      className="textarea"
                      rows={5}
                      value={pesan}
                      onChange={(e) => setPesan(e.target.value)}
                      placeholder="Tuliskan pesan Anda minimal 20 karakter..."
                      aria-invalid={Boolean(fieldErrors.pesan)}
                    />
                    <p className="field-hint">Minimal 20 karakter agar pesan dapat diproses.</p>
                    {fieldErrors.pesan && (
                      <p className="field-error" role="alert">
                        {fieldErrors.pesan.join(" ")}
                      </p>
                    )}
                  </div>

                  <div>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? "Mengirim Pesan..." : "Kirim Pesan"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
