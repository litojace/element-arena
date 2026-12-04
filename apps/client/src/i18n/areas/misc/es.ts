/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { misc } from "./en";

const lines: Lines<typeof misc> = {
  "misc.pwa.updateNow": "Actualizar ya",
  "misc.pwa.later": "Luego",
  "misc.pwa.readyKicker": "Actualización lista",
  "misc.pwa.newVersion": "Nueva versión",
  "misc.pwa.takeoverNote":
    "Actualizar tarda unos segundos. Tus monedas y tu progreso se quedan.",
  "misc.pwa.updating": "Actualizando a la última versión de la arena…",
  "misc.pwa.accepted":
    "Actualización aceptada · se aplica al cerrar los menús y volver al vestíbulo o a la Plaza.",
  "misc.pwa.asking": "Nueva versión lista. Actualizar tarda unos segundos.",
  "misc.pwa.ready":
    "Actualización lista · puedes instalarla al cerrar los menús y volver al vestíbulo o a la Plaza.",
  "misc.pwa.afterPractice": "Actualizar tras la práctica",
  "misc.pwa.afterMatch": "Actualizar tras esta partida",
  "misc.pwa.installOff":
    "Ahora no se puede instalar la app. Jugar en el navegador sigue funcionando.",
  "misc.pwa.installed":
    "TussleTails instalado. Ábrelo desde tu pantalla de inicio.",
  "misc.pwa.noProblem":
    "Sin problema. Puedes añadirlo a tu pantalla de inicio cuando quieras.",
  "misc.pwa.blocked":
    "Este navegador bloqueó la pantalla completa. Mejor añade el juego a tu pantalla de inicio.",
  "misc.pwa.offline":
    "Estás sin conexión. Las batallas en vivo necesitan internet; el juego intentará reconectar.",

  "misc.fs.alreadyTitle": "Ya estás en pantalla completa",
  "misc.fs.already.phone":
    "TussleTails se abre desde tu pantalla de inicio, así que no hay barras del navegador estorbando. Gira el móvil en horizontal para verlo mejor.",
  "misc.fs.already.ipad":
    "TussleTails se abre desde tu pantalla de inicio, así que no hay barras del navegador estorbando. Gira el iPad en horizontal para verlo mejor.",
  "misc.fs.ipadNote":
    "La hora y la batería de arriba son de iPadOS, que las muestra en las apps de la pantalla de inicio; un juego web no puede ocultarlas. Si el juego se abre en una ventana, usa sus botones (arriba a la izquierda) para ponerlo en pantalla completa.",
  "misc.fs.openIn": "Abre esta página en {app}.",
  "misc.fs.apple.share":
    "Toca {share} (el cuadrado con una flecha; en iOS reciente puede estar en el botón {more}).",
  "misc.fs.apple.add": "Elige {add} y luego {confirm}.",
  "misc.fs.openGame":
    "Abre {app} desde tu pantalla de inicio y gira el móvil en horizontal.",
  "misc.fs.android.menu": "Toca el menú {menu} en la esquina de arriba.",
  "misc.fs.android.install": "Elige {install} (o {add}).",
  "misc.fs.desktop.install":
    "En Chrome o Edge, haz clic en el icono {install} al final de la barra de direcciones.",
  "misc.fs.desktop.key":
    "O pulsa {key} ({mac} en Mac) para poner el navegador en pantalla completa.",
  "misc.fs.ui.share": "Compartir",
  "misc.fs.ui.addHome": "Añadir a pantalla de inicio",
  "misc.fs.ui.add": "Añadir",
  "misc.fs.ui.installApp": "Instalar aplicación",
  "misc.fs.ui.addHomeAndroid": "Añadir a pantalla de inicio",
  "misc.fs.ui.install": "instalar",
  "misc.fs.addButton": "Añadir a inicio",
  "misc.fs.nowButton": "Pantalla completa ya",
  "misc.fs.title": "¿Pantalla completa?",
  "misc.fs.intro":
    "Añade TussleTails a tu pantalla de inicio. Se abrirá como una app, sin barra de direcciones ni botones del navegador ocupando sitio, y arrancará más rápido la próxima vez.",
  "misc.fs.oneTap": "Tu navegador lo hace con un toque:",
  "misc.fs.iphoneNote":
    "En iPhone, los navegadores solo ocultan sus barras en las apps de la pantalla de inicio, así que esta es la forma de jugar a pantalla completa.",
  "misc.fs.free":
    "Es gratis y no necesita nada más. Las batallas online siguen necesitando internet.",

  "misc.connect.connected": "Conectado",
  "misc.connect.waitingYou": "Esperando tu conexión",
  "misc.connect.pausedRetry": "Conexión en pausa. Inténtalo otra vez.",
  "misc.connect.waitingServer": "Esperando al servidor del juego",
  "misc.connect.entering": "Conectado. Entrando en la arena…",
  "misc.connect.aria": "Conectando con TussleTails",
  "misc.connect.opening": "Abriendo la arena…",
  "misc.connect.barAria": "Conexión con el servidor del juego",
  "misc.connect.tryAgain": "Reintentar",
  "misc.connect.connecting": "Conectando con el servidor del juego…",
  "misc.connect.waking":
    "El servidor se está despertando. Entrarás solo cuando esté listo.",
  "misc.connect.offline":
    "Estás sin conexión. Reconectaremos cuando vuelva internet.",
  "misc.connect.failed":
    "La conexión tarda más de lo normal. Revisa tu internet y vuelve a intentarlo.",
  "misc.connect.paused": "Conexión en pausa",
  "misc.connect.offlineTitle": "Estás sin conexión",
  "misc.connect.enteringArena": "Entrando en la arena…",
  "misc.connect.slow":
    "El servidor del juego tarda en conectar. Vuelve a intentarlo.",
  "misc.curtain.account": "Revisando tu cuenta…",
  "misc.curtain.profile": "Cargando tu perfil…",
  "misc.curtain.connecting": "Entrando en Elemental Plaza…",
  "misc.curtain.fighter": "Preparando a tu luchador…",
  "misc.curtain.lobby": "Preparando el vestíbulo…",

  "misc.drop.hidden":
    "Se perdió la conexión con el juego en segundo plano. Reconectando…",
  "misc.drop.offline": "Tu dispositivo perdió internet. Reconectando…",
  "misc.drop.timeout": "La conexión dejó de responder. Reconectando…",
  "misc.drop.dropped": "Se cayó la conexión de red. Reconectando…",
  "misc.renderer.restoring": "Restaurando la imagen de la arena…",
  "misc.renderer.reload": "Recargar y reconectar",

  "misc.invite.room": "Invitación a sala",
  "misc.invite.partyTitle": "Invitación al grupo",
  "misc.invite.waiting": "{n} esperando",
  "misc.invite.play": "{name} te invitó a jugar",
  "misc.invite.party": "{name} te invitó a su grupo",
  "misc.invite.partyOf": "{name} te invitó al grupo de {leader}",
  "misc.invite.partyNote": "Quedad juntos en el vestíbulo y a jugar",
  "misc.invite.joinParty": "Unirme al grupo",
  "misc.invite.joinRoom": "Entrar a la sala",
  "misc.invite.joining": "Entrando…",
  "misc.invite.leaveFirst": "Sal de tu sala actual antes de unirte.",
  "misc.invite.partyGone": "Ese grupo está lleno o ya no está abierto.",
  "misc.invite.roomGone":
    "Sala no disponible. Puede que esté llena o ya haya empezado.",
  "misc.invite.joinFailed":
    "No se pudo entrar. Revisa tu conexión y vuelve a intentarlo.",
  "misc.invite.readyTitle": "Ronda de listos",
  "misc.invite.seconds": "{n} s",
  "misc.invite.readyAsk": "{name} pregunta si estás listo para jugar",
  "misc.invite.readyNote": "Responde antes de que se acabe el tiempo",
  "misc.invite.notReady": "No listo",
  "misc.invite.ready": "Listo",
  "misc.invite.askTitle": "Solicitud para unirse",
  "misc.invite.ask": "{name} quiere unirse a tu grupo",
  "misc.invite.askNote": "Estará contigo en el vestíbulo",
  "misc.invite.accepting": "Aceptando…",

  "misc.rank.unrankedLabel": "Tu rango: sin clasificar",
  "misc.rank.placing": "Clasificatoria {n}/{of}",
  "misc.rank.placingLabel": "Partidas clasificatorias: {n} de {of} jugadas",
  "misc.rank.label": "Tu rango: {rank}",
  "misc.rank.labelShield": "Tu rango: {rank}. Escudo listo",
  "misc.rank.shieldHeld": "Tu escudo aguantó: sigues en {tier}.",
  "misc.rank.placed":
    "Ya tienes rango: {rank}. El título {tier} es tuyo para siempre.",
  "misc.rank.newTier": "¡Nuevo nivel: {tier}! Su título y un escudo son tuyos.",
  "misc.rank.newTierCoins":
    "¡Nuevo nivel: {tier}! Su título, {coins} monedas y un escudo son tuyos.",
  "misc.rank.up": "¡Subes de rango! Ahora eres {rank}.",

  "misc.share.lastStanding": "¡El último en pie!",
  "misc.share.victory": "Victoria {mine}–{best}",
  "misc.share.foughtHard": "Lo di todo {mine}–{best}",
  "misc.share.won":
    "Acabo de ganar {mine}–{best} contra {versus} en TussleTails. ¿Crees que puedes ganarme?",
  "misc.share.wonWith":
    "Acabo de ganar {mine}–{best} contra {versus} en TussleTails con {fighter}. ¿Crees que puedes ganarme?",
  "misc.share.lost":
    "Por poquito contra {versus} en TussleTails ({mine}–{best}). ¡Revancha!",
  "misc.share.you": "Tú",
  "misc.share.stats": "{dmg} daño · {kos} KO",
  "misc.share.statsRounds": "{rounds} rondas · {dmg} daño · {kos} KO",
  "misc.share.mvp": "{stats} · MVP",
  "misc.share.playFree": "Juega gratis · {site}",
  "misc.share.scan": "Escanea y juega",
  "misc.share.scanTop": "Escanea",
  "misc.share.scanBottom": "y juega",
  "misc.share.label": "El resultado de tu partida en imagen",
  "misc.share.close": "Cerrar",
  "misc.share.save": "Guardar imagen",
  "misc.share.share": "Compartir",
  "misc.share.failedSave":
    "Aquí no se abrió compartir. Guardar imagen se queda con la foto.",
  "misc.share.failedHold":
    "Aquí no se abrió compartir. Mantén pulsada la imagen para guardarla.",
  "misc.share.saved": "Guardada en tus descargas.",
  "misc.share.holdPhotos": "Mantén pulsada la imagen y elige {photos}.",
  "misc.share.ui.photos": "Guardar en Fotos",
  "misc.share.holdDownload": "O mantén pulsada la imagen para descargarla.",

  "misc.app.outTitle": "Hay una versión nueva",
  "misc.app.outText":
    "TussleTails {version} ya está en la App Store, con los luchadores, habilidades y arreglos más nuevos. Tus monedas y tu progreso se quedan.",
  "misc.app.update": "Actualizar",
  "misc.app.comingTitle": "Una actualización viene en camino",
  "misc.app.comingText":
    "El juego tiene habilidades nuevas que esta versión de la app aún no conoce. Puedes seguir jugando, pero no las verás en batalla. Pronto llega una versión nueva de la app.",
  "misc.beta.kicker": "Beta para iPhone",
  "misc.beta.title": "Juega como app",
  "misc.beta.text":
    "TussleTails para iPhone está en beta en TestFlight, la app de Apple para probar apps nuevas, con {places} plazas. Misma cuenta, mismo progreso: instala TestFlight desde la App Store y únete.",
  "misc.beta.join": "Unirme a la beta",
  "misc.beta.notNow": "Ahora no",

  "misc.appIcon.failed": "El icono de la app no cambió: {reason}.",
  "misc.appIcon.tryAgain": "inténtalo otra vez",

  "misc.xp.aria": "Experiencia ganada",
  "misc.xp.run": "{n} de esta partida",
  "misc.xp.firstWin": "{n} de bonus Primera victoria",
  "misc.xp.missions": "{n} de misiones diarias",
  "misc.xp.spark": "{n} de bonus Chispa diaria",
  "misc.xp.levelUp": "SUBES DE NIVEL · {before} → {after}",

  "misc.news.event": "Evento",
  "misc.news.warning": "Ojo",
  "misc.news.info": "Anuncio",
  "misc.news.ok": "OK",

  "misc.price.was": "antes",
  "misc.price.coins": "monedas",
  "misc.price.shards": "Fragmentos del Vacío",

  "misc.moved.room":
    "El juego pasó a su nueva versión: abre la sala o únete otra vez.",
  "misc.records.failed": "No se pudo guardar esta partida en tu historial.",
  "misc.gpu.off": "Este navegador no está usando la tarjeta gráfica",
  "misc.gpu.note":
    "{off}, así que el juego lo dibuja el procesador y puede ir a tirones con cualquier ajuste. En Edge: Configuración → Sistema y rendimiento → activa “Usar la aceleración de gráficos cuando esté disponible” y reinicia Edge (en Chrome: Configuración → Sistema). Si ya está activado, puede que el driver gráfico del ordenador necesite una actualización.",
  "misc.credits.title": "Créditos",
  "misc.credits.tagline":
    "Duelos de criaturas en tiempo real desde Elemental Plaza.",
  "misc.credits.world": "Criaturas y mundo",
  "misc.credits.worldText":
    "{n} criaturas originales, cada una un esqueleto vectorial articulado y sombreado con vistas de frente, espalda y lado, además de la Plaza y el coliseo.",
  "misc.credits.music": "Música",
  "misc.credits.musicText":
    "Música original tocada con grabaciones de instrumentos de {vcsl} y {vsco} (CC0, dominio público).",
  "misc.credits.built": "Hecho con",

  "misc.photo.pick": "Elige una foto (un archivo de imagen).",
  "misc.photo.big": "Esa foto pasa de 10 MB. Elige una más pequeña.",
  "misc.photo.open": "No se pudo abrir esa foto. Prueba con otra.",
  "misc.photo.small": "No se pudo hacer esa foto tan pequeña. Prueba con otra.",
};
export default lines;
