import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import type { Book } from "../components/BookCard";
import {
  createBook,
  getBook,
  getSubjects,
  removeBookImage,
  updateBook,
  uploadBookImage,
  type BookInput,
  type Subject,
} from "../booksApi";
import "./EditProfile.css"; // deli stil kartice, polja i dugmadi
import "./BookForm.css";

const CONDITIONS = ["Kao novo", "Odlično", "Dobro", "Polovno"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Došlo je do greške.";

function Message({ title, text }: { title: string; text: string }) {
  const navigate = useNavigate();
  return (
    <main className="edit-page">
      <div className="edit-card">
        <h2>{title}</h2>
        <p>{text}</p>
        <button className="primary-btn" onClick={() => navigate("/moji-oglasi")}>
          Nazad na moje oglase
        </button>
      </div>
    </main>
  );
}

// Učitava predmete (i oglas, kod izmene), pa prikazuje formu
function BookForm() {
  const { id } = useParams(); // postoji samo kod izmene (/uredi-oglas/:id)
  const { user } = useAuth();
  const isEdit = id !== undefined;

  const [subjects, setSubjects] = useState<Subject[] | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([getSubjects(), isEdit ? getBook(Number(id)) : Promise.resolve(null)])
      .then(([subs, existing]) => {
        if (cancelled) return;
        setSubjects(subs);
        setBook(existing);
      })
      .catch((err) => {
        if (!cancelled) setError(errorText(err));
      });
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  if (error) return <Message title="Greška" text={error} />;
  if (!subjects || !user) {
    return (
      <main className="edit-page">
        <div className="edit-card">Učitavam...</div>
      </main>
    );
  }
  if (book && book.ownerId !== user.id) {
    return <Message title="Nije tvoj oglas" text="Možeš da menjaš samo svoje oglase." />;
  }
  if (book?.status === "taken") {
    return <Message title="Oglas je preuzet" text="Preuzet oglas ne može da se menja." />;
  }

  return <BookFields subjects={subjects} book={book} />;
}

function BookFields({ subjects, book }: { subjects: Subject[]; book: Book | null }) {
  const navigate = useNavigate();

  const [title, setTitle] = useState(book?.title ?? "");
  const [author, setAuthor] = useState(book?.author ?? "");
  const [subjectId, setSubjectId] = useState(book ? String(book.subjectId) : "");
  const [condition, setCondition] = useState(book?.condition ?? CONDITIONS[2]);
  const [free, setFree] = useState(book ? book.price === null : false);
  const [price, setPrice] = useState(book?.price != null ? String(book.price) : "");

  // Slika: izabrani fajl, prikaz (postojeća ili nova) i oznaka da se postojeća briše
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(book?.image ?? null);
  const [removeExisting, setRemoveExisting] = useState(false);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const chosen = input.files?.[0];
    if (!chosen) return;

    if (!IMAGE_TYPES.includes(chosen.type)) {
      setError("Dozvoljeni su samo JPG, PNG i WEBP.");
      input.value = "";
      return;
    }
    if (chosen.size > MAX_IMAGE_BYTES) {
      setError("Slika je prevelika (najviše 5 MB).");
      input.value = "";
      return;
    }
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
    setRemoveExisting(false);
    setError("");
  };

  const handleRemoveImage = () => {
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setRemoveExisting(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !author.trim()) {
      setError("Popuni naslov i autora.");
      return;
    }
    if (!subjectId) {
      setError("Izaberi predmet.");
      return;
    }

    let finalPrice: number | null = null;
    if (!free) {
      const n = Number(price);
      if (!Number.isInteger(n) || n < 1 || n > 100000) {
        setError("Cena mora biti ceo broj od 1 do 100.000 ili izaberi Poklanjam.");
        return;
      }
      finalPrice = n;
    }

    const data: BookInput = {
      title: title.trim(),
      author: author.trim(),
      subjectId: Number(subjectId),
      condition,
      price: finalPrice,
    };

    setError("");
    setSaving(true);
    try {
      const saved = book ? await updateBook(book.id, data) : await createBook(data);

      // Slika je poseban poziv, posle čuvanja oglasa
      try {
        if (file) {
          await uploadBookImage(saved.id, file);
        } else if (book?.image && removeExisting) {
          await removeBookImage(saved.id);
        }
      } catch (imageErr) {
        window.alert(
          `Oglas je sačuvan, ali slika nije: ${errorText(imageErr)}\nMožeš pokušati ponovo preko opcije Izmeni.`
        );
      }
      navigate("/");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="edit-page">
      <div className="edit-card">
        <h2>{book ? "Izmeni oglas" : "Postavi oglas"}</h2>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="form-error">{error}</div>}

          <label htmlFor="title">Naslov knjige</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />

          <label htmlFor="author">Autor</label>
          <input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} />

          <label htmlFor="subject">Predmet</label>
          <select id="subject" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">Izaberi predmet</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.year}. godina)
              </option>
            ))}
          </select>

          <label htmlFor="condition">Stanje</label>
          <select id="condition" value={condition} onChange={(e) => setCondition(e.target.value)}>
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <label htmlFor="price">Cena (RSD)</label>
          <input
            id="price"
            type="number"
            min="1"
            max="100000"
            step="1"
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
            {preview ? (
              <img src={preview} alt="Slika knjige" className="cover-preview" />
            ) : (
              <div className="cover-preview cover-placeholder">📚</div>
            )}
            <div className="photo-actions">
              <label className="file-btn">
                Izaberi sliku
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImage}
                  hidden
                />
              </label>
              {preview && (
                <button type="button" className="link-btn" onClick={handleRemoveImage}>
                  Ukloni sliku
                </button>
              )}
            </div>
          </div>

          <button type="submit" className="primary-btn" disabled={saving}>
            {saving ? "Čuvam..." : book ? "Sačuvaj izmene" : "Objavi oglas"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default BookForm;