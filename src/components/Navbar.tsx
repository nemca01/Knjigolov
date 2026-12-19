import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const goTo = (path: string) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <h2 onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
          📚 Knjigolov
        </h2>
      </div>

      <div className="navbar-links">
        <a href="/">Početna</a>
        <a href="/#books">Oglasi</a>
        <a href="/#about">O nama</a>
      </div>

      <div className="navbar-buttons">
        {user ? (
          <div className="profile-menu" ref={menuRef}>
            <button
              className="register-btn"
              onClick={() => setMenuOpen((open) => !open)}
            >
              👤 Profil ▾
            </button>

            {menuOpen && (
              <div className="profile-dropdown">
                <div className="menu-header">{user.email}</div>
                <button onClick={() => goTo("/novi-oglas")}>
                  ➕ Postavi oglas
                </button>
                <button onClick={() => goTo("/moji-oglasi")}>
                  📖 Moji oglasi
                </button>
                <button onClick={() => goTo("/zahtevi")}>📩 Zahtevi</button>
                {user.role === "admin" && (
                  <button onClick={() => goTo("/admin")}>⚙️ Admin panel</button>
                )}
                <button onClick={() => goTo("/uredi-profil")}>
                  ✏️ Uredi profil
                </button>
                <hr />
                <button onClick={handleLogout}>🚪 Odjavi se</button>
              </div>
            )}
          </div>
        ) : (
          <>
            <button className="login-btn" onClick={() => navigate("/login")}>
              Prijava
            </button>
            <button
              className="register-btn"
              onClick={() => navigate("/register")}
            >
              Registracija
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
