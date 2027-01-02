/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { training } from "./en";

const lines: Lines<typeof training> = {
  "training.skip": "Saltar",
  "training.count": "Paso {n} de {total}",
  "training.loading": "Entrenamiento",
  "training.move.touch": "Desliza el pulgar aquí. ¡Ve a la luz dorada!",
  "training.move.keys": "{keys} para caminar. ¡Ve a la luz dorada!",
  "training.move.touch.idle":
    "Toca cualquier parte del lado izquierdo y desliza.",
  "training.move.keys.idle": "Mantén {keys}. La luz está en el centro.",
  "training.attack.before": "¡Glacelle quiere jugar!",
  "training.attack.touch": "¡Mantén este botón! ¡Lanza mucho fuego!",
  "training.attack.keys": "¡Mantén {key}! ¡Lanza mucho fuego!",
  "training.coals.touch": "¡Toca! ¡Calienta el piso bajo Glacelle!",
  "training.coals.keys": "¡Presiona {key}! ¡Calienta el piso bajo Glacelle!",
  "training.mortar.touch": "¡Ahora toca! ¡Las castañas pegan más sobre brasas!",
  "training.mortar.keys": "¡Ahora {key}! ¡Las castañas pegan más sobre brasas!",
  "training.curtain.touch": "¡Viene hielo! ¡Toca y levanta un muro de fuego!",
  "training.curtain.keys": "¡Viene hielo! ¡{key} para un muro de fuego!",
  "training.curtain.after": "¡El muro de fuego para todos los tiros!",
  "training.dash.touch":
    "¡El hielo te va a congelar! ¡Sigue la flecha y usa el impulso!",
  "training.dash.keys":
    "¡El hielo te va a congelar! ¡Mantén {dir} y presiona {key}!",
  "training.dash.now.touch": "¡No sueltes! ¡Ahora toca Impulso!",
  "training.dash.now.keys": "¡No sueltes! ¡Ahora presiona {key}!",
  "training.dash.again.touch":
    "¡Casi! ¡Primero sigue la flecha y luego usa el impulso!",
  "training.dash.again.keys":
    "¡Casi! ¡Primero mantén {dir} y luego presiona {key}!",
  "training.dash.idle.touch":
    "Toca el lado izquierdo y desliza hacia donde va la flecha.",
  "training.dash.idle.keys": "Mantén {dir} para seguir la flecha.",
  "training.heal.touch": "¡Ay! ¡Corre al orbe verde!",
  "training.heal.keys": "¡Ay! ¡{keys} hasta el orbe verde!",
  "training.facts.kicker": "Para que lo sepas",
  "training.facts.heal.title": "¡{heal}% de vida de vuelta!",
  "training.facts.heal.text":
    "El orbe verde te cura. ¿Poca vida? ¡Corre por uno!",
  "training.facts.one.title": "¡Solo un orbe!",
  "training.facts.one.text":
    "En 1v1 sale un orbe a la vez. ¡Se lo lleva quien llegue primero!",
  "training.facts.when.title": "Primer orbe: segundo {first}",
  "training.facts.when.text":
    "Después sale uno cada {every} segundos. Verde y luego dorado, arriba y luego abajo.",
  "training.facts.seconds": "{n} s",
  "training.charge": "¡El orbe dorado carga tu definitiva! ¡Agárralo!",
  "training.orb.keys.idle": "Mantén {keys} y entra en la luz.",
  "training.ultimate.touch":
    "¡Tu definitiva está llena! ¡Toca y suelta la tormenta!",
  "training.ultimate.keys":
    "¡Tu definitiva está llena! ¡{key} y suelta la tormenta!",
  "training.finish": "¡Te toca! ¡Usa todo lo que sabes!",
  "training.finish.idle": "Mantén el botón de ataque: apunta por ti.",
  "training.idle.touch": "Toca el botón del aro dorado.",
  "training.idle.keys": "Presiona {key} para seguir.",
  "training.letGo": "¡Ahora suelta!",
  "training.ask.kicker": "Entrenamiento",
  "training.ask.title": "¿Saltar el entrenamiento?",
  "training.ask.text":
    "¿Ya sabes caminar, atacar, usar habilidades y el impulso?",
  "training.ask.coins": "Termínalo y gana",
  "training.ask.stay": "Seguir",
  "training.ask.skip": "Saltar",
  "training.end.title": "¡Ya sabes jugar!",
  "training.end.line":
    "Esos son todos los botones. Glacelle ya quiere la revancha.",
  "training.end.coins": "Entrenamiento listo",
  "training.end.pick": "Elige tu luchador",
  "training.end.lobby": "Volver al Lobby",
  "training.end.again": "Entrenar otra vez",
  "training.locked":
    "Termina tu entrenamiento y elige al luchador que quieras.",
  "training.help": "Jugar el entrenamiento",
};
export default lines;
