import "./BookCard.css";

export interface Book {
  id: number;
  title: string;
  author: string;
  subject: string;
  year: number;
  condition: string;
  price: number | null;
  ownerEmail?: string;
  image?: string | null;
}

interface BookCardProps {
  book: Book;
}

function BookCard({ book }: BookCardProps) {
  return (
    <div className="book-card">
      <div className="book-image">
        {book.image ? <img src={book.image} alt={book.title} /> : "📚"}
      </div>

      <div className="book-info">
        <h3>{book.title}</h3>

        <p>Autor: {book.author}</p>

        <p>Predmet: {book.subject}</p>

        <p>{book.year}. godina studija</p>

        <span className="book-condition">{book.condition}</span>

        <div className="book-price">
          {book.price === null ? "Poklanjam" : `${book.price} RSD`}
        </div>
      </div>
    </div>
  );
}

export default BookCard;
