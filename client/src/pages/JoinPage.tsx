import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl } from "../api";
import {
  getOrCreateDeviceId,
  loadAssignment,
  saveAssignment,
} from "../device";

type QuoteCard = {
  kind: "quote";
  firstHalf: string;
  secondHalf: string;
};

type NumberCard = {
  kind: "number";
  number: number;
};

type Card = QuoteCard | NumberCard;

function isCard(value: unknown): value is Card {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (v.kind === "quote") {
    return typeof v.firstHalf === "string" && typeof v.secondHalf === "string";
  }
  if (v.kind === "number") {
    return typeof v.number === "number";
  }
  return false;
}

export default function JoinPage() {
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const lastId = localStorage.getItem("tf_last_game_id");
    if (lastId) {
      const cached = loadAssignment(lastId);
      if (isCard(cached)) {
        setRoomId(lastId);
        setActiveRoomId(lastId);
        setCard(cached);
        void rejoin(lastId, true);
      }
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function rejoin(id: string, hasCachedCard: boolean) {
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch(apiUrl(`/games/${id}/join`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (!hasCachedCard) setError(data.error || "Room not found");
        return;
      }
      if (isCard(data.card)) {
        setCard(data.card);
        setActiveRoomId(id);
        saveAssignment(id, data.card);
      }
    } catch {
      /* offline — keep cache */
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const id = roomId.trim();
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch(apiUrl(`/games/${id}/join`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not join");
        return;
      }
      if (isCard(data.card)) {
        setCard(data.card);
        setActiveRoomId(id);
        saveAssignment(id, data.card);
      }
    } catch {
      setError("Network error — try again");
    } finally {
      setLoading(false);
    }
  }

  function leave() {
    setCard(null);
    setActiveRoomId(null);
    setError(null);
  }

  if (!ready) {
    return <main className="shell" />;
  }

  if (card && activeRoomId) {
    return (
      <main className="card-screen">
        <div className="top">
          <span>Room {activeRoomId}</span>
          <button
            type="button"
            className="back-link"
            onClick={leave}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            Leave
          </button>
        </div>

        {card.kind === "quote" ? (
          <div className="quote-card">
            <div className="quote-half">
              <p className="text">{card.firstHalf}</p>
            </div>
            <div className="quote-half second">
              <p className="text">{card.secondHalf}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="number-card">
              <div className="big">{card.number}</div>
              <p className="caption">
                Wait near the game master. You&apos;ll join a team when one
                arrives.
              </p>
            </div>
            <p className="hint">
              First complete team to reach the game master gets player 1, and so
              on.
            </p>
          </>
        )}
      </main>
    );
  }

  return (
    <main className="shell">
      <div className="panel">
        <h1 className="brand">
          Join <span>room</span>
        </h1>
        <p className="lede">Enter the room ID from your game master.</p>
        <form className="stack" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="roomId">Room ID</label>
            <input
              id="roomId"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.trim())}
              placeholder="e.g. 1"
              inputMode="numeric"
              autoCorrect="off"
              spellCheck={false}
              required
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Joining…" : "Get my card"}
          </button>
        </form>
        <Link className="back-link" to="/">
          ← Home
        </Link>
      </div>
    </main>
  );
}
