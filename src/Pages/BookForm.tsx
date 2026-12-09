import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useBooks } from "../BooksContext";
import "./EditProfile.css"; // deli stil kartice, polja i dugmadi
import "./BookForm.css";

const CONDITIONS = ["Kao novo", "Odlično", "Dobro", "Polovno"];
const MAX_IMAGE_BYTES = 1024 * 1024; // 1 MB

function BookForm() {
  const { id } = useParams(); // postoji samo kod izmene (/uredi-oglas/:id)
  const { user } = useAuth();
  const { books, addBook, updateBook } = useBooks();
  const navigate = useNavigate();

  const isEdit = id !== undefined;
  const editing = isEdit ? books.find((b) => b.id === Number(id)) : undefined;

  const [title, setTitle] = useState(editing?.title ?? "");
  const [author, setAuthor] = useState(editing?.author ?? "");
  const [subject, setSubject] = useState(editing?.subject ?? "");
  const [year, setYear] = useState(editing?.year ?? 1);
  const [condition, setCondition] = useState(
    editing?.condition ?? CONDITIONS[2],
  );
  const [free, setFree] = useState(editing ? editing.price === null : false);
  const [price, setPrice] = useState(
    editing?.price != null ? String(editing.price) : "",
  );
  const [image, setImage] = useState<string | null>(editing?.image ?? null);
  const [error, setError] = useState("");

  if (!user) return null;

  // Izmena tuđeg ili nepostojećeg oglasa nije dozvoljena
  if (isEdit && (!editing || editing.ownerEmail !== user.email)) {
    return (
      <main className="edit-page">
        <div className="edit-card">
          <h2>Oglas nije pronađen</h2>
          <p>Ovaj oglas ne postoji ili nije tvoj.</p>
          <button
            className="primary-btn"
            onClick={() => navigate("/moji-oglasi")}
          >
            Nazad na moje oglase
          </button>
        </div>
      </main>
    );
  }

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Izaberi sliku (JPG, PNG...).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Slika je prevelika (najviše 1 MB).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !author.trim() || !subject.trim()) {
      setError("Popuni naslov, autora i predmet.");
      return;
    }

    let finalPrice: number | null = null;
    if (!free) {
      const n = Number(price);
      if (!price || Number.isNaN(n) || n <= 0) {
        setError("Unesi ispravnu cenu ili izaberi Poklanjam.");
        return;
      }
      finalPrice = n;
    }

    const data = {
      title: title.trim(),
      author: author.trim(),
      subject: subject.trim(),
      year,
      condition,
      price: finalPrice,
      image,
    };

    if (isEdit && editing) {
      updateBook(editing.id, data);
    } else {
      addBook({ ...data, ownerEmail: user.email });
    }
    navigate("/");
  };

  return (
    <main className="edit-page">
      <div className="edit-card">
        <h2>{isEdit ? "Izmeni oglas" : "Postavi oglas"}</h2>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="form-error">{error}</div>}

          <label htmlFor="title">Naslov knjige</label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label htmlFor="author">Autor</label>
          <input
            id="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />

          <label htmlFor="subject">Predmet</label>
          <input
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <label htmlFor="year">Godina studija</label>
          <select
            id="year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            <option value={1}>1. godina</option>
            <option value={2}>2. godina</option>
            <option value={3}>3. godina</option>
          </select>

          <label htmlFor="condition">Stanje</label>
          <select
            id="condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          >
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <label htmlFor="price">Cena (RSD)</label>
          <input
            id="price"
            type="number"
            min="1"
            value={price}
            disabled={free}
            onChange={(e) => setPrice(e.target.value)}
          />
          <div className="checkbox-row">
            <input
              id="free"
              type="checkbox"
              checked={free}
              onChange={(e) => setFree(e.target.checked)}
            />
            <label htmlFor="free">Poklanjam</label>
          </div>

          <label>Slika knjige (opciono)</label>
          <div className="cover-row">
            {image ? (
              <img src={image} alt="Slika knjige" className="cover-preview" />
            ) : (
              <div className="cover-preview cover-placeholder">📚</div>
            )}
            <div className="photo-actions">
              <label className="file-btn">
                Izaberi sliku
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  hidden
                />
              </label>
              {image && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => setImage(null)}
                >
                  Ukloni sliku
                </button>
              )}
            </div>
          </div>

          <button type="submit" className="primary-btn">
            {isEdit ? "Sačuvaj izmene" : "Objavi oglas"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default BookForm;
