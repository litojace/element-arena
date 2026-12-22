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
  "story.title.ally": "Aliado",
  "story.echo.name": "Eco de {name}",
  "story.rule.noUltimate":
    "Aquí no hay definitivas. Shh, no despiertes a la montaña.",

  "story.result.kicker": "Historia · Capítulo {chapter} · {stage}",
  "story.stage.main": "Fase {n}",
  "story.stage.side": "Fase extra {n}",
  "story.stage.encore": "{stage} · Encore",
  "story.result.cleared": "¡Fase superada!",
  "story.result.lost": "Esta vez no.",
  "story.result.saving": "Guardando tus estrellas…",
  "story.result.saved": "Estrellas guardadas.",
  "story.result.lostNote": "No pierdes nada. Inténtalo cuando quieras.",
  "story.result.unavailable":
    "Esta vez no se pudieron guardar tus estrellas. Gánala otra vez para quedártelas.",
  "story.result.new": "Nuevo",
  "story.result.time": "Tiempo {time}",
  "story.result.firstClear": "Primera vez",
  "story.result.xp": "+{n} XP",
  "story.result.again": "Jugar otra vez",
  "story.result.leave": "Salir",
  "story.result.stars": "{n} de 3 estrellas",
  "story.goal.clear": "Supera la fase",
  "story.goal.under": "Gana en menos de {s} s",
  "story.goal.lastWaveUnder": "Limpia la última oleada en menos de {s} s",
  "story.goal.eachWaveUnder": "Limpia cada oleada en menos de {s} s",
  "story.goal.noDown": "No caigas nunca",
  "story.goal.teamNoDown": "Que nadie de tu lado caiga",
  "story.goal.allyNoDown": "Que {names} no caiga",
  "story.goal.everyRound": "Gana todas las rondas",
  "story.goal.roundAbove": "Gana una ronda con más del {pct}% de vida",
  "story.goal.roundFromBelow": "Gana una ronda con menos del {pct}% de vida",
  "story.goal.allKos": "Noquea tú a todos en una ronda",
  "story.goal.roundsOnCircle": "Gana cada ronda en el círculo",
  "story.goal.ultimate": "Acierta tu definitiva ×{n}",
  "story.goal.teamUltimates":
    "Gana una ronda en la que todo tu lado acierte una definitiva",
  "story.goal.noUltimate": "Gana sin tu definitiva",
  "story.goal.hazardHits.one": "Que la trampa te dé una vez como mucho",
  "story.goal.hazardHits.other": "Que la trampa te dé {n} veces como mucho",
  "story.goal.hazardNone": "Que la trampa no te dé nunca",
  "story.goal.hazardOnEnemy": "Que la trampa le dé al rival ×{n}",
  "story.goal.pillars": "Atrae la embestida a {n} pilares",
  "story.goal.dodgeBorrowed": "Que el movimiento prestado de la élite no te dé",
  "story.goal.championOf": "Gana con {names}",

  // Knockout finishes.
  "shop.preview.kind.knockout": "Remate KO",
  "shop.reward.woolly-boulder-finish": "Roca Lanuda",
  "shop.reward.woolly-boulder-finish.text":
    "Deja KO a alguien y le cae una roca lanuda. Es casi todo pelusa, pero Cragmuff jura que es una montaña",
  "shop.reward.royal-bubble-finish": "Burbuja Real",
  "shop.reward.royal-bubble-finish.text":
    "Deja KO a alguien y una burbuja lo eleva por orden real, y luego hace pop. Tidelotl lo llama desfile",
  "shop.reward.copycat-splat-finish": "Copias al Splat",
  "shop.reward.copycat-splat-finish.text":
    "Deja KO a alguien y salen tres gatitos de tinta a posar. Inkpurr jura que ninguno es el de verdad",
  "shop.reward.nap-time-finish": "Hora de la Siesta",
  "shop.reward.nap-time-finish.text":
    "Deja KO a alguien y le tocan un cojín, una mantita y un ronquidito. Snoozaku lo llama autocuidado",
  "shop.reward.curtain-call-finish": "Baja el Telón",
  "shop.reward.curtain-call-finish.text":
    "Deja KO a alguien y recibe un arcoíris, un foco y rosas. Prismell dice que toda salida merece aplausos",
  "shop.reward.lights-out-finish": "Luces Fuera",
  "shop.reward.lights-out-finish.text":
    "Deja KO a alguien y un farolito lo apaga como una vela. Lumiwick dice que pidas un deseo",
  "shop.reward.bad-hair-day-finish": "Pelos de Punta",
  "shop.reward.bad-hair-day-finish.text":
    "Deja KO a alguien y los gemelos le hacen un peinado nuevo. Es gratis, solo da un poquito de corriente",
  "fighters.slot.knockout": "Remate",
  "fighters.slot.none.knockout": "Sin remate",
  "fighters.wardrobe.emptyStory":
    "Gánalo en el modo Historia: con todas las estrellas de un capítulo llega el remate de su Guardián.",
  "results.slot.knockout": "Remate KO",
};
export default lines;
