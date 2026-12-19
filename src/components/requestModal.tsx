import { useState, type FormEvent } from "react";
import type { Book } from "./BookCard";
import { sendRequest } from "../requestsApi";
import "./requestsModal.css";

interface Props {
  book: Book;
  onClose: () => void;
  onSent: () => void;
}

function RequestModal({ book, onClose, onSent }: Props) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await sendRequest(book.id, message.trim());
      onSent();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Došlo je do greške.");
      setSending(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2>Zahtev za knjigu</h2>
        <p className="modal-book">{book.title}</p>

        {error && <div className="modal-error">{error}</div>}

        <label htmlFor="request-message">Poruka vlasniku (opciono)</label>
        <textarea
          id="request-message"
          rows={4}
          maxLength={500}
          placeholder="Npr. kada bih mogao/la da preuzmem knjigu?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <div className="modal-actions">
          <button type="button" className="modal-cancel" onClick={onClose}>
            Otkaži
          </button>
          <button type="submit" className="modal-send" disabled={sending}>
            {sending ? "Šaljem..." : "Pošalji zahtev"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RequestModal;
