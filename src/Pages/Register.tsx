import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";

const DOMEN = "vtsns.edu.rs"; // promeni kad se tim dogovori

function Register() {
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ime || !prezime) return setError("Unesi ime i prezime.");
    if (!email.toLowerCase().endsWith("@" + DOMEN))
      return setError(`Koristi fakultetski mejl (@${DOMEN}).`);
    if (password.length < 8)
      return setError("Lozinka mora imati najmanje 8 karaktera.");
    setError("");
    // TODO: poziv ka backendu 
    console.log("Registracija:", email);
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
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Lozinka</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Registruj se</button>
        <p className="auth-switch">
          Već imaš nalog? <Link to="/login">Prijavi se</Link>
        </p>
      </form>
    </main>
  );
}

export default Register;
