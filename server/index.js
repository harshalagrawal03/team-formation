import cors from "cors";
import express from "express";
import { createGame, getGame, getJoinCount, joinGame } from "./store.js";

const app = express();
const PORT = Number(process.env.PORT) || 3002;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/games", (req, res) => {
  try {
    const expectedPlayers = Number(req.body?.expectedPlayers);
    const numTeams = Number(req.body?.numTeams);
    const quoteType = req.body?.quoteType;

    if (quoteType !== "muhavare" && quoteType !== "movie") {
      return res
        .status(400)
        .json({ error: "quoteType must be 'muhavare' or 'movie'" });
    }

    const game = createGame(expectedPlayers, numTeams, quoteType);
    return res.json({
      roomId: game.id,
      expectedPlayers: game.plan.expectedPlayers,
      numTeams: game.plan.numTeams,
      circleSize: game.plan.circleSize,
      quoteCards: game.plan.deck.filter((c) => c.kind === "quote").length,
      plannedLeftovers: game.plan.numPlannedLeftovers,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create room";
    return res.status(400).json({ error: message });
  }
});

app.get("/games/:id", (req, res) => {
  const game = getGame(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Room not found" });
  }
  return res.json({
    roomId: game.id,
    joinCount: getJoinCount(game),
    expectedPlayers: game.plan.expectedPlayers,
    numTeams: game.plan.numTeams,
    quoteType: game.quoteType,
  });
});

app.post("/games/:id/join", (req, res) => {
  const game = getGame(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Room not found" });
  }

  const deviceId =
    typeof req.body?.deviceId === "string" ? req.body.deviceId.trim() : "";
  if (!deviceId) {
    return res.status(400).json({ error: "deviceId is required" });
  }

  const { card, isNew } = joinGame(game, deviceId);
  return res.json({
    roomId: game.id,
    card,
    isNew,
    joinCount: getJoinCount(game),
  });
});

app.listen(PORT, () => {
  console.log(`team-formation API on http://127.0.0.1:${PORT}`);
});
