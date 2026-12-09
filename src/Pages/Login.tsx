import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./Auth.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Unesi mejl i lozinku.");
      return;
    }
    if (login(email, password)) {
      navigate("/");
    } else {
      setError("Pogrešan mejl ili lozinka.");
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Prijava</h1>
        {error && <div className="auth-error">{error}</div>}

        <label>Mejl</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Lozinka</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

        <button type="submit">Prijavi se</button>
        <p className="auth-switch">
          Nemaš nalog? <Link to="/register">Registruj se</Link>
        </p>
      </form>
    </main>
  );
}

export default Login;