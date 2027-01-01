/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storynotes } from "./en";

const lines: Lines<typeof storynotes> = {
  "storynotes.button": "Tocar notas",
  "storynotes.close": "Guardar las notas",
  "storynotes.aria": "Las notas de los Guardianes",
  "storynotes.hearers": "Te oye",
  "storynotes.hearers.party": "Tu grupo",
  "storynotes.hearers.plaza": "Toda la Plaza",
  "storynotes.hearers.solo": "Sin grupo, solo te oyes tú. ¡Ideal para ensayar!",
  "storynotes.setting": "Notas de otros jugadores",
  "storynotes.setting.note": "Oye lo que otros tocan en la fuente de la Plaza",
  "storynotes.locked":
    "El {note} es de {name}. Gana la última etapa de su capítulo para tomarlo prestado.",
  "storynotes.locked.finale": "El {note} agudo espera al final de la historia.",
  "storynotes.whole": "¡La escala entera! ¡Bravo, {names}!",
  "storynotes.whole.solo":
    "¡La escala entera, y sin ayuda! Con amigos, la fuente toca aún más rato.",
  "storynotes.prize.card": "Su nota, {note}, para la fuente de la Plaza",
  "storynotes.prize.won":
    "El {note} ya es tuyo: tócalo en la fuente de la Plaza",
  "storynotes.name.do": "DO",
  "storynotes.name.re": "RE",
  "storynotes.name.mi": "MI",
  "storynotes.name.fa": "FA",
  "storynotes.name.sol": "SOL",
  "storynotes.name.la": "LA",
  "storynotes.name.ti": "SI",
  "storynotes.name.high-do": "DO",
};
export default lines;
