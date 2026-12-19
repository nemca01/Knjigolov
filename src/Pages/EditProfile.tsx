import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, type User } from "../AuthContext";
import { apiFetch } from "../api";
import "./EditProfile.css";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const INDEX_PATTERN = /^(IT|ET|MIT|VD) ?\d{1,4}\/\d{2}$/i;

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Došlo je do greške.";

function EditProfile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  // Lični podaci
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [index, setIndex] = useState(user?.index ?? "");
  const [year, setYear] = useState(user?.year ?? 1);
  const [profileError, setProfileError] = useState("");
  const [profileMsg, setProfileMsg] = useState("");
  const [saving, setSaving] = useState(false);

  // Lozinka
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Brisanje naloga
  const [deleteError, setDeleteError] = useState("");

  if (!user) return null;

  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();

  // Slika se šalje čim je izabrana (poseban poziv ka serveru)
  const handlePhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setProfileMsg("");
    if (!PHOTO_TYPES.includes(file.type)) {
      setProfileError("Dozvoljeni su samo JPG, PNG i WEBP.");
      input.value = "";
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setProfileError("Slika je prevelika (najviše 5 MB).");
      input.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("photo", file);
    try {
      const updated = await apiFetch<User>("/users/me/photo", {
        method: "POST",
        body: formData,
      });
      setUser(updated);
      setProfileError("");
      setProfileMsg("Slika je sačuvana.");
    } catch (err) {
      setProfileError(errorText(err));
    }
    input.value = ""; // da se isti fajl može ponovo izabrati
  };

  const handleRemovePhoto = async () => {
    setProfileMsg("");
    try {
      const updated = await apiFetch<User>("/users/me/photo", { method: "DELETE" });
      setUser(updated);
      setProfileError("");
    } catch (err) {
      setProfileError(errorText(err));
    }
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg("");

    if (!firstName.trim() || !lastName.trim()) {
      setProfileError("Unesi ime i prezime.");
      return;
    }
    if (!index.trim()) {
      setProfileError("Unesi broj indeksa.");
      return;
    }
    if (!INDEX_PATTERN.test(index.trim())) {
      setProfileError("Broj indeksa nije ispravan (npr. IT12/23 ili MIT 18/25; smerovi IT, ET, MIT, VD).");
      return;
    }

    setSaving(true);
    try {
      const updated = await apiFetch<User>("/users/me", {
        method: "PUT",
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          index: index.trim().toUpperCase(),
          year,
        }),
      });
      setUser(updated);
      setIndex(updated.index);
      setProfileError("");
      setProfileMsg("Podaci su sačuvani.");
    } catch (err) {
      setProfileError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMsg("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Popuni sva polja.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Nova lozinka mora imati najmanje 8 karaktera.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("Nova lozinka mora biti različita od trenutne.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Nove lozinke se ne poklapaju.");
      return;
    }

    setChangingPassword(true);
    try {
      await apiFetch<null>("/users/me/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPasswordError("");
      setPasswordMsg("Lozinka je promenjena.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(errorText(err));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Da li si sigurna da želiš da izbrišeš nalog? Brišu se i svi tvoji oglasi. Ovo se ne može poništiti."
      )
    ) {
      return;
    }
    try {
      await apiFetch<null>("/users/me", { method: "DELETE" });
      logout();
      navigate("/");
    } catch (err) {
      setDeleteError(errorText(err));
    }
  };

  return (
    <main className="edit-page">
      <div className="edit-card">
        {/* ---------- Lični podaci ---------- */}
        <section>
          <h2>Uredi profil</h2>

          <form onSubmit={handleProfileSubmit} noValidate>
            <div className="photo-row">
              {user.photo ? (
                <img src={user.photo} alt="Profilna slika" className="avatar" />
              ) : (
                <div className="avatar avatar-placeholder">{initials || "👤"}</div>
              )}
              <div className="photo-actions">
                <label className="file-btn">
                  Izaberi sliku (opciono)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhoto}
                    hidden
                  />
                </label>
                {user.photo && (
                  <button type="button" className="link-btn" onClick={handleRemovePhoto}>
                    Ukloni sliku
                  </button>
                )}
              </div>
            </div>

            {profileError && <div className="form-error">{profileError}</div>}
            {profileMsg && <div className="form-success">{profileMsg}</div>}

            <label htmlFor="firstName">Ime</label>
            <input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />

            <label htmlFor="lastName">Prezime</label>
            <input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />

            <label htmlFor="index">Broj indeksa</label>
            <input
              id="index"
              placeholder="IT12/23"
              value={index}
              onChange={(e) => setIndex(e.target.value)}
            />

            <label htmlFor="year">Godina studija</label>
            <select id="year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              <option value={1}>1. godina</option>
              <option value={2}>2. godina</option>
              <option value={3}>3. godina</option>
            </select>

            <label htmlFor="email">Mejl</label>
            <input id="email" value={user.email} disabled readOnly />
            <span className="hint">Mejl se ne može menjati.</span>

            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? "Čuvam..." : "Sačuvaj izmene"}
            </button>
          </form>
        </section>

        <hr className="section-divider" />

        {/* ---------- Promena lozinke ---------- */}
        <section>
          <h2>Promena lozinke</h2>

          <form onSubmit={handlePasswordSubmit} noValidate>
            {passwordError && <div className="form-error">{passwordError}</div>}
            {passwordMsg && <div className="form-success">{passwordMsg}</div>}

            <label htmlFor="currentPassword">Trenutna lozinka</label>
            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <label htmlFor="newPassword">Nova lozinka</label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <label htmlFor="confirmPassword">Ponovi novu lozinku</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button type="submit" className="primary-btn" disabled={changingPassword}>
              {changingPassword ? "Menjam..." : "Promeni lozinku"}
            </button>
          </form>
        </section>

        <hr className="section-divider" />

        {/* ---------- Brisanje naloga ---------- */}
        <section className="danger-zone">
          <h2>Izbriši nalog</h2>
          <p>
            Brisanjem naloga gube se tvoji podaci i oglasi. Ova radnja se ne može
            poništiti.
          </p>
          {deleteError && <div className="form-error">{deleteError}</div>}
          <button type="button" className="danger-btn" onClick={handleDelete}>
            Izbriši nalog
          </button>
        </section>
      </div>
    </main>
  );
}

export default EditProfile;