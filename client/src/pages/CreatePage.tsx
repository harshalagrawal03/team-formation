import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl } from "../api";

type Created = {
  roomId: string;
  expectedPlayers: number;
  numTeams: number;
  circleSize: number;
  quoteCards: number;
  plannedLeftovers: number;
};

function parsePositiveInt(raw: string): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) return null;
  return n;
}

export default function CreatePage() {
  const [expectedPlayers, setExpectedPlayers] = useState("23");
  const [numTeams, setNumTeams] = useState("5");
  const [quoteType, setQuoteType] = useState<"muhavare" | "movie">("muhavare");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Created | null>(null);
  const [joinCount, setJoinCount] = useState(0);

  const poll = useCallback(async (roomId: string) => {
    try {
      const res = await fetch(apiUrl(`/games/${roomId}`));
      if (!res.ok) return;
      const data = await res.json();
      setJoinCount(data.joinCount);
    } catch {
      /* ignore transient poll errors */
    }
  }, []);

  useEffect(() => {
    if (!created) return;
    poll(created.roomId);
    const t = setInterval(() => poll(created.roomId), 2000);
    return () => clearInterval(t);
  }, [created, poll]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const players = parsePositiveInt(expectedPlayers);
    const teams = parsePositiveInt(numTeams);
    if (players === null || teams === null) {
      setError("Enter valid numbers for players and teams");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl("/games"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedPlayers: players,
          numTeams: teams,
          quoteType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create room");
        return;
      }
      setCreated(data);
      setJoinCount(0);
    } catch {
      setError("Network error — try again");
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <main className="shell">
        <div className="panel">
          <p className="meta">Room ID — share with players</p>
          <div className="room-id">{created.roomId}</div>
          <div className="count">
            <div className="n">{joinCount}</div>
            <div className="label">
              joined / {created.expectedPlayers} expected
            </div>
          </div>
          <p className="meta">
            {created.numTeams} teams · circles of {created.circleSize}
            {created.plannedLeftovers > 0
              ? ` · ${created.plannedLeftovers} leftover number${
                  created.plannedLeftovers === 1 ? "" : "s"
                }`
              : ""}
          </p>
          <div className="stack">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setCreated(null);
                setError(null);
              }}
            >
              Create another
            </button>
            <Link className="back-link" to="/" style={{ textAlign: "center" }}>
              ← Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="shell">
      <div className="panel">
        <h1 className="brand">
          Create <span>room</span>
        </h1>
        <p className="lede">Set players and teams. No names needed.</p>
        <form className="stack" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="players">Expected players</label>
            <input
              id="players"
              type="number"
              min={2}
              inputMode="numeric"
              value={expectedPlayers}
              onChange={(e) => setExpectedPlayers(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="teams">Number of teams</label>
            <input
              id="teams"
              type="number"
              min={2}
              inputMode="numeric"
              value={numTeams}
              onChange={(e) => setNumTeams(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="quotes">Quote type</label>
            <select
              id="quotes"
              value={quoteType}
              onChange={(e) =>
                setQuoteType(e.target.value as "muhavare" | "movie")
              }
            >
              <option value="muhavare">Muhavare</option>
              <option value="movie">Movie dialogues</option>
            </select>
          </div>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Creating…" : "Create room ID"}
          </button>
        </form>
        <Link className="back-link" to="/">
          ← Home
        </Link>
      </div>
    </main>
  );
}
