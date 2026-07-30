import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main className="shell">
      <div className="panel">
        <h1 className="brand">
          Team <span>Formation</span>
        </h1>
        <div className="stack">
          <Link className="btn btn-primary" to="/create">
            Create room
          </Link>
          <Link className="btn btn-ghost" to="/join">
            Join room
          </Link>
        </div>
      </div>
    </main>
  );
}
