import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./Auth.css";

const DOMEN = "vtsns.edu.rs";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Brze provere pre slanja (server ih svakako proverava ponovo)
    if (!ime.trim() || !prezime.trim()) return setError("Unesi ime i prezime.");
    if (!email.trim().toLowerCase().endsWith("@" + DOMEN))
      return setError(`Koristi fakultetski mejl (@${DOMEN}).`);
    if (password.length < 8)
      return setError("Lozinka mora imati najmanje 8 karaktera.");

    setError("");
    setLoading(true);
    try {
      await register({
        firstName: ime.trim(),
        lastName: prezime.trim(),
        email: email.trim(),
        password,
      });
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Došlo je do greške.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Registracija</h1>
        {error && <div className="auth-error">{error}</div>}

        <label>Ime</label>
        <input value={ime} onChange={(e) => setIme(e.target.value)} />

        <label>Prezime</label>
        <input value={prezime} onChange={(e) => setPrezime(e.target.value)} />

        <label>Fakultetski mejl</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Lozinka</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

        <button type="submit" disabled={loading}>
          {loading ? "Registrujem..." : "Registruj se"}
        </button>
        <p className="auth-switch">
          Već imaš nalog? <Link to="/login">Prijavi se</Link>
        </p>
      </form>
    </main>
  );
}

export default Register;