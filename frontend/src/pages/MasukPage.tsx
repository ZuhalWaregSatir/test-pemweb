import { type FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LoadingState } from "../components/StateViews";
import { useAuth } from "../context/AuthContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError } from "../lib/api";

export function MasukPage() {
  useDocumentMeta(
    "Masuk Pengurus",
    "Halaman autentikasi staf pengurus untuk mengelola berita dan pesan masuk website RS PKU Muhammadiyah Surakarta."
  );

  const { isAuthenticated, isChecking, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (isChecking) {
    return (
      <section className="section">
        <div className="container">
          <LoadingState label="Memeriksa sesi pengurus..." />
        </div>
      </section>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/kelola" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg("Username dan kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate("/kelola", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setErrorMsg("Username atau kata sandi tidak sesuai. Periksa kembali kredensial Anda.");
        } else {
          setErrorMsg(err.message);
        }
      } else if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg("Terjadi kesalahan saat masuk ke dashboard.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <header className="page-banner">
        <div className="container">
          <span className="kicker">Portal Pengurus</span>
          <h1 className="page-banner-title">Masuk Dashboard Pengurus</h1>
          <p className="page-banner-desc">
            Gunakan akun staf yang terdaftar untuk mengelola berita (terbit maupun draf) dan
            membaca pesan masyarakat.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="login-wrap form-panel">
            {errorMsg && (
              <div className="alert alert-error" role="alert" style={{ marginBottom: "18px" }}>
                {errorMsg}
              </div>
            )}

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              <div className="field-group">
                <label htmlFor="login-username" className="field-label">
                  Username Staf
                </label>
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username staf"
                />
              </div>

              <div className="field-group">
                <label htmlFor="login-password" className="field-label">
                  Kata Sandi
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Memverifikasi..." : "Masuk Dashboard"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
