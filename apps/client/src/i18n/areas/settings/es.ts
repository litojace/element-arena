/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { settings } from "./en";

const lines: Lines<typeof settings> = {
  "common.on": "Sí",
  "common.off": "No",
  "common.open": "Abrir",
  "common.add": "Agregar",

  "settings.title": "Ajustes",
  "settings.tab.game": "Juego",
  "settings.tab.help": "Ayuda",
  "settings.tab.account": "Cuenta",
  "settings.tab.about": "Info",

  "settings.sound": "Sonido",
  "settings.music": "Música",
  "settings.effects": "Efectos de sonido",
  "settings.vibration": "Vibración",
  "settings.vibration.note": "Bzz bzz cada vez que conectas un golpe.",
  "settings.motion": "Reducir movimiento",
  "settings.motion.note": "Luchadores, efectos y menús en modo zen.",

  "settings.display": "Pantalla",
  "settings.graphics": "Gráficos",
  "settings.graphics.auto": "Auto",
  "settings.graphics.high": "Alto",
  "settings.graphics.low": "Bajo",
  "settings.graphics.note.high":
    "La Plaza a todo lo que da: animalitos, brillo nocturno y todas las luces, nítida en pantallas de alta resolución.",
  "settings.graphics.note.low":
    "Una Plaza ligerita a 30 fps para celulares viejitos: sin animalitos ni brillo nocturno. En combate siguen todos los ataques, avisos y habilidades, solo con menos chispitas decorativas.",
  "settings.graphics.note.auto":
    "Empieza en Alto. La Plaza baja a Bajo si va lenta; en combate solo se quitan chispitas mientras los fotogramas vayan lentos.",
  "settings.graphics.note.autoLow":
    "Auto eligió {level} para la Plaza en este dispositivo ({why}). Los combates se ajustan solos. Elige Alto para intentarlo otra vez.",
  "settings.graphics.why.gpu": "dibuja sin tarjeta gráfica",
  "settings.graphics.why.fps": "la Plaza iba a {fps} fps",
  "settings.graphics.why.slow": "iba lento",

  "settings.fullscreen": "Pantalla completa",
  "settings.fullscreen.note":
    "Esconde las barras del navegador mientras juegas.",
  "settings.fullscreen.homeNote":
    "Agrega el juego a tu pantalla de inicio para jugar sin las barras del navegador.",
  "settings.fullscreen.how": "Cómo",
  "settings.fullscreen.unavailable":
    "Ni modo: este navegador no tiene pantalla completa.",
  "settings.install": "Pantalla de inicio",
  "settings.install.note":
    "Agrega el juego: se abre como app, en pantalla completa.",

  "settings.language": "Idioma",
  "settings.language.note": "El juego, hablando tu idioma.",

  "settings.appIcon": "Ícono de la app",

  "settings.match": "Esta partida",
  "settings.match.onlineNote":
    "Las partidas online siguen corriendo mientras esto está abierto.",
  "settings.practice": "Práctica solo",
  "settings.practice.note": "Luchador, enfriamientos, objetivo y tus números.",
  "settings.practice.button": "Herramientas",
  "settings.skills": "Tus habilidades",
  "settings.skills.note": "Qué hace cada una y su enfriamiento.",
  "settings.skills.button": "Habilidades",

  "settings.howto": "Cómo jugar",
  "settings.howto.note": "Luchadores, habilidades, modos y la Plaza.",
  "settings.controls": "Controles",
  "settings.controlsKeys": "Controles y teclas",
  "settings.controls.touchNote": "Mueve tus botones y cambia su tamaño.",
  "settings.controls.keysNote": "Teclado, mouse, control y pantalla táctil.",
  "settings.guide": "Primeros pasos",
  "settings.guide.note": "Tus primeros pasos, y cada uno trae premio.",
  "settings.report": "Reportar un problema",
  "settings.report.note":
    "Cuéntanos qué salió mal. Leemos todos los reportes, en serio.",
  "settings.report.button": "Reportar",

  "settings.profile.guestNote":
    "Juegas como invitado: tu tarjeta de jugador puede guardar tu progreso en un email.",
  "settings.profile.note":
    "Tu nombre, marco, títulos y cuenta están en tu tarjeta de jugador.",
  "settings.profile.button": "Mi tarjeta",
  "settings.logout": "Cerrar sesión",
  "settings.logout.guestNote":
    "El progreso de un invitado solo vive en este dispositivo.",
  "settings.logout.note": "Vuelve a entrar cuando quieras con tu email.",

  "settings.server": "Servidor",
  "settings.server.note": "El juego sigue intentando solito.",
  "settings.version": "Versión",
  "settings.version.dev": "Versión de desarrollo",
  "settings.beta": "Beta abierta",
  "settings.beta.note":
    "El juego sigue creciendo y las cosas pueden cambiar. Dinos qué te parece.",
  "settings.beta.button": "Soporte",
  "settings.instagram.note":
    "@tussletails: noticias, nuevos luchadores y clips épicos.",
  "settings.credits": "Créditos",
  "settings.credits.note": "Quién y qué hizo el juego.",
  "settings.privacy": "Política de privacidad",
  "settings.privacy.note": "Qué guarda el juego, y por qué.",

  "settings.leave.room": "Salir de la sala",
  "settings.leave.raid": "Abandonar raid",
  "settings.leave.raidTeam": "Tu equipo sigue sin ti",
  "settings.leave.raidEnds": "Termina este intento",
  "settings.leave.match": "Abandonar partida",
  "settings.leave.matchCost": "Cuenta como rendición",
  "settings.stopWatching": "Dejar de ver",

  "skills.title": "Habilidades de {name}",
  "skills.basic": "Ataque básico · sin enfriamiento",
  "skills.ultimate": "Definitiva · se carga peleando",
  "skills.slot": "Habilidad {n} · {seconds} s de enfriamiento",
  "settings.gpuOff.title": "Este navegador no está usando la tarjeta gráfica",
  "settings.gpuOff":
    "{title}, así que el juego lo dibuja el procesador y puede ir lento con cualquier ajuste. En la configuración del navegador → Sistema, activa la aceleración por hardware y reinicia el navegador. Si ya está activada, puede que el controlador de la tarjeta gráfica necesite actualizarse.",
};
export default lines;
