/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { chat } from "./en";

const lines: Lines<typeof chat> = {
  "chat.quick.hi": "¡Hola!",
  "chat.quick.gg": "GG",
  "chat.quick.thanks": "¡Gracias!",
  "chat.quick.wp": "¡Bien jugado!",
  "chat.quick.nice": "¡Qué bien!",
  "chat.quick.oops": "Ups",
  "chat.quick.ready": "¡Listo!",
  "chat.quick.go": "¡Vamos!",
  "chat.quick.again": "¿Otra?",
  "chat.quick.wait": "Espérenme",
  "chat.quick.brb": "Ya vuelvo",
  "chat.quick.attack": "¡Ataquen!",
  "chat.quick.back": "Retrocedan",
  "chat.quick.help": "Ayúdenme",
  "chat.quick.omw": "Ya voy",
  "chat.quick.group": "Reagrúpense",
  "chat.quick.careful": "¡Cuidado!",
  "chat.refusal.off": "El chat está apagado en tus ajustes.",
  "chat.refusal.guest": "Crea una cuenta para escribir en el chat.",
  "chat.refusal.quick": "Tu chat está en solo chat rápido.",
  "chat.refusal.place": "Aquí puedes usar el chat rápido.",
  "chat.refusal.battle": "En una batalla usa el chat rápido.",
  "chat.refusal.calls": "Las señales son para las batallas.",
  "chat.filter.empty": "Escribe un mensaje.",
  "chat.filter.links": "No se pueden mandar enlaces en el chat.",
  "chat.filter.contact":
    "No se pueden mandar correos ni números de teléfono en el chat.",
  "chat.button": "Chat",
  "chat.buttonNew": "Chat, {n} nuevos",
  "chat.tabs": "Canales del chat",
  "chat.tab.party": "Grupo",
  "chat.tab.team": "Equipo",
  "chat.tab.room": "Sala",
  "chat.tab.place": "Cerca",
  "chat.tab.friend": "Amigos",
  "chat.gear": "Ajustes del chat",
  "chat.close": "Cerrar chat",
  "chat.mode.free": "Sí",
  "chat.mode.quick": "Solo rápido",
  "chat.mode.off": "No",
  "chat.mode.note.free":
    "Escribe con tu grupo, tu sala y tus amigos; chat rápido en todos lados. Toca un mensaje para silenciar, bloquear o reportar.",
  "chat.mode.note.quick":
    "Solo frases y gestos predefinidos: nada de mensajes escritos, ni tuyos ni para ti.",
  "chat.mode.note.off":
    "Nada de chat. Las señales de raid de tu equipo se siguen viendo en la arena.",
  "chat.push.toggle": "Avísame de mensajes de amigos",
  "chat.news.toggle": "Noticias del juego de los admins",
  "chat.push.note.on":
    "Activado en este dispositivo: una notificación cuando un amigo te escribe y no estás (dice quién, no qué), y noticias de los admins si las dejas activadas abajo.",
  "chat.push.note.off":
    "Recibe una notificación cuando un amigo te escribe y no estás (dice quién, no qué), y noticias de los admins.",
  "chat.push.note.installFirst":
    "En iPhone y iPad, primero agrega el juego a tu pantalla de inicio (Compartir, luego Agregar a inicio) y actívalo ahí.",
  "chat.push.note.blocked":
    "Las notificaciones de este juego están bloqueadas en los ajustes de tu navegador.",
  "chat.push.stayOff": "Las notificaciones siguen apagadas.",
  "chat.push.onFailed":
    "No se pudieron activar las notificaciones. Intenta de nuevo.",
  "chat.push.offFailed":
    "No se pudieron desactivar las notificaciones. Intenta de nuevo.",
  "chat.push.first": "Primero activa las notificaciones.",
  "chat.push.newsFailed":
    "No se pudieron cambiar las noticias del juego. Intenta de nuevo.",
  "chat.back": "Todos los amigos",
  "chat.quickChat": "Chat rápido",
  "chat.input": "Mensaje",
  "chat.send": "Enviar",
  "chat.watching": "Viendo",
  "chat.mute": "Silenciar",
  "chat.block": "Bloquear",
  "chat.report": "Reportar",
  "chat.cancel": "Cancelar",
  "chat.muted": "{name} queda silenciado hasta que reinicies el juego.",
  "chat.report.ask":
    "¿Reportar este mensaje de {name}? Los últimos mensajes se envían con él.",
  "chat.report.sent": "Reporte enviado. Gracias: revisamos cada reporte.",
  "chat.report.failed": "No se pudo enviar el reporte. Intenta de nuevo.",
  "chat.friend.online": "{name}, en línea",
  "chat.friend.offline": "{name}, desconectado",
  "chat.friend.onlineNew": "{name}, en línea, {n} nuevos",
  "chat.friend.offlineNew": "{name}, desconectado, {n} nuevos",
  "chat.friend.away": "{name} está desconectado y no verá este mensaje.",
  "chat.empty.off": "El chat está apagado. Actívalo con el engrane de arriba.",
  "chat.empty.nowhere":
    "Invita a un amigo a un grupo, o entra a una sala, para chatear.",
  "chat.empty.loading": "Cargando a tus amigos…",
  "chat.empty.noFriends":
    "Agrega amigos desde Amigos, a la izquierda del Lobby, para escribirles aquí.",
  "chat.empty.team":
    "Solo tu equipo lee esto. Pónganse de acuerdo con sus luchadores aquí.",
  "chat.empty.room":
    "Ambos equipos leen Sala. Planeen sus elecciones en Equipo.",
  "chat.empty.none": "Aún no hay mensajes. ¡Saluda!",
  "chat.form.nobody": "Aún no hay con quién chatear.",
  "chat.form.chooseFriend": "Elige a un amigo.",
  "chat.form.quickOnly": "Por ahora solo chat rápido.",
  "chat.sendFailed": "No se envió. Intenta de nuevo.",
  "chat.battle.muteOthers": "Silenciar a otros",
  "chat.battle.othersMuted": "Otros silenciados",
  "chat.battle.mutePlayers": "Silenciar jugadores",
  "chat.battle.playersMuted": "Jugadores silenciados",
  "chat.time.yesterday": "Ayer {time}",

  // System mail (mailbox-view.ts): notices and gifts from the team.
  "chat.mail.tab": "Sistema",
  "chat.mail.from": "Del equipo",
  "chat.mail.left.days": "Quedan {n} d",
  "chat.mail.left.hours": "Quedan {n} h",
  "chat.mail.left.soon": "Termina en menos de 1 h",
  "chat.mail.gift": "Regalo",
  "chat.mail.claim": "Reclamar",
  "chat.mail.claimed": "Reclamado",
  "chat.mail.expired": "Caducado",
  "chat.mail.loading": "Revisando tu correo…",
  "chat.mail.empty":
    "Aún no hay correo. Aquí llegan los avisos y regalos del equipo.",
  "chat.mail.failed": "No se pudo cargar tu correo. Inténtalo en un rato.",
  "chat.mail.claimFailed": "No se pudo reclamar. Inténtalo otra vez.",
  "chat.mail.got": "¡Reclamado! {gift}",
  "chat.mail.got.coins": "+{n} monedas",
  "chat.mail.got.shards": "+{n} Fragmentos del Vacío",
  "chat.mail.got.item": "+1 objeto",
  "chat.mail.got.items": "+{n} objetos",
  "chat.mail.got.title": "+1 título",
  "chat.mail.got.titles": "+{n} títulos",
  "chat.mail.got.nothing": "¡Reclamado! Ya lo tenías todo.",
};

export default lines;
