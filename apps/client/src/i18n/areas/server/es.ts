/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { server } from "./en";

const lines: Lines<typeof server> = {
  "server.any.tooMany": "Vas muy rápido. Tómatelo con calma.",
  "server.any.tooManyWait": "Vas muy rápido. Intenta de nuevo en un momento.",
  "server.any.tooManyAttempts":
    "Demasiados intentos. Intenta de nuevo en un ratito.",
  "server.any.tooManyAccount":
    "Demasiadas solicitudes a tu cuenta. Intenta de nuevo en un ratito.",
  "server.any.wentWrong": "Algo salió mal. Intenta de nuevo.",
  "server.any.busy":
    "El servidor está ocupado ahora mismo. Intenta de nuevo en un momento.",
  "server.any.arenaBusy": "La arena está llenísima. Intenta más tarde.",
  "server.any.refused": "Solicitud rechazada.",
  "server.any.invalid": "Solicitud no válida.",
  "server.any.accountFailed": "Falló el servicio de cuentas. Intenta de nuevo.",
  "server.any.tooLarge": "Eso pesa demasiado para enviarlo.",
  "server.any.tryAgain": "Intenta de nuevo.",
  "server.any.tryAgainMoment": "Intenta de nuevo en un momento.",
  "server.any.oneMoment": "Un momento…",
  "server.any.nothingHere": "Aquí no hay nada que hacer.",
  "server.any.matchFault":
    "Esta partida tuvo un error del servidor y se cerró. No se guardó ningún resultado.",
  "server.any.updating":
    "El servidor se está actualizando. Las partidas nuevas vuelven en un minuto más o menos.",
  "server.any.moving": "Hay una versión nueva del juego. Te estamos llevando…",

  "server.account.logIn": "Inicia sesión para jugar.",
  "server.account.expired": "Tu sesión expiró. Vuelve a iniciar sesión.",
  "server.account.suspended": "Esta cuenta del juego está suspendida.",
  "server.account.loginRequired": "Tienes que iniciar sesión.",
  "server.account.signIn": "Tienes que iniciar sesión.",
  "server.account.verify": "No se pudo verificar tu sesión.",
  "server.account.otherDevice": "Esta cuenta está jugando en otro dispositivo.",
  "server.account.appleKept":
    "No se pudo guardar el token de Iniciar sesión con Apple.",
  "server.account.appleOff":
    "Iniciar sesión con Apple no está disponible aquí.",
  "server.account.notApple": "Esta cuenta no inició sesión con Apple.",
  "server.account.appleRefused":
    "Apple no aceptó ese inicio de sesión. Vuelve a intentarlo.",
  "server.account.appleOther":
    "Ese inicio de sesión de Apple es de otra cuenta.",
  "server.account.photoType": "Usa una imagen WebP o JPEG de menos de 64 KB.",
  "server.account.photoRead": "No se pudo leer esa imagen.",
  "server.account.photoSave":
    "No se pudo guardar tu imagen. Intenta de nuevo en un momento.",
  "server.account.slot": "Ese objeto va en otra ranura.",
  "server.account.unknownItem": "Objeto desconocido.",
  "server.account.page": "Página no válida.",
  "server.account.player": "Jugador no válido.",
  "server.account.matchGone": "Esa partida ya no está disponible.",
  "server.account.raidSave": "No se pudieron guardar las recompensas del raid.",
  "server.account.spireSave": "No se pudo guardar tu avance en la Spire.",
  "server.account.spireOff": "Tu avance en la Spire no está disponible.",
  "server.account.plazaSave":
    "No se pudieron guardar las recompensas de la Plaza.",
  "server.account.coinsSave": "No se pudieron guardar las monedas y misiones.",

  "server.room.code": "Escribe el código de sala de seis caracteres.",
  "server.room.nameCode":
    "Escribe tu nombre y un código de sala de seis caracteres.",
  "server.room.leaveCurrent": "Sal primero de tu sala actual.",
  "server.room.leave": "Sal primero de tu sala.",
  "server.room.notFound":
    "No encontramos la sala. Revisa el código con tu amigo.",
  "server.room.watchersFull": "Esta sala ya tiene el máximo de espectadores.",
  "server.room.openSeat": "Primero abre una sala con un lugar libre.",
  "server.room.notOpen": "Esta sala ya no está abierta.",
  "server.room.openFirst": "Primero abre una sala.",
  "server.room.closed": "La sala se cerró.",
  "server.rooms.passwordLength": "Usa una contraseña de 4 a 16 caracteres.",
  "server.rooms.listModes":
    "Solo las salas 1v1, 2v2 y Todos contra todos pueden ir en la lista.",
  "server.rooms.passwordListed":
    "Solo las salas en la lista llevan contraseña.",
  "server.rooms.removed": "El anfitrión te sacó de esta sala.",
  "server.rooms.needsPassword": "Esta sala pide contraseña.",
  "server.rooms.wrongPassword": "Contraseña incorrecta. Prueba otra vez.",
  "server.rooms.locked": "Esta sala tiene candado.",
  "server.rooms.kickLobby": "Solo puedes sacar jugadores antes de la partida.",
  "server.rooms.kickHost": "Solo el anfitrión puede sacar jugadores.",
  "server.rooms.kickGone": "Ese jugador ya se fue.",
  "server.rooms.botsMode":
    "Los bots llenan salas 2v2 o Todos contra todos de la lista.",
  "server.rooms.botsHost": "Solo el anfitrión puede agregar bots.",
  "server.rooms.botsReady": "Primero todos en la sala tienen que estar listos.",
  "server.room.full": "Esta sala está llena.",
  "server.room.started": "Esta partida ya empezó.",
  "server.room.matchStarted": "La partida ya empezó.",
  "server.room.soloClosed": "No puedes unirte a una práctica solo.",
  "server.room.botClosed": "No puedes unirte a partidas contra bots.",
  "server.room.has": "Esta cuenta ya tiene una sala.",
  "server.room.hasReconnect":
    "Esta cuenta ya tiene una sala. Reconéctate o sal de esa sala primero.",
  "server.room.join": "Primero únete a una sala.",
  "server.room.expired": "La sala expiró.",
  "server.room.otherTab": "Esta sala está abierta en otra pestaña.",
  "server.room.connectionGone": "Esta conexión ya no está activa.",
  "server.room.connectionOther": "Esta conexión es de otra cuenta.",
  "server.room.session": "Sesión no válida.",
  "server.room.sessionActive": "Ya tienes una sesión activa.",
  "server.room.sessionOther": "Esta sesión de sala es de otra cuenta.",
  "server.room.sessionExpired":
    "Tu sesión expiró. Crea una sala o únete a una otra vez.",
  "server.room.connected": "Este jugador ya está conectado.",
  "server.room.name": "Usa un nombre de 1 a 20 caracteres.",
  "server.room.pick": "Elige un luchador y un nombre válidos.",
  "server.room.pickBot": "Elige un luchador, un nombre y una dificultad.",
  "server.room.pickFighter": "Elige un luchador válido.",
  "server.room.botLevel": "Elige la dificultad del bot.",
  "server.room.search": "Primero busca una partida.",
  "server.room.partyMode":
    "Con un grupo, elige una sala: 1v1, 2v2 o Todos contra todos.",
  "server.room.arcadeMode": "El evento arcade de esta semana es en 1v1 o 2v2.",
  "server.room.rouletteFfa": "Las salas de ruleta son de todos contra todos.",
  "server.room.rouletteJustUs":
    "Solo una sala privada de Ruleta se juega sin bots.",
  "server.room.arcadeChanged":
    "El evento arcade de la semana cambió. Vuelve a abrir el menú.",
  "server.room.practiceFighter":
    "Solo puedes cambiar de luchador en la Práctica solo.",
  "server.room.practiceReset": "Solo puedes reiniciar en la Práctica solo.",
  "server.room.practiceOptions": "Opciones de práctica no válidas.",
  "server.room.pickOff": "Ahora no se puede elegir luchador.",
  "server.room.teamLobby": "Los equipos solo se cambian en un lobby de 2v2.",
  "server.room.teamFull": "Ese equipo está lleno.",
  "server.room.shuffleLobby": "Los equipos solo se mezclan en un lobby de 2v2.",
  "server.room.shuffleHost": "Solo el anfitrión puede mezclar los equipos.",
  "server.room.changeInLobby": "Cambia de luchador en el lobby.",
  "server.room.refill": "Vuelve al lobby para completar el equipo.",
  "server.room.rematchAll":
    "Para la revancha tienen que seguir todos. Vuelve al lobby para llenar la sala.",
  "server.room.rematchBoth":
    "Para la revancha los dos tienen que estar conectados.",
  "server.room.finish": "Primero termina la partida.",
  "server.room.leaveToMenu": "Sal para volver al menú.",
  "server.room.streak": "No se pudo revisar tu racha.",
  "server.room.masteryTier": "Nivel de maestría desconocido.",
  "server.room.masteryLocked":
    "Ese nivel de maestría no está desbloqueado para este luchador.",
  "server.room.masteryCheck": "No se pudo revisar la maestría.",
  "server.room.upgrade": "Esa mejora no está en la oferta.",
  "server.room.matchInvalid": "Partida no válida.",
  "server.room.matchSave": "No se pudo guardar esta partida en tu historial.",

  "server.raid.host": "Solo el anfitrión del raid cambia el reto en el lobby.",
  "server.raid.challenge": "Elige un reto de raid válido.",
  "server.raid.pings": "Las marcas son para los raids.",
  "server.raid.pingWait": "Espera un momento antes de marcar otra vez.",
  "server.raid.notOpen": "Ese jefe todavía no está abierto para ti.",
  "server.raid.rune":
    "Solo el Soñador despierto puede anunciar una runa. Espera un poco antes de anunciar otra.",
  "server.raid.practice":
    "La práctica de jefes ya no está disponible. Recarga el juego.",
  "server.raid.spireSaved":
    "Para subir más allá de la zona 1 necesitas tu avance guardado.",
  "server.raid.weekOver":
    "Empezó una nueva semana. Sal y abre el nuevo desafío.",
  "server.raid.weeklySaved":
    "Difícil necesita tu avance guardado. Inténtalo de nuevo en un momento.",
  "server.raid.weeklyHard":
    "Todos deben superar el piso {floor} para jugar en Difícil.",

  // Story mode (apps/server/src/story/).
  "server.story.closed": "El modo historia aún no está abierto.",
  "server.story.notOut": "Esa etapa de la historia todavía no ha salido.",
  "server.story.locked": "Primero supera las etapas anteriores.",
  "server.story.update":
    "Actualiza la app para jugar esta etapa de la historia.",
  "server.story.noEncore": "Esta etapa no tiene Encore.",
  "server.story.encore": "Consigue las tres estrellas para jugar el Encore.",
  "server.story.again": "Vuelve a jugar la etapa desde la historia.",
  "server.story.choose":
    "Elige una etapa de la historia, un luchador y un nombre.",
  "server.story.unchecked":
    "Ahora no se pudo comprobar la historia. Inténtalo de nuevo.",
  "server.story.notReady": "Esta etapa de la historia aún no se puede jugar.",
  "server.achievements.notReady": "Los logros aún no están listos.",

  "server.friends.choose": "Elige a un amigo.",
  "server.friends.chooseInvite": "Elige a un amigo para invitar.",
  "server.friends.choosePlayer": "Elige a un jugador.",
  "server.friends.sent":
    "La invitación ya se envió. Dale un momento a tu amigo.",
  "server.friends.inviteLater": "Vuelve a invitar en un momento.",
  "server.friends.asked": "Ya le preguntaste. Dale un momento a tu amigo.",
  "server.friends.onlyInvite": "Solo puedes invitar a alguien de tus amigos.",
  "server.friends.onlyAsk": "Solo puedes preguntarle a alguien de tus amigos.",
  "server.friends.offline": "Tu amigo está desconectado.",
  "server.friends.inRoom": "Tu amigo ya está en una sala.",
  "server.friends.inRoomJoin": "Tu amigo está en una sala. Únete desde Amigos.",
  "server.friends.watching": "Tu amigo está viendo una partida.",
  "server.friends.check":
    "No se pudieron revisar tus amigos. Intenta de nuevo.",
  "server.friends.wentOffline": "{name} se desconectó.",
  "server.friends.nowInRoom": "{name} ya está en una sala.",
  "server.friends.requestExpired": "Esta solicitud expiró.",
  "server.party.leaveRoom": "Sal de tu sala para armar un grupo.",
  "server.party.leaveToJoin":
    "Sal de tu sala actual antes de unirte a un grupo.",
  "server.party.friendCant": "Tu amigo no puede unirse a este grupo.",
  "server.party.theyCant": "No puede unirse a este grupo.",
  "server.party.youCant": "No puedes unirte a este grupo.",
  "server.party.inviteOnly": "A ese grupo solo se entra con invitación.",
  "server.party.expired": "Esta invitación expiró.",
  "server.party.whoJoins": "Elige quién puede unirse.",
  "server.party.readyOrNot": "¿Listo o no?",
  "server.party.leaderStarts": "Solo el líder del grupo empieza el juego.",
  "server.party.invite": "Invita a un amigo.",
  "server.party.inviteFirst": "Primero invita a un amigo.",
  "server.party.ask": "Pregúntale a un amigo.",
  "server.party.full": "Ese grupo está lleno.",
  "server.party.max": "Un grupo tiene como máximo {count} jugadores.",
  "server.party.leaderOnly": "Solo el líder del grupo puede hacer eso.",
  "server.party.leaderRemoves":
    "Solo el líder del grupo puede sacar jugadores.",
  "server.party.notIn": "Ese jugador no está en tu grupo.",
  "server.party.reconnecting": "Se está reconectando. Intenta de nuevo pronto.",
  "server.party.already": "Ya estás en ese grupo.",
  "server.party.friendIn": "Tu amigo ya está en tu grupo.",
  "server.party.checkOn": "Ya hay una ronda de listos en marcha.",
  "server.party.checkOver": "La ronda de listos ya terminó.",
  "server.party.choosePlan": "Elige qué van a jugar.",
  "server.party.tooBig": "Tu grupo es demasiado grande para eso.",
  "server.party.notOpen": "Este grupo ya no está abierto.",
  "server.party.removed": "El líder te sacó de este grupo.",
  "server.party.botsFillRoom":
    "Los bots solo llenan la sala 2v2 o de todos contra todos de tu propio grupo.",

  "server.push.off": "Las notificaciones no están disponibles ahora.",
  "server.push.browser": "Este navegador no puede recibir notificaciones.",
  "server.push.onFailed":
    "No se pudieron activar las notificaciones. Intenta de nuevo.",
  "server.push.nothing": "No hay nada que cambiar.",
  "server.push.newsOff": "Las noticias del juego no están disponibles ahora.",
  "server.push.turnOn":
    "Primero activa las notificaciones en este dispositivo.",
  "server.push.newsFailed":
    "No se pudieron cambiar las noticias del juego. Intenta de nuevo.",
  "server.push.nothingOff": "No hay nada que desactivar.",
  "server.push.offFailed":
    "No se pudieron desactivar las notificaciones. Intenta de nuevo.",

  // The Keepers' notes at the Plaza's fountain.
  "server.notes.none": "Todavía no tienes esa nota.",
  "server.notes.away": "Toca tus notas junto a la fuente.",
  "server.notes.fast": "¡Calma, maestro! Deja que suenen un momento.",

  "server.chat.nobody": "Aquí no hay nadie con quien chatear.",
  "server.chat.sticker": "Todavía no tienes ese sticker.",
  "server.chat.mode": "Elige libre, rápido o apagado.",
  "server.chat.gone": "Ese mensaje ya no está.",
  "server.chat.own": "Ese mensaje es tuyo.",
  "server.chat.report": "No se pudo enviar el reporte.",
  "server.chat.notIn": "No estás en este chat.",
  "server.chat.quick": "Chat rápido desconocido.",
  "server.chat.callsPlayers": "Las señales son para quienes juegan.",
  "server.chat.wait": "Espera un momento.",
  "server.chat.paused":
    "Escribir en el chat está en pausa. Usa el chat rápido.",
  "server.chat.fast": "Estás mandando mensajes muy rápido.",
  "server.chat.repeat": "Eso ya lo dijiste.",
  "server.chat.reported":
    "Después de varios reportes no puedes escribir por un rato. El chat rápido sigue funcionando.",
  "server.chat.stopped":
    "Un admin pausó tu chat hasta las {until} UTC. El chat rápido sigue funcionando.",
  "server.chat.type": "Escribe un mensaje.",
  "server.chat.links": "No se pueden mandar enlaces en el chat.",
  "server.chat.contact":
    "No se pueden mandar correos ni números de teléfono en el chat.",
  "server.chat.settingOff": "El chat está apagado en tus ajustes.",
  "server.chat.guest": "Crea una cuenta para escribir en el chat.",
  "server.chat.quickOnly": "Tu chat está en solo chat rápido.",
  "server.chat.place": "Aquí puedes usar el chat rápido.",
  "server.chat.battle": "En la batalla usa el chat rápido.",
  "server.chat.callsBattles": "Las señales son para las batallas.",

  "server.plaza.leaveRoom": "Sal de tu sala antes de visitar la Plaza.",
  "server.plaza.fighter": "Primero elige un luchador.",
  "server.plaza.notIn": "No estás en la Plaza.",
  "server.plaza.pairEmote": "Elige un gesto en pareja.",
  "server.plaza.askElse": "Para ese, pregúntale a alguien más.",
  "server.plaza.busyMatch": "Está ocupado con la partida.",
  "server.plaza.cantAsk": "Ahora no se le puede preguntar.",
  "server.plaza.askWait": "Espera un momento antes de preguntar otra vez.",
  "server.plaza.closer": "Acércate un poquito más.",
  "server.plaza.answering": "Está respondiéndole a alguien más.",
  "server.plaza.leaving": "Ya va de salida.",
  "server.plaza.ended": "Esa invitación ya terminó.",
  "server.plaza.apart": "Se alejaron demasiado.",
  "server.plaza.emoteWait": "Espera un momento entre gestos.",
  "server.plaza.pond": "Primero acércate al estanque.",
  "server.plaza.lineOut": "Tu sedal ya está en el agua.",
  "server.plaza.noLine": "No hay sedal en el agua.",
  "server.plaza.tooSoon": "¡Muy pronto! El pez se fue nadando.",
  "server.plaza.tooLate": "¡Muy tarde! El pez se escapó.",
  "server.plaza.nothing": "No hay nada en el anzuelo.",
  "server.plaza.tangled": "Se enredó el sedal.",
  "server.plaza.snapped": "¡Se rompió el sedal!",
  "server.plaza.gotAway": "Se escapó.",
  "server.plaza.giftWait": "Espera un momento entre cajas de regalo.",
  "server.plaza.giftsGone": "Hoy ya no quedan cajas de regalo.",
  "server.plaza.giftsOff": "Ahora no se pueden lanzar cajas de regalo.",
  "server.plaza.photoSpot": "Primero párate en el Rincón de fotos.",
  "server.plaza.boba": "Primero acércate al camión de Volt Boba.",
  "server.plaza.bobaOn": "Tu turbo de boba sigue activo.",
  "server.plaza.bobaClosed": "Volt Boba está cerrado ahora mismo.",

  "server.db.coins": "No te alcanzan las monedas",
  "server.db.leaves": "No te alcanzan las Hojas Doradas",
  "server.db.loginRequired": "Tienes que iniciar sesión",
  "server.db.logInFirst": "Primero inicia sesión.",
  "server.db.notSignedIn": "No has iniciado sesión",
  "server.db.friendCode": "Nadie tiene ese código de amigo",
  "server.db.ownCode": "Ese es tu propio código de amigo",
  "server.db.pending": "Tienes demasiadas solicitudes de amistad pendientes",
  "server.db.requestGone": "Esa solicitud de amistad ya no está",
  "server.db.friendsMatches": "Solo los amigos pueden ver sus partidas.",
  "server.db.blocked": "Bloqueaste a este jugador. Desbloquéalo primero.",
  "server.db.blockSelf": "No puedes bloquearte.",
  "server.db.blockMany":
    "Ya bloqueaste a 500 jugadores. Desbloquea a alguien primero.",
  "server.db.owned": "Ya tienes esto",
  "server.db.notForSale": "Ese objeto no está a la venta",
  "server.db.priceChanged":
    "Ese precio ha cambiado. Échale otro vistazo antes de comprar.",
  "server.db.skinNotForSale": "Esa skin no está a la venta",
  "server.db.skinOther": "Esa skin es de otro luchador",
  "server.db.skinNotOwned": "No tienes esa skin",
  "server.db.notEarned": "Aún no ganaste ese cosmético",
  "server.db.colorsOwned": "Ya tienes estos colores para ese luchador",
  "server.db.shards":
    "Primero junta {count} Fragmentos del Vacío con este luchador",
  "server.db.mythic":
    "Prueba Mítica: primero gana 30 partidas o raids con este luchador",
  "server.db.awakening": "Esa etapa de Despertar aún no está desbloqueada",
  "server.db.sameName": "Ese ya es tu nombre.",
  "server.db.nameLength": "Un nombre tiene de 1 a 20 caracteres.",
  "server.db.nameLetter": "Usa al menos una letra o un número.",
  "server.db.nameBlocked": "Ese nombre no se permite. Elige otro.",
  "server.db.nameChars":
    "Ese nombre tiene caracteres que no se pueden mostrar.",
  "server.db.nameAgain": "Puedes volver a cambiar tu nombre el {date}.",
  "server.db.photoLarge": "Esa imagen pesa demasiado.",
  "server.db.photoType": "Usa una imagen WebP o JPEG.",
  "server.db.photoGuest": "Crea una cuenta para usar tu propia imagen.",
  "server.db.photoGone": "Esa imagen ya no está.",
  "server.db.photoOwn": "Esa es tu propia imagen.",
  "server.db.photoRemoved":
    "Quitamos tu última imagen. Puedes poner otra en unos días.",
  "server.db.avatar": "Elige un avatar de la galería.",
  "server.db.avatarFriend":
    "Primero consigue dos corazones de este campeón en la Historia.",
  "server.db.reports": "Demasiados reportes. Espera unos minutos.",
  "server.db.gift": "Ya tienes el regalo de hoy. Vuelve mañana.",
  "server.db.mailMissing": "Ese correo no está en tu buzón.",
  "server.db.mailExpired": "Este correo ya caducó.",
  "server.db.mailNoGift": "Este correo no trae regalo.",
  "server.db.mailClaimed": "Ya reclamaste este regalo.",
  "server.db.changes5": "Ya usaste los 5 cambios de misión gratis de hoy",
  "server.db.changes3": "Ya usaste los 3 cambios de misión gratis de hoy",
  "server.db.rerolled": "Hoy ya cambiaste una misión",
  "server.db.missionDone": "Esa misión ya está hecha",
  "server.db.noMission": "Hoy no hay otra misión",
  "server.db.petWake":
    "Primero despierta a esta mascota (su día gratis o un plan)",
  "server.db.petFreeDay": "Ya usaste este día gratis",
  "server.db.petAhead": "Eso es más de {days} días de poder por adelantado",
  "server.db.petSkin": "No tienes esa skin para esta mascota",
  "server.founder.deleteWarn":
    "Esta cuenta tiene el Pack Fundador. Si la borras, pierdes el pack y todo lo que trae para siempre, y la tienda no puede restaurarlo en otra cuenta.",
  "server.coins.deleteWarn":
    "Esta cuenta compró monedas. Se borran con ella y no se pueden restaurar ni pasar a otra cuenta.",
  "server.founder.notPack": "Eso no es el Pack Fundador.",
  "server.founder.refunded": "Esta compra fue reembolsada.",
  "server.founder.notLinked": "Esta compra no está vinculada a ninguna cuenta.",
  "server.founder.notSetUp":
    "Las compras aún no están configuradas en este servidor.",
  "server.founder.refused": "No pudimos verificar esta compra con la tienda.",
  "server.coins.testLimit":
    "Las compras de prueba llegan hasta 10 packs al día. Esta está a salvo: llegará la próxima vez que abras el juego después de la medianoche del Pacífico.",
  "server.founder.otherAccount":
    "Esta cuenta de la tienda ya compró el pack para otra cuenta del juego, así que está allí. Inicia sesión en esa cuenta y toca Restaurar compras.",
  "server.terms.changed": "Los términos cambiaron. Inténtalo de nuevo.",
};
export default lines;
