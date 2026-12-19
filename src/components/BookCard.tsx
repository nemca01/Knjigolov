import type { ReactNode } from "react";
import "./BookCard.css";

export interface Book {
  id: number;
  title: string;
  author: string;
  subjectId: number;
  subject: string;
  year: number;
  condition: string;
  price: number | null;
  image: string | null;
  status: string;
  ownerId: number;
  ownerName: string;
  ownerRating: number | null;
  ownerRatingCount: number;
}

interface BookCardProps {
  book: Book;
  footer?: ReactNode; 
}

function BookCard({ book, footer }: BookCardProps) {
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

        <p className="book-owner">
          Vlasnik: {book.ownerName}
          {book.ownerRating !== null
            ? ` · ★ ${book.ownerRating} (${book.ownerRatingCount})`
            : " · bez ocena"}
        </p>

        <span className="book-condition">{book.condition}</span>

        <div className="book-price">
          {book.price === null ? "Poklanjam" : `${book.price} RSD`}
        </div>

        {footer && <div className="book-footer">{footer}</div>}
      </div>
    </div>
  );
}

export default BookCard;
