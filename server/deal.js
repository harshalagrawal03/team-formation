import { getQuoteBank } from "./quotes.js";

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Build one team's circular quote cards from quotes. */
export function buildCircleCards(quotes) {
  const n = quotes.length;
  if (n < 2) {
    throw new Error("A circle needs at least 2 quotes");
  }
  return quotes.map((q, i) => {
    const next = quotes[(i + 1) % n];
    return {
      kind: "quote",
      firstHalf: q.first,
      secondHalf: next.second,
    };
  });
}

export function createDealPlan(expectedPlayers, numTeams, quoteType) {
  if (!Number.isInteger(expectedPlayers) || expectedPlayers < 2) {
    throw new Error("expectedPlayers must be an integer >= 2");
  }
  if (!Number.isInteger(numTeams) || numTeams < 2) {
    throw new Error("numTeams must be an integer >= 2");
  }
  if (expectedPlayers < numTeams) {
    throw new Error("expectedPlayers must be >= numTeams");
  }

  const circleSize = Math.floor(expectedPlayers / numTeams);
  if (circleSize < 2) {
    throw new Error(
      "Each team needs at least 2 players for quote circles. Increase players or reduce teams."
    );
  }

  const quotesNeeded = numTeams * circleSize;
  const bank = getQuoteBank(quoteType);
  if (bank.length < quotesNeeded) {
    throw new Error(
      `Not enough quotes: need ${quotesNeeded}, have ${bank.length} in ${quoteType}`
    );
  }

  const selected = shuffle(bank).slice(0, quotesNeeded);
  const quoteCards = [];

  for (let t = 0; t < numTeams; t++) {
    const slice = selected.slice(t * circleSize, (t + 1) * circleSize);
    quoteCards.push(...buildCircleCards(slice));
  }

  const numPlannedLeftovers = expectedPlayers % numTeams;
  const leftoverCards = Array.from({ length: numPlannedLeftovers }, (_, i) => ({
    kind: "number",
    number: i + 1,
  }));

  const deck = [...shuffle(quoteCards), ...leftoverCards];

  return {
    expectedPlayers,
    numTeams,
    circleSize,
    numPlannedLeftovers,
    deck,
  };
}

export function extraJoinerNumber(
  extraIndex,
  numPlannedLeftovers,
  numTeams
) {
  return ((numPlannedLeftovers + extraIndex) % numTeams) + 1;
}
