import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BookCard, { type Book } from "../components/BookCard";
import { deleteBook, getMyBooks } from "../booksApi";
import "./MyAds.css";

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Došlo je do greške.";

function MyAds() {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyBooks()
      .then(setBooks)
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (book: Book) => {
    if (!window.confirm(`Da li si sigurna da želiš da izbrišeš oglas "${book.title}"?`)) {
      return;
    }
    try {
      await deleteBook(book.id);
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <main className="myads-page">
      <div className="myads-header">
        <h1>Moji oglasi</h1>
        <button className="myads-add" onClick={() => navigate("/novi-oglas")}>
          ➕ Postavi oglas
        </button>
      </div>

      {error && <div className="myads-error">{error}</div>}
      {loading && <p>Učitavam oglase...</p>}

      {!loading && books.length === 0 && !error ? (
        <div className="myads-empty">
          <p>Još nemaš nijedan oglas.</p>
          <button className="myads-add" onClick={() => navigate("/novi-oglas")}>
            Postavi prvi oglas
          </button>
        </div>
      ) : (
        <div className="myads-grid">
          {books.map((book) => (
            <div key={book.id} className="myads-item">
              <BookCard book={book} />
              {book.status === "taken" ? (
                <span className="myads-taken">Preuzeto</span>
              ) : (
                <div className="myads-actions">
                  <button onClick={() => navigate(`/uredi-oglas/${book.id}`)}>✏️ Izmeni</button>
                  <button className="danger" onClick={() => handleDelete(book)}>
                    🗑️ Izbriši
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default MyAds;