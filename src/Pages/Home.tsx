import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./Home.css";
import{useBooks} from "../BooksContext";
import BookCard from "../components/BookCard";

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { books } = useBooks();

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
          <button onClick={() =>document.getElementById("books")?.scrollIntoView({ behavior: "smooth" })}>
            Pretraži knjige
          </button>
          <button onClick={() => navigate(user ? "/novi-oglas" : "/register")}>
            Postavi oglas
          </button>
        </div>
      </section>

      <section className="latest-books" id="books">
        <h2 className="oglasi-title"> Najnoviji oglasi </h2>

        <div className="books-grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
