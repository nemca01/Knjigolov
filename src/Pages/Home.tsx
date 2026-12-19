import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import BookCard, { type Book } from "../components/BookCard";
import { getBooks } from "../booksApi";
import "./Home.css";
import RequestModal from "../components/requestModal";
import { adminDeleteBook } from "../adminApi";

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [q, setQ] = useState("");
  const [year, setYear] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestBook, setRequestBook] = useState<Book | null>(null);
  const [notice, setNotice] = useState("");

  const hasFilters =
    q !== "" || year !== "" || minPrice !== "" || maxPrice !== "";

  const resetFilters = () => {
    setQ("");
    setYear("");
    setMinPrice("");
    setMaxPrice("");
  };

  const handleAdminDelete = async (book: Book) => {
    if (!window.confirm(`Obrisati oglas "${book.title}" kao admin?`)) return;
    try {
      await adminDeleteBook(book.id);
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Došlo je do greške.");
    }
  };

  const renderAction = (book: Book) => {
    let main;
    if (user && book.ownerId === user.id) {
      main = <span className="book-note">Tvoj oglas</span>;
    } else if (book.status !== "available") {
      main = <span className="book-note">Rezervisano</span>;
    } else {
      main = (
        <button
          className="book-request-btn"
          onClick={() => (user ? setRequestBook(book) : navigate("/login"))}
        >
          Pošalji zahtev
        </button>
      );
    }

    return (
      <>
        {main}
        {user?.role === "admin" && (
          <button
            className="book-admin-btn"
            onClick={() => handleAdminDelete(book)}
          >
            🛡️ Obriši oglas (admin)
          </button>
        )}
      </>
    );
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(() => {
      getBooks({ q, year, minPrice, maxPrice })
        .then((result) => {
          if (cancelled) return;
          setBooks(result);
          setError("");
        })
        .catch((err) => {
          if (cancelled) return;
          setBooks([]);
          setError(err instanceof Error ? err.message : "Došlo je do greške.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, year, minPrice, maxPrice]);

  return (
    <main className="home">
      <section className="hero">
        <h1>
          Pronađi knjigu.
          <br />
          Prodaj svoju.
          <br />
          Pomozi kolegama.
        </h1>

        <p>
          Mesto za razmenu studentske literature. Pronađi potrebne knjige ili
          postavi svoj oglas.
        </p>

        <div className="hero-buttons">
          <button
            onClick={() =>
              document
                .getElementById("books")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Pretraži knjige
          </button>
          <button onClick={() => navigate(user ? "/novi-oglas" : "/register")}>
            Postavi oglas
          </button>
        </div>
      </section>

      <section className="latest-books" id="books">
        <h2 className="oglasi-title">Najnoviji oglasi</h2>

        <div className="filters">
          <input
            className="filter-search"
            type="search"
            placeholder="Pretraži po nazivu knjige ili predmeta"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">Sve godine</option>
            <option value="1">1. godina</option>
            <option value="2">2. godina</option>
            <option value="3">3. godina</option>
          </select>

          <input
            type="number"
            min="0"
            step="1"
            placeholder="Cena od"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <input
            type="number"
            min="0"
            step="1"
            placeholder="Cena do"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

          {hasFilters && (
            <button
              type="button"
              className="filter-reset"
              onClick={resetFilters}
            >
              Poništi
            </button>
          )}
        </div>

        {loading && <p>Učitavam oglase...</p>}
        {error && <p className="books-message">{error}</p>}
        {!loading && !error && books.length === 0 && (
          <p className="books-message">
            {hasFilters
              ? "Nema oglasa koji odgovaraju pretrazi."
              : "Još nema oglasa."}
          </p>
        )}
        {notice && <div className="books-notice">{notice}</div>}

        <div className="books-grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} footer={renderAction(book)} />
          ))}
        </div>
      </section>
      {requestBook && (
        <RequestModal
          book={requestBook}
          onClose={() => setRequestBook(null)}
          onSent={() => {
            setRequestBook(null);
            setNotice(
              "Zahtev je poslat. Vlasnik će ga videti u svojim zahtevima.",
            );
          }}
        />
      )}
    </main>
  );
}

export default Home;
