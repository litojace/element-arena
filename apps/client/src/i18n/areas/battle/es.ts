/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { battle } from "./en";

const lines: Lines<typeof battle> = {
  "battle.float.gems.one": "+{n} GEMA GUARDADA",
  "battle.float.gems.other": "+{n} GEMAS GUARDADAS",
  "battle.float.ult": "+{n}% DEFINITIVA",
  "battle.float.combo": "¡COMBO {name}!",
  "battle.float.ex": "¡EX {name}!",
  "battle.float.reaped": "¡COMBO COSECHA!",
  "battle.float.ambush": "¡EMBOSCADA!",
  "battle.float.miss": "FALLO",
  "battle.float.pound": "¡MACHACA!",
  "battle.float.wallSlam": "¡CONTRA LA PARED!",
  "battle.float.pet": "¡{power}!",

  "battle.hud.skillTitle": "{name}: {text}",

  "battle.touch.fullscreen.enter": "Pantalla completa ⛶",
  "battle.touch.fullscreen.exit": "Salir de pantalla completa ⛶",
  "battle.touch.fullscreen.toggle": "Activar o quitar pantalla completa",
  "battle.touch.settings": "Controles táctiles ⚙",
  "battle.touch.settings.label": "Ajustes de controles táctiles",
  "battle.touch.aimNote": "La mira sigue al rival",
  "battle.touch.rotate": "Gira tu celular para ver toda la arena",
  "battle.touch.joystick": "Joystick de movimiento",
  "battle.touch.target.none": "Objetivo: ningún enemigo en pantalla",
  "battle.touch.target.next": "Objetivo: siguiente enemigo en pantalla",
  "battle.touch.on": "Controles táctiles: SÍ",
  "battle.touch.off": "Controles táctiles: NO",
  "battle.touch.noFullscreen":
    "Usa Agregar a pantalla de inicio para jugar en su propia ventana. Este navegador no tiene pantalla completa.",
  "battle.touch.fullscreenFailed":
    "Aquí no se puede abrir la pantalla completa. Los controles táctiles igual funcionan en el navegador.",
  "battle.touch.ultReady": "{name} · definitiva lista",
  "battle.touch.charging": "{name} · cargando {meter}",
  "battle.touch.chargingEx": "{name} · cargando {meter} · toca para armar EX",
  "battle.touch.cooling": "{name} · {seconds} segundos",

  "battle.dock.label": "Opciones de batalla",

  "battle.picker.last": "{name}, tu último",
  "battle.picker.rematch": "Revancha con {name}",
  "battle.picker.note": "Elige uno y la revancha empieza con él.",

  "battle.prism.turn": "Girar espejo",
  "battle.prism.turn.title": "Ataca el espejo cercano para girarlo 45°",
  "battle.prism.away": "Mirar a otro lado",
  "battle.prism.away.title":
    "Mantén presionado para apuntar lejos de Prismell durante el Deslumbre",

  "battle.twins.group": "Elige a qué gemelo apuntar",
  "battle.twins.target": "Apuntar a {name}",
  "battle.twins.target.title":
    "Apunta a {name}. Toca otra vez para la mira automática.",
  "battle.twins.defeated": "DERROTADO",
  "battle.twins.down": "CAÍDO",
  "battle.twins.revives": "REVIVE EN {seconds}s",
  "battle.twins.exposed": "NÚCLEO EXPUESTO",
  "battle.twins.health": "Vida de {name}",
  "battle.twins.stagger": "Aturdimiento de {name}",

  "battle.dream.tide": "Casilla despierta: anúnciala",
  "battle.dream.lucid": "Pista lúcida",
  "battle.dream.revealed": "Sueño revelado",
  "battle.dream.half": "Tu mitad",
  "battle.dream.yours": "Tu sueño",
  "battle.dream.backwards": "Se lee de derecha a izquierda: {runes}",
  "battle.dream.backwards.title": "Se lee de derecha a izquierda",
  "battle.dream.hidden": "oculta",
  "battle.dream.seconds": "Quedan {seconds} segundos",
  "battle.dream.call": "anuncia",
  "battle.dream.callGroup": "Anuncia una runa a tu equipo",
  "battle.dream.callRune": "Anunciar {rune} ({n})",
  "battle.dream.rune.circle": "Círculo",
  "battle.dream.rune.star": "Estrella",
  "battle.dream.rune.moon": "Luna",
  "battle.dream.rune.wave": "Ola",

  "battle.guide.ultReady": "DEFINITIVA LISTA",
  "battle.guide.meter": "⅓ DE BARRA",
  "battle.guide.hp": "+{n}% VIDA",
  "battle.guide.energy": "+{n} ENERGÍA",
  "battle.guide.lastMinute": "ÚLTIMO MINUTO",
  "battle.guide.ranks": "NOVATO → LEYENDA",
  // Rite cards: the kind of change, beside the tier.
  "battle.rite.effect.transform": "Nuevo movimiento",
  "battle.rite.effect.status": "Nuevo efecto",
  "battle.rite.effect.damage": "Daño",
  "battle.rite.effect.cooldown": "Enfriamiento",
  "battle.rite.effect.area": "Área",
  "battle.rite.effect.reach": "Alcance y velocidad",
  "battle.rite.effect.duration": "Dura más",
  "battle.rite.effect.count": "Más disparos",
  "battle.rite.effect.cast": "Lanza más rápido",
  "battle.rite.effect.heal": "Curación",
  "battle.rite.effect.knockback": "Empuje",
  "battle.rite.effect.combo": "Bonus de combo",
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n} segundo",
  "battle.seconds.other": "{n} segundos",
};
export default lines;
