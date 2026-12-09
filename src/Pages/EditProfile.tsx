import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./EditProfile.css";

const MAX_PHOTO_BYTES = 1024 * 1024; 

function EditProfile() {
  const { user, updateUser, changePassword, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [photo, setPhoto] = useState<string | null>(user?.photo ?? null);
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [index, setIndex] = useState(user?.index ?? "");
  const [year, setYear] = useState(user?.year ?? 1);
  const [profileError, setProfileError] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  if (!user) return null;

  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();

  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileError("Izaberi sliku (JPG, PNG...).");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setProfileError("Slika je prevelika (najviše 1 MB).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
      setProfileError("");
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSubmit = (e: FormEvent) => {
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

    // TODO: PUT 
    updateUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      index: index.trim(),
      year,
      photo,
    });
    setProfileError("");
    setProfileMsg("Podaci su sačuvani.");
  };

  const handlePasswordSubmit = (e: FormEvent) => {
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

    // TODO: PUT 
    if (!changePassword(currentPassword, newPassword)) {
      setPasswordError("Trenutna lozinka nije tačna.");
      return;
    }
    setPasswordError("");
    setPasswordMsg("Lozinka je promenjena.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleDelete = () => {
    if (
      window.confirm(
        "Da li si sigurna da želiš da izbrišeš nalog? Ovo se ne može poništiti."
      )
    ) {
      // TODO: DELETE 
      deleteAccount();
      navigate("/");
    }
  };

  return (
    <main className="edit-page">
      <div className="edit-card">
        <section>
          <h2>Uredi profil</h2>

          <form onSubmit={handleProfileSubmit} noValidate>
            <div className="photo-row">
              {photo ? (
                <img src={photo} alt="Profilna slika" className="avatar" />
              ) : (
                <div className="avatar avatar-placeholder">{initials || "👤"}</div>
              )}
              <div className="photo-actions">
                <label className="file-btn">
                  Izaberi sliku (opciono)
                  <input type="file" accept="image/*" onChange={handlePhoto} hidden />
                </label>
                {photo && (
                  <button type="button" className="link-btn" onClick={() => setPhoto(null)}>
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
            <input id="index" value={index} onChange={(e) => setIndex(e.target.value)} />

            <label htmlFor="year">Godina studija</label>
            <select id="year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              <option value={1}>1. godina</option>
              <option value={2}>2. godina</option>
              <option value={3}>3. godina</option>
            </select>

            <label htmlFor="email">Mejl</label>
            <input id="email" value={user.email} disabled readOnly />
            <span className="hint">Mejl se ne može menjati.</span>

            <button type="submit" className="primary-btn">Sačuvaj izmene</button>
          </form>
        </section>

        <hr className="section-divider" />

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

            <button type="submit" className="primary-btn">Promeni lozinku</button>
          </form>
        </section>

        <hr className="section-divider" />

        <section className="danger-zone">
          <h2>Izbriši nalog</h2>
          <p>
            Brisanjem naloga gube se tvoji podaci i oglasi. Ova radnja se ne može
            poništiti.
          </p>
          <button type="button" className="danger-btn" onClick={handleDelete}>
            Izbriši nalog
          </button>
        </section>
      </div>
    </main>
  );
}

export default EditProfile;