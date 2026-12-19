import { useState, type FormEvent } from "react";
import { rateRequest, type BookRequest } from "../requestsApi";
import "./requestsModal.css"; 
import "./RatingModal.css";

interface Props {
  request: BookRequest;
  mode: "received" | "sent"; 
  onClose: () => void;
  onDone: () => void;
}

function RatingModal({ request, mode, onClose, onDone }: Props) {
  const other = mode === "received" ? request.requester : request.owner;
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (score < 1) {
      setError("Izaberi ocenu od 1 do 5.");
      return;
    }
    setSending(true);
    try {
      await rateRequest(request.id, score, comment.trim());
      onDone();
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
        <h2>Oceni korisnika</h2>
        <p className="modal-book">
          {other.name} · {request.book.title}
        </p>

        {error && <div className="modal-error">{error}</div>}

        <div className="stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`star-btn ${n <= score ? "active" : ""}`}
              aria-label={`Ocena ${n}`}
              onClick={() => setScore(n)}
            >
              ★
            </button>
          ))}
        </div>

        <label htmlFor="rating-comment">Komentar (opciono)</label>
        <textarea
          id="rating-comment"
          rows={3}
          maxLength={500}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <div className="modal-actions">
          <button type="button" className="modal-cancel" onClick={onClose}>
            Otkaži
          </button>
          <button type="submit" className="modal-send" disabled={sending}>
            {sending ? "Šaljem..." : "Pošalji ocenu"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RatingModal;