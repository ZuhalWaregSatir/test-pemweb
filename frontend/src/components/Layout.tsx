import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchProfil, fetchTautan } from "../lib/api";
import type { Profil, TautanTerkait } from "../types/api";
import { CloseIcon, MailIcon, MapPinIcon, MenuIcon, PhoneIcon } from "./Icons";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", end: true },
  { to: "/profil", label: "Profil", end: false },
  { to: "/layanan", label: "Layanan", end: false },
  { to: "/berita", label: "Berita", end: false },
  { to: "/agenda", label: "Agenda", end: false },
  { to: "/kontak", label: "Kontak", end: false },
];

export function Layout() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [tautan, setTautan] = useState<TautanTerkait[]>([]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchProfil(), fetchTautan()]).then(([profilRes, tautanRes]) => {
      if (!active) return;
      if (profilRes.status === "fulfilled") {
        setProfil(profilRes.value);
      }
      if (tautanRes.status === "fulfilled") {
        setTautan(tautanRes.value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const shortName = profil?.nama_singkat || "RS PKU Solo";
  const fullName = profil?.nama || "RS PKU Muhammadiyah Surakarta";

  return (
    <div className="site-shell">
      <a href="#konten-utama" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-mark" aria-label={`Beranda ${fullName}`}>
            <img
              src="/muhammadiyah.svg"
              alt="Logo Muhammadiyah"
              width={40}
              height={40}
              className="brand-logo"
            />
            <span className="brand-text">
              <span className="brand-name">{shortName}</span>
              <span className="brand-sub">Muhammadiyah Surakarta</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to={isAuthenticated ? "/kelola" : "/masuk"}
              className={({ isActive }) =>
                `nav-link nav-link-staff${isActive ? " is-active" : ""}`
              }
            >
              {isAuthenticated ? "Dashboard Pengurus" : "Masuk Pengurus"}
            </NavLink>
          </nav>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {menuOpen && (
          <nav id="mobile-nav-drawer" className="mobile-nav" aria-label="Navigasi seluler">
            <div className="container mobile-nav-list">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `mobile-nav-link${isActive ? " is-active" : ""}`}
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to={isAuthenticated ? "/kelola" : "/masuk"}
                className={({ isActive }) =>
                  `mobile-nav-link mobile-nav-staff${isActive ? " is-active" : ""}`
                }
              >
                {isAuthenticated ? "Dashboard Pengurus" : "Masuk Pengurus"}
              </NavLink>
            </div>
          </nav>
        )}
      </header>

      <main id="konten-utama" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col-identity">
            <div className="footer-brand">
              <img
                src="/muhammadiyah.svg"
                alt="Logo Muhammadiyah"
                width={42}
                height={42}
                className="footer-logo"
              />
              <div>
                <p className="footer-org-name">{fullName}</p>
                <p className="footer-org-parent">
                  {profil?.organisasi_induk || "Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta"}
                </p>
              </div>
            </div>

            <ul className="footer-contact-list">
              <li>
                <MapPinIcon size={16} />
                <span>
                  {profil?.alamat ||
                    "Jl. Ronggowarsito No. 130, Timuran, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57131"}
                </span>
              </li>
              <li>
                <PhoneIcon size={16} />
                <a href={`tel:${(profil?.telepon || "0271714578").replace(/[^0-9+]/g, "")}`}>
                  {profil?.telepon || "(0271) 714578"} (IGD 24 Jam & Informasi)
                </a>
              </li>
              <li>
                <MailIcon size={16} />
                <a href={`mailto:${profil?.email || "admin@rspkusolo.com"}`}>
                  {profil?.email || "admin@rspkusolo.com"}
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col-links">
            <h2 className="footer-heading">Tautan Terkait</h2>
            {tautan.length > 0 ? (
              <ul className="footer-link-list">
                {tautan.map((item) => (
                  <li key={item.id}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.nama}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="footer-link-list">
                <li>
                  <a href="https://muhammadiyah.or.id" target="_blank" rel="noopener noreferrer">
                    Pimpinan Pusat Muhammadiyah
                  </a>
                </li>
                <li>
                  <a href="https://muhammadiyahsolo.com" target="_blank" rel="noopener noreferrer">
                    PDM Kota Surakarta
                  </a>
                </li>
              </ul>
            )}
          </div>

          <div className="footer-col-nav">
            <h2 className="footer-heading">Halaman Situs</h2>
            <ul className="footer-link-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link to={isAuthenticated ? "/kelola" : "/masuk"}>
                  {isAuthenticated ? "Dashboard Pengurus" : "Portal Pengurus"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container footer-legal">
            <p className="footer-disclaimer">
              Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336),
              bukan website resmi RS PKU Muhammadiyah Surakarta.
            </p>
            <p className="footer-attribution">
              Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg"
                target="_blank"
                rel="noopener noreferrer"
              >
                Wikimedia Commons
              </a>
              , lisensi CC BY-SA 4.0. Gambar ilustrasi sampul geometris dibuat secara lokal untuk
              keperluan demo tugas kuliah tanpa menggunakan foto pasien atau anak.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
