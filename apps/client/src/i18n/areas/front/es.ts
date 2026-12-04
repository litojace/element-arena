/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { front } from "./en";

const lines: Lines<typeof front> = {
  "front.kicker": "Duelos de criaturas",
  "front.tap": "Toca para empezar",
  "front.click": "Haz clic para empezar",
  "front.connecting": "Conectando…",
  "front.tapHint": "Toca donde quieras",
  "front.clickHint": "Haz clic donde quieras o pulsa Enter",
  "front.who": "{name}, nivel {level}, con {how}. Cambiar de cuenta",
  "front.whoNew": "{name}, con {how}. Cambiar de cuenta",
  "front.how.email": "email",
  "front.how.guest": "pase de invitado",
  "front.switch": "Cambiar de cuenta",
  "front.version": "Versión {build}",
  "front.online": "Servidor en línea",
  "front.reaching": "Buscando el servidor…",
  "front.quick.support": "Soporte",
  "front.quick.repair": "Reparar",
  "front.replaced.title": "Jugando en otro dispositivo",
  "front.replaced.text":
    "Esta cuenta se abrió en otro dispositivo o pestaña. Solo puede haber una sesión de juego a la vez.",
  "front.replaced.note":
    "Si sigues aquí, el juego se pausa en el otro dispositivo.",
  "front.replaced.here": "Jugar aquí",
  "front.otherAccount": "Usar otra cuenta",
  "front.checking": "Revisando tu cuenta…",
  "front.connectingPlaza": "Conectando a Elemental Plaza…",
  "front.error":
    "No pudimos cargar tu perfil. Revisa tu conexión e inténtalo otra vez.",
  "front.retry": "Reintentar",
  "front.unavailable":
    "Iniciar sesión no está disponible ahora. Inténtalo más tarde.",
  "front.invite":
    "Te invitaron a la sala {room}. Inicia sesión o crea una cuenta para entrar.",
  "front.lead":
    "Dieciocho luchadores elementales. Una Plaza llena de vida. Tu próximo rival ya está aquí.",
  "front.guest.kicker": "Pase de invitado",
  "front.guest.title": "Estás jugando como invitado",
  "front.guest.ok.title": "Todo funciona",
  "front.guest.ok.text":
    "Partidas, raids, amigos, la tienda: juega todo ya mismo.",
  "front.guest.danger.title": "Guardado solo en este dispositivo",
  "front.guest.danger.text":
    "Si cierras sesión, borras la app o sus datos, o cambias de dispositivo, se pierde para siempre. Nadie puede recuperarlo, ni siquiera nosotros.",
  "front.guest.keep.title": "Guárdalo con un email",
  "front.guest.keep.text":
    "Añade uno en tu tarjeta de jugador cuando quieras. Tus récords, partidas, monedas, títulos y amigos se vienen contigo.",
  "front.guest.gotIt": "Entendido",
  "front.guest.save": "Guardar cuenta",
  "front.link.resetExpired":
    "Este enlace para restablecer la contraseña expiró o ya se usó. Usa “¿Olvidaste tu contraseña?” para pedir otro.",
  "front.link.resetFailed":
    "Ese enlace para restablecer la contraseña no funcionó. Usa “¿Olvidaste tu contraseña?” para pedir otro.",
  "front.link.signIn": "No se terminó de iniciar sesión. Inténtalo otra vez.",
  "front.link.emailExpired":
    "Este enlace del email expiró o ya se usó. Si ya confirmaste tu email, solo inicia sesión.",
  "front.link.emailFailed":
    "Ese enlace del email no funcionó. Inténtalo otra vez.",
};
export default lines;
