import { createContext, useContext, useState, type ReactNode } from "react";
import type { Book } from "./components/BookCard";

// Probni oglasi (isti kao ranije u Home.tsx)
const SEED_BOOKS: Book[] = [
  { id: 1, title: "Osnove programiranja", author: "Petar Petrović", subject: "Programiranje", year: 1, condition: "Polovno", price: 1200 },
  { id: 2, title: "Matematika 1", author: "Marko Marković", subject: "Matematika", year: 1, condition: "Odlično", price: 800 },
  { id: 3, title: "Baze podataka", author: "Ana Anić", subject: "Baze podataka", year: 2, condition: "Kao novo", price: 1500 },
  { id: 4, title: "Web programiranje", author: "Jovana Jović", subject: "Web tehnologije", year: 3, condition: "Dobro", price: null },
];

const KEY = "knjigolov_books";

function loadBooks(): Book[] {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as Book[]) : SEED_BOOKS;
  } catch {
    return SEED_BOOKS;
  }
}

function saveBooks(books: Book[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(books));
  } catch {
    // localStorage pun (npr. prevelike slike) - oglas ostaje samo dok je stranica otvorena
    console.warn("Nije moguće sačuvati oglase u localStorage.");
  }
}

type NewBook = Omit<Book, "id">;

interface BooksContextValue {
  books: Book[];
  addBook: (data: NewBook) => void;
  updateBook: (id: number, changes: Partial<NewBook>) => void;
  deleteBook: (id: number) => void;
}

const BooksContext = createContext<BooksContextValue | undefined>(undefined);

export function BooksProvider({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState<Book[]>(loadBooks);

  const update = (next: Book[]) => {
    setBooks(next);
    saveBooks(next);
  };

  // TODO: POST /api/books kad backend bude spreman
  const addBook = (data: NewBook) => {
    const id = Date.now();
    update([{ ...data, id }, ...books]); // najnoviji prvi
  };

  // TODO: PUT /api/books/:id
  const updateBook = (id: number, changes: Partial<NewBook>) => {
    update(books.map((b) => (b.id === id ? { ...b, ...changes } : b)));
  };

  // TODO: DELETE /api/books/:id
  const deleteBook = (id: number) => {
    update(books.filter((b) => b.id !== id));
  };

  return (
    <BooksContext.Provider value={{ books, addBook, updateBook, deleteBook }}>
      {children}
    </BooksContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBooks() {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error("useBooks mora biti unutar BooksProvider-a");
  return ctx;
}