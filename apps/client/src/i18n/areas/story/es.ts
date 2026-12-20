/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { story } from "./en";

const lines: Lines<typeof story> = {
  "story.comic.label": "Historia",
  "story.comic.skip": "Saltar",
  "story.comic.auto": "Auto",
  "story.comic.back": "Atrás",
  "story.comic.next": "Seguir",
  "story.comic.you": "Tú",

  "story.ch1.kicker": "Capítulo 1",
  "story.ch1.title": "Una montaña no pregunta",
  "story.ch1.opening.road":
    "Valle Lanapiedra. El camino al este está cerrado. Por una roca.",
  "story.ch1.opening.newOnes":
    "Cara nueva, ¿eh? A las caras nuevas les toca una ronda. Son modales.",
  "story.ch1.opening.bringIt": "¡Dale!",
  "story.ch1.opening.rockOkay": "…¿La roca está bien?",
  "story.ch1.opening.itsFine":
    "Es Terradon. Está bien. Lleva doscientos años bien.",

  "story.keeper.holding": "{title} · AGUANTANDO",
  "story.line.notLooking": "Ya no te está mirando.",
  "story.line.formsAgain": "Les cae encima. Se levantan, y se vuelve a formar.",
  "story.line.scootOver": "Wombolder: Hazme sitio.",
  "story.line.sitsDown": "Cragmuff se sienta.",
  "story.line.terradonBlocks": "Terradon: Mm. Entendido.",
  "story.line.wombolderRams": "Wombolder: ¡Pilar! ¡Mío!",
  "story.title.ally": "Aliado",
  "story.echo.name": "Eco de {name}",
  "story.rule.noUltimate":
    "Aquí no hay definitivas. Shh, no despiertes a la montaña.",
};
export default lines;
