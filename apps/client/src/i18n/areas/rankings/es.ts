/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { rankings } from "./en";

const lines: Lines<typeof rankings> = {
  "rankings.pages": "Tipos de ranking",
  "rankings.page.mine": "Mis rangos",
  "rankings.page.pvp": "PvP",
  "rankings.page.spire": "La Spire",
  "rankings.page.fishing": "Pesca",
  "rankings.page.together": "Con amigos",
  "rankings.page.kindness": "Buena onda",
  "rankings.views": "Qué ver",
  "rankings.view.ladder": "Rangos",
  "rankings.view.friends": "Amigos",
  "rankings.unit.spire": "Piso {n}",
  "rankings.unit.fishing.one": "{n} especie",
  "rankings.unit.fishing.other": "{n} especies",
  "rankings.unit.together.one": "{n} día",
  "rankings.unit.together.other": "{n} días",
  "rankings.unit.kindness.one": "{n} persona",
  "rankings.unit.kindness.other": "{n} personas",
  "rankings.unit.matches.one": "{n} partida",
  "rankings.unit.matches.other": "{n} partidas",
  "rankings.unit.wins.one": "{n} victoria",
  "rankings.unit.wins.other": "{n} victorias",
  "rankings.none": "Aún no",
  "rankings.next": "{n} más para {rank}",
  "rankings.top": "Rango máximo. ¡Ya no queda más que subir!",
  "rankings.progress": "Progreso hacia el siguiente rango",
  "rankings.gives.title": "Insignia + título",
  "rankings.rank.good-egg": "Buena Gente",
  "rankings.rank.besties-frame": "Mejores Amigos",
  "rankings.rank.high-five-finale": "Choca Esos Cinco",
  "rankings.together.days": "Victorias con amigos",
  "rankings.kindness.note":
    "Personas distintas que te han aplaudido. Aquí no se compara a nadie.",
  "rankings.board": "Tú y tus amigos",
  "rankings.catch": "{n} más y alcanzas a {name}",
  "rankings.board.empty": "Aún no hay amigos en esta tabla",
  "rankings.board.empty.note": "Trae a alguien y a ver quién sube antes.",
  "rankings.loading": "Contando tus rangos",
  "rankings.problem": "No se pueden abrir tus rangos",
  "rankings.failed":
    "No pudimos contar tus rangos. Prueba de nuevo en un momento.",
};
export default lines;
