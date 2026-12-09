import { useNavigate } from "react-router-dom";
import BookCard from "../components/BookCard";
import { useAuth } from "../AuthContext";
import { useBooks } from "../BooksContext";
import "./MyAds.css";

function MyAds() {
  const { user } = useAuth();
  const { books, deleteBook } = useBooks();
  const navigate = useNavigate();

  if (!user) return null;

  // Samo oglasi ulogovanog korisnika
  const myBooks = books.filter((b) => b.ownerEmail === user.email);

  const handleDelete = (id: number, title: string) => {
    if (window.confirm(`Da li si sigurna da želiš da izbrišeš oglas "${title}"?`)) {
      deleteBook(id);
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

      {myBooks.length === 0 ? (
        <div className="myads-empty">
          <p>Još nemaš nijedan oglas.</p>
          <button className="myads-add" onClick={() => navigate("/novi-oglas")}>
            Postavi prvi oglas
          </button>
        </div>
      ) : (
        <div className="myads-grid">
          {myBooks.map((book) => (
            <div key={book.id} className="myads-item">
              <BookCard book={book} />
              <div className="myads-actions">
                <button onClick={() => navigate(`/uredi-oglas/${book.id}`)}>
                  ✏️ Izmeni
                </button>
                <button
                  className="danger"
                  onClick={() => handleDelete(book.id, book.title)}
                >
                  🗑️ Izbriši
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default MyAds;