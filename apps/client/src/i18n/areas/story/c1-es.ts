/** Spanish: every line of c1-en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storyC1 } from "./c1-en";

const lines: Lines<typeof storyC1> = {
  "story.ch1.kicker": "Capítulo 1",
  "story.ch1.title": "Una montaña no pregunta",
  "story.name.c1-t1": "Hola.",
  "story.name.c1-t2": "No despiertes a la montaña",
  "story.name.c1-t3": "Ecos entre las columnas",
  "story.name.c1-t4": "Manos expertas",
  "story.name.c1-t5": "Carrera entre rocas",
  "story.name.c1-t7": "Toc, toc",
  "story.name.c1-t8": "Una montaña no pide ayuda",
  "story.name.c1-s2": "El trasero invicto",
  "story.ch1.opening.place": "Valle Lanapiedra.",
  "story.ch1.opening.came":
    "Vienes por el Coliseo. El camino, cerrado. Por una roca.",
  "story.ch1.opening.newOnes":
    "Cara nueva, ¿eh? A las caras nuevas les toca una ronda. Son modales.",
  "story.ch1.opening.premise": "No se oye tu nota hasta que chocamos. Así es.",
  "story.ch1.opening.bringIt": "¡Dale!",
  "story.ch1.opening.rockOkay": "…¿La roca está bien?",
  "story.ch1.opening.itsFine":
    "Es Terradon. Está bien. Lleva doscientos años bien.",
  "story.keeper.holding": "{title} · AGUANTANDO",
  "story.line.notLooking": "Ya no te está mirando.",
  "story.line.roomForOne": "Terradon: …Cabe uno más.",
  "story.line.comingOrWhat": "Wombolder: ¿Vienes o qué?",
  "story.line.meteorShare": "Terradon: Mm. Pesa. ¿Lo compartimos?",
  "story.line.meteorSquish": "Wombolder: ¡Círculo! ¡Todos apretujados!",
  "story.line.scootOver": "Wombolder: Hazme sitio.",
  "story.line.sitsDown": "Cragmuff se sienta.",
  "story.line.terradonBlocks": "Terradon: Mm. Entendido.",
  "story.line.wombolderRams": "Wombolder: ¡Pilar! ¡Mío!",
  // Its stages without ultimates, on the hushed button (story/story-rules.ts).
  "story.rule.noUltimate.c1":
    "Aquí no hay definitivas. Shh, no despiertes a la montaña.",
  // Why each fight happens, on its card and in its briefing (stage-why.ts).
  "story.why.c1-t1": "Wombolder te está saludando. Así saluda.",
  "story.why.c1-t2":
    "Los Ecos son copias moradas. Sin ruido, o se cae el techo.",
  "story.why.c1-t3":
    "Saca a los Ecos de los hoyos de Pangrove y trepa a la columna.",
  "story.why.c1-t4": "Muéstrale a Coach Cocoa que sabes pelear en equipo.",
  "story.why.c1-s2": "Quítale el título del campamento al Eco de Wombolder.",
  "story.why.c1-t5": "Cruza el cañón con Pangrove. Cuidado con las rocas.",
  "story.why.c1-t7":
    "Defiende el círculo hasta que el pilar cante. Aquí se toca así.",
  "story.why.c1-t8":
    "Cragmuff está ahí adentro, sin compañía. Ve a ver cómo está.",
  // What wins the Keeper's stage, over its guide (stage-win.ts).
  "story.win.c1-t8":
    "Haz que Cragmuff choque con los pilares. Cuando deje de pelear, entra al círculo.",
  // The chapter in two lines, in the Notebook's "So far" (world/so-far.ts).
  "story.sofar.c1.one":
    "Cragmuff sostenía la montaña sin ayuda. Ahora tiene compañía.",
  "story.sofar.c1.two":
    "El Son volvió a desafinar, y no es culpa de Cragmuff. ¿Entonces de quién?",
};
export default lines;
