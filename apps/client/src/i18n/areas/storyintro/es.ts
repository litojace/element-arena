/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storyintro } from "./en";

const lines: Lines<typeof storyintro> = {
  "storyintro.card.chapter": "Cap. {n}",
  "storyintro.card.stage": "Etapa {n}",
  "storyintro.card.at": "Cap. {n} · Etapa {stage}",
  "storyintro.card.stars": "{won} de {of} estrellas",
  "storyintro.card.invite": "Algo por ahí desafina.",
  "storyintro.card.next": "Capítulo {n} abierto",
  "storyintro.card.done": "Vas al día",
  "storyintro.card.done.line": "Pronto, más capítulos",
  "storyintro.results": "En algún lugar, una nota acaba de desafinar.",
  "storyintro.quip": "¿Oíste eso? Una nota desafina un montón.",
  "storyintro.film.world": "Todo este mundo tararea una canción.",
  "storyintro.film.sea": "El mar se la sabe.",
  "storyintro.film.soup": "Y la sopa también.",
  "storyintro.film.seven": "Siete Guardianes, una nota cada uno.",
  "storyintro.film.wrong": "Y entonces una nota salió mal.",
  "storyintro.film.sheep": "No fue la oveja. Esta vez no.",
  "storyintro.film.off": "Y con la merienda lista, fuiste a ver.",
  "storyintro.skip": "Toca para saltar",
  "storyintro.kicker": "Nuevo modo historia",
  "storyintro.first": "Capítulo 1 · {title}",
  "storyintro.start": "Empezar capítulo 1",
  "storyintro.lobby": "Ir al Lobby",
};
export default lines;
