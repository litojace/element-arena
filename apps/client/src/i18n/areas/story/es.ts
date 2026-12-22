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

  "story.ch1.planA.title": "Plan A",
  "story.ch1.planA.feelThat":
    "Buena ronda. Vale. Ahora quieto todo el mundo. ¿Lo notas?",
  "story.ch1.planA.wonky":
    "El Zumbido desafina. El viejo Cragmuff se encerró en el Coliseo.",
  "story.ch1.planA.bulldoze":
    "Embiste a quien pise el camino. Así que plan A: yo arraso.",
  "story.ch1.planA.everyPlan": "…Ese ha sido siempre tu plan…",
  "story.ch1.sprout.title": "El brote",
  "story.ch1.sprout.dontMind":
    "Ni caso al brote. Lleva toda la semana así. Señalando.",
  "story.ch1.sprout.probably": "Seguro que no es nada.",
  "story.ch1.acorn.title": "Una nota",
  "story.ch1.acorn.oneNote":
    "Acorn tararea una sola nota, todo el día. En la aldea nadie sabe cuál.",
  "story.ch1.coach.title": "Sobre los Ecos",
  "story.ch1.coach.notMonsters": "¿Los Ecos? No son monstruos.",
  "story.ch1.coach.stillGoing":
    "Son un buen combate que alguien tuvo. Y aún no se acaba.",
  "story.ch1.askWhy.title": "Pregunta por qué",
  "story.ch1.askWhy.ask":
    "Peque. Siempre preguntas cómo pasar. Pregunta por qué no se ha movido.",
  "story.ch1.askWhy.stubborn": "…¿Porque es terco?",
  "story.ch1.askWhy.holding": "Porque está sosteniendo algo.",
  "story.ch1.goAway.title": "Largo de aquí",
  "story.ch1.goAway.goAway": "Hmpf. Largo de aquí.",
  "story.ch1.goAway.no": "No.",
  "story.ch1.hmph": "…Hmpf.",
  "story.ch1.goodWhile.title": "Un buen rato",
  "story.ch1.goodWhile.humsWrong": "El suelo zumba mal. Tiembla.",
  "story.ch1.goodWhile.outOfTune":
    "Una montaña no puede desafinar. Así que la sujeté.",
  "story.ch1.goodWhile.withYourFace":
    "O sea que sostenías una montaña entera. Sin ayuda. Con la cara.",
  "story.ch1.goodWhile.while":
    "Nadie dijo nada durante un rato. Fue un buen rato.",
  "story.ch1.goodWhile.neverMe": "No soy yo. Nunca fui yo.",
  "story.ch1.goodWhile.tellNoOne": "…Hmpf. No cuentes que me senté.",
  "story.ch1.goodWhile.everyone": "Se lo cuento a todos.",
  "story.ch1.oneNight.title": "Por una noche",
  "story.ch1.oneNight.do": "DO~",
  "story.ch1.oneNight.rangTrue": "El valle sonó afinado. Por una noche.",
  "story.ch1.oneNight.order": "Por orden real: prohibido el paso a peleones.",
  "story.ch1.oneNight.hundredYears": "Este pozo llevaba cien años seco.",
  "story.ch1.oneNight.whosRoyal": "…¿Quién es “real”?",
  "story.ch1.oneNight.hummedBack": "Esa noche, el suelo zumbó de vuelta.",
  "story.ch1.oneNight.next": "Capítulo 2 · Marea baja · Muy pronto",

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
};
export default lines;
