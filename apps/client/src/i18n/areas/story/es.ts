/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import c1 from "./c1-es";
import c2 from "./c2-es";
import { storyC1SoFar } from "./c1-sofar";
import { storyC1Why } from "./c1-why";
import { storyFinaleSoFar } from "./finale-sofar";
import { storyFinaleWhy } from "./finale-why";
import type { story } from "./en";
import finale from "./finale-es";

const lines: Lines<typeof story> = {
  ...c1,
  ...storyC1Why,
  ...storyC1SoFar,
  ...c2,
  ...finale,
  ...storyFinaleWhy,
  ...storyFinaleSoFar,

  "story.comic.label": "Historia",
  "story.comic.skip": "Saltar",
  "story.comic.auto": "Auto",
  "story.comic.back": "Atrás",
  "story.comic.next": "Seguir",
  "story.comic.you": "Tú",

  "story.title.ally": "Aliado",
  "story.escort.mortar": "Mortero",
  "story.echo.name": "Eco de {name}",
  "story.keeper.count": "Progreso de la fase",
  "story.hud.wave.one": "Oleada {wave}/{waves} · {n} Eco",
  "story.hud.wave.other": "Oleada {wave}/{waves} · {n} Ecos",
  "story.hud.echoes.one": "Queda {n} Eco",
  "story.hud.echoes.other": "Quedan {n} Ecos",
  "story.hud.beat": "¡Vence a todos los Ecos!",
  "story.brief.label": "Briefing de la fase",
  "story.brief.waves.one":
    "Un grupo de Ecos: copias de los luchadores, con todas sus habilidades. Mándalos a todos a casa.",
  "story.brief.waves.other":
    "{n} oleadas de Ecos: copias de los luchadores, con todas sus habilidades. Mándalos a todos a casa.",
  "story.rule.noUltimate": "Aquí no hay definitivas.",
  "story.rule.turbo": "Las habilidades vuelven el doble de rápido.",
  "story.rule.glass": "Cada golpe duele un 50% más.",
  "story.rule.orbs": "Caen el doble de orbes.",
  "story.rule.crown":
    "Quédate a solas en el círculo central para ganar la ronda.",
  "story.rule.random": "¡Sorpresa! Un luchador al azar cada ronda.",
  "story.rule.speed": "Todo el mundo corre mucho más.",
  "story.rule.giants": "Todos se ven enormes. Los golpes no cambian.",
  "story.rule.rush": "Recoge gemas y llévalas a casa.",
  "story.rule.crown-chase":
    "Quédate a solas en el círculo móvil para ganar la ronda.",
  "story.rule.meteor-mayhem":
    "Llueven estrellas. ¡Esquiva los círculos marcados!",
  "story.rule.ultimate-overload":
    "Las definitivas cargan cuatro veces más rápido.",

  "story.result.kicker": "Historia · Capítulo {chapter} · {stage}",
  "story.result.kickerFinale": "Historia · El final · {stage}",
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
  "story.goal.pillars.grumblecrag": "Atrae la embestida a {n} pilares",
  "story.goal.pillars.tidewyrm": "Deja varado a Tidelotl en una isla ×{n}",
  "story.goal.pillars.gloomshade": "Vuelve a encender faroles tú ×{n}",
  "story.goal.pillars.somnara": "Pisa tú las runas correctas ×{n}",
  "story.goal.pillars.prismatail": "Pasa el rayo que rompe el escudo ×{n}",
  "story.goal.pillars.emberwing": "Enciende braseros tú ×{n}",
  "story.goal.pillars.storm-twins": "Anula tu marca de polaridad ×{n}",
  "story.goal.feat.grumblecrag":
    "Todas las embestidas chocan con un pilar (3 o más)",
  "story.goal.feat.tidewyrm": "Deja varado a Tidelotl 4 veces",
  "story.goal.feat.gloomshade": "Que nadie golpee una copia",
  "story.goal.feat.somnara":
    "Resuelve un sueño sin runas equivocadas ni tiempos agotados",
  "story.goal.feat.prismatail": "Rompe el escudo en menos de 8 s, 3 veces",
  "story.goal.feat.emberwing":
    "Derriba a Lumiwick a menos de 20 s de despegar, 3 veces",
  "story.goal.feat.storm-twins":
    "Vence a los dos gemelos con 2 s de diferencia como mucho",
  "story.goal.firstTry": "Supera el último truco del Guardián a la primera",
  "story.goal.answer.bubbles": "Revienta burbujas del capitán ×{n}",
  "story.goal.answer.polarity": "Anula la polaridad junto a un aliado ×{n}",
  "story.goal.answer.dive": "Dale al capitán justo tras su picado ×{n}",
  "story.goal.skillHits.none": "Que {skill} no te dé nunca",
  "story.goal.skillHits.one": "Que {skill} te dé una vez como mucho",
  "story.goal.skillHits.other": "Que {skill} te dé {n} veces como mucho",
  "story.goal.skillHitsRound.none": "Gana una ronda sin que te dé {skill}",
  "story.goal.skillHitsRound.one":
    "Gana una ronda con un golpe de {skill} como mucho",
  "story.goal.skillHitsRound.other":
    "Gana una ronda con {n} golpes de {skill} como mucho",
  "story.goal.bankGems": "Guarda tú {n} gemas en una ronda",
  "story.goal.bankGemsKept":
    "Guarda tú {n} gemas en una ronda sin perder ninguna",
  "story.goal.orbs": "Recoge {n} orbes",
  "story.goal.orbsRound": "Recoge {n} orbes en una ronda",
  "story.goal.noDash": "Gana sin usar el impulso",
  "story.goal.noDashRound": "Gana una ronda sin usar el impulso",
  "story.goal.kosWithin":
    "Noquea a {n} rivales con {s} s de diferencia como mucho",
  "story.goal.roundElements": "Gana rondas con {n} elementos distintos",
  "story.goal.escortAbove.mortar": "Que el mortero no baje del {pct}% de vida",
  "story.goal.escortAbove.fawnfare": "Que no baje del {pct}% de vida",
  "story.goal.dodgeBorrowed": "Que el movimiento prestado de la élite no te dé",
  "story.goal.noNoteMissed": "No falles ni una nota",
  "story.goal.bumpBack": "Devuelve el topetazo en medio segundo",
  "story.goal.landsUnder": "Deja que te dé en menos de {s} s",
  "story.goal.championOf": "Gana con {names}",
};
export default lines;
