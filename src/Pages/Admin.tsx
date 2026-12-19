import { useCallback, useEffect, useState, type FormEvent } from "react";
import { getSubjects, type Subject } from "../booksApi";
import { addSubject } from "../adminApi";
import "./Admin.css";

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Došlo je do greške.";

function Admin() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [name, setName] = useState("");
  const [year, setYear] = useState(1);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setSubjects(await getSubjects());
    } catch (err) {
      setError(errorText(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!name.trim()) {
      setError("Unesi naziv predmeta.");
      return;
    }

    setSaving(true);
    try {
      const created = await addSubject(name.trim(), year);
      setError("");
      setMessage(`Predmet "${created.name}" je dodat.`);
      setName("");
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="admin-page">
      <div className="admin-card">
        <h1>Admin panel</h1>

        <h2>Dodaj predmet</h2>
        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="admin-error">{error}</div>}
          {message && <div className="admin-success">{message}</div>}

          <label htmlFor="subject-name">Naziv predmeta</label>
          <input
            id="subject-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label htmlFor="subject-year">Godina studija</label>
          <select
            id="subject-year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            <option value={1}>1. godina</option>
            <option value={2}>2. godina</option>
            <option value={3}>3. godina</option>
          </select>

          <button type="submit" className="admin-btn" disabled={saving}>
            {saving ? "Dodajem..." : "Dodaj predmet"}
          </button>
        </form>

        <hr className="admin-divider" />

        <h2>Postojeći predmeti</h2>
        {[1, 2, 3].map((y) => (
          <div key={y} className="admin-year">
            <h3>{y}. godina</h3>
            <ul>
              {subjects
                .filter((s) => s.year === y)
                .map((s) => (
                  <li key={s.id}>{s.name}</li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Admin;