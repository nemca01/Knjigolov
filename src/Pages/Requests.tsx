import { useCallback, useEffect, useState } from "react";
import {
  acceptRequest,
  cancelRequest,
  getReceived,
  getSent,
  rejectRequest,
  type BookRequest,
  type RequestStatus,
} from "../requestsApi";
import RatingModal from "../components/RatingModal";
import "./requests.css";

const STATUS_LABEL: Record<RequestStatus, string> = {
  pending: "Na čekanju",
  accepted: "Prihvaćen",
  rejected: "Odbijen",
};

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Došlo je do greške.";

function Requests() {
  const [tab, setTab] = useState<"received" | "sent">("received");
  const [received, setReceived] = useState<BookRequest[]>([]);
  const [sent, setSent] = useState<BookRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingFor, setRatingFor] = useState<BookRequest | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([getReceived(), getSent()]);
      setReceived(r);
      setSent(s);
    } catch (err) {
      setError(errorText(err));
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const act = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    }
    await load();
  };

  const handleCancel = (r: BookRequest) => {
    if (window.confirm(`Otkazati zahtev za "${r.book.title}"?`)) {
      act(() => cancelRequest(r.id));
    }
  };

  const items = tab === "received" ? received : sent;

  return (
    <main className="requests-page">
      <h1>Zahtevi</h1>

      <div className="requests-tabs">
        <button
          className={tab === "received" ? "active" : ""}
          onClick={() => setTab("received")}
        >
          Primljeni ({received.length})
        </button>
        <button
          className={tab === "sent" ? "active" : ""}
          onClick={() => setTab("sent")}
        >
          Poslati ({sent.length})
        </button>
      </div>

      {error && <div className="requests-error">{error}</div>}
      {loading && <p>Učitavam zahteve...</p>}
      {!loading && items.length === 0 && (
        <p className="requests-empty">
          {tab === "received"
            ? "Još nisi dobila nijedan zahtev za svoje oglase."
            : "Još nisi poslala nijedan zahtev."}
        </p>
      )}

      <div className="requests-list">
        {items.map((r) => {
          const other = tab === "received" ? r.requester : r.owner;
          return (
            <div key={r.id} className="request-item">
              {r.book.image ? (
                <img
                  src={r.book.image}
                  alt={r.book.title}
                  className="request-thumb"
                />
              ) : (
                <div className="request-thumb request-thumb-empty">📚</div>
              )}

              <div className="request-info">
                <h3>{r.book.title}</h3>
                <p>
                  {tab === "received" ? "Zahtev od" : "Vlasnik"}: {other.name}
                </p>
                {r.message && <p className="request-message">„{r.message}“</p>}
                <p className="request-date">
                  {new Date(r.createdAt).toLocaleDateString("sr-RS")}
                </p>
                {r.status === "accepted" && other.email && (
                  <p className="request-contact">
                    Kontakt: <a href={`mailto:${other.email}`}>{other.email}</a>
                  </p>
                )}
              </div>

              <div className="request-side">
                <span className={`request-status ${r.status}`}>
                  {r.status === "accepted" &&
                    ((
                      tab === "received" ? r.ratedByOwner : r.ratedByRequester
                    ) ? (
                      <span className="request-rated">Ocenjeno ✓</span>
                    ) : (
                      <div className="request-actions">
                        <button onClick={() => setRatingFor(r)}>
                          ⭐ Oceni
                        </button>
                      </div>
                    ))}
                  {STATUS_LABEL[r.status]}
                </span>

                {r.status === "pending" && tab === "received" && (
                  <div className="request-actions">
                    <button onClick={() => act(() => acceptRequest(r.id))}>
                      Prihvati
                    </button>
                    <button
                      className="danger"
                      onClick={() => act(() => rejectRequest(r.id))}
                    >
                      Odbij
                    </button>
                  </div>
                )}

                {r.status === "pending" && tab === "sent" && (
                  <div className="request-actions">
                    <button className="danger" onClick={() => handleCancel(r)}>
                      Otkaži zahtev
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {ratingFor && (
        <RatingModal
          request={ratingFor}
          mode={tab}
          onClose={() => setRatingFor(null)}
          onDone={() => {
            setRatingFor(null);
            load();
          }}
        />
      )}
    </main>
  );
}

export default Requests;
