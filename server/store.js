import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { createDealPlan, extraJoinerNumber } from "./deal.js";

const COUNTER_DIR = path.join(process.cwd(), "data");
const COUNTER_FILE = path.join(COUNTER_DIR, "next-game-id");

const games = new Map();
let nextIdMem = null;

function readPersistedNextId() {
  try {
    if (!existsSync(COUNTER_FILE)) return 1;
    const raw = readFileSync(COUNTER_FILE, "utf8").trim();
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 ? n : 1;
  } catch {
    return 1;
  }
}

function writePersistedNextId(next) {
  mkdirSync(COUNTER_DIR, { recursive: true });
  writeFileSync(COUNTER_FILE, String(next), "utf8");
}

function nextGameId() {
  const next = nextIdMem ?? readPersistedNextId();
  nextIdMem = next + 1;
  writePersistedNextId(nextIdMem);
  return String(next);
}

export function createGame(expectedPlayers, numTeams, quoteType) {
  const plan = createDealPlan(expectedPlayers, numTeams, quoteType);
  const id = nextGameId();

  const game = {
    id,
    quoteType,
    plan,
    assignments: new Map(),
    joinOrder: [],
    createdAt: Date.now(),
  };
  games.set(id, game);
  return game;
}

export function getGame(id) {
  return games.get(String(id).trim());
}

export function getJoinCount(game) {
  return game.joinOrder.length;
}

export function joinGame(game, deviceId) {
  const existing = game.assignments.get(deviceId);
  if (existing) {
    return { card: existing, isNew: false };
  }

  const index = game.joinOrder.length;
  let card;

  if (index < game.plan.deck.length) {
    card = game.plan.deck[index];
  } else {
    const extraIndex = index - game.plan.deck.length;
    card = {
      kind: "number",
      number: extraJoinerNumber(
        extraIndex,
        game.plan.numPlannedLeftovers,
        game.plan.numTeams
      ),
    };
  }

  game.assignments.set(deviceId, card);
  game.joinOrder.push(deviceId);
  return { card, isNew: true };
}
