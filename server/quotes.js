import { muhavare } from "./muhavare.js";
import { movieDialogues } from "./movie-dialogues.js";

export function getQuoteBank(type) {
  return type === "muhavare" ? muhavare : movieDialogues;
}
