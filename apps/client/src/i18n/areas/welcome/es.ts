/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { welcome } from "./en";

const lines: Lines<typeof welcome> = {
  "welcome.cancel": "Cancelar",
  "welcome.age.month": "Mes",
  "welcome.age.year": "Año",
  "welcome.age.cancel": "Cancelar",
  "welcome.age.continue": "Continuar",
  "welcome.tools.aria": "Opciones rápidas",
  "welcome.tools.menu": "MENÚ",
  "welcome.auth.login.title": "Qué bueno verte",
  "welcome.auth.login.lead": "Inicia sesión para volver a Elemental Plaza.",
  "welcome.auth.signup.title": "Crea tu cuenta",
  "welcome.auth.signup.lead":
    "Gratis. Tu nivel, skins y amigos te siguen a todos lados.",
  "welcome.auth.forgot.title": "Restablece tu contraseña",
  "welcome.auth.forgot.lead":
    "Escribe tu email y te mandamos un enlace de recuperación.",
  "welcome.auth.reset.title": "Elige una contraseña nueva",
  "welcome.auth.reset.lead": "Usa al menos 8 caracteres.",
  "welcome.auth.tabs": "Cuenta",
  "welcome.auth.login": "Iniciar sesión",
  "welcome.auth.signup": "Crear cuenta",
  "welcome.auth.displayName": "Nombre visible",
  "welcome.auth.displayName.placeholder": "Tu nombre",
  "welcome.auth.email": "Email",
  "welcome.auth.email.placeholder": "Tu email",
  "welcome.auth.password": "Contraseña",
  "welcome.auth.newPassword": "Contraseña nueva",
  "welcome.auth.password.placeholder": "Mín. 8",
  "welcome.auth.confirmPassword": "Repite contraseña",
  "welcome.auth.confirmPassword.placeholder": "Repite",
  "welcome.auth.showPassword": "Mostrar contraseña",
  "welcome.auth.hidePassword": "Ocultar contraseña",
  "welcome.auth.remember": "Recordarme",
  "welcome.auth.forgot": "¿Olvidaste tu contraseña?",
  "welcome.auth.forgot.submit": "Enviar enlace",
  "welcome.auth.reset.submit": "Cambiar contraseña",
  "welcome.auth.or": "o",
  "welcome.auth.guest": "Modo invitado",
  "welcome.auth.guest.placeholder": "Apodo",
  "welcome.auth.guest.aria": "Apodo de invitado (opcional)",
  "welcome.auth.guest.note":
    "Sin email. Guarda tu cuenta luego desde tu tarjeta de jugador para no perder tu progreso.",
  "welcome.auth.back": "← Volver a iniciar sesión",
  "welcome.auth.appleReveal": "¿Te registraste con Apple?",
  "welcome.auth.apple": "Continuar con Apple",
  "welcome.auth.google": "Continuar con Google",
  "welcome.auth.unavailable":
    "Ahora no se puede iniciar sesión. Intenta más tarde.",
  "welcome.auth.signingIn": "Iniciando sesión…",
  "welcome.auth.appleFailed": "No se pudo iniciar sesión con Apple.",
  "welcome.auth.googleFailed": "No se pudo iniciar sesión con Google.",
  "welcome.auth.guest.wait": "Preparando tu pase de invitado…",
  "welcome.auth.guest.off":
    "El modo invitado aún no está activo. Regístrate o inicia sesión.",
  "welcome.auth.mismatch": "Las contraseñas no coinciden.",
  "welcome.auth.nameNotAllowed": "Ese nombre no se permite. Elige otro, porfa.",
  "welcome.auth.wait": "Un momentito…",
  "welcome.auth.created": "Cuenta creada. Ya iniciaste sesión.",
  "welcome.auth.problem.wrong":
    "Email o contraseña incorrectos. Revísalos e inténtalo otra vez.",
  "welcome.auth.problem.inUse":
    "Ese email ya tiene una cuenta. Inicia sesión o usa otro.",
  "welcome.auth.problem.weak":
    "Muy fácil de adivinar. Hazla más larga o agrega números y símbolos.",
  "welcome.auth.problem.leaked":
    "Esa contraseña se filtró en internet y no es segura. Elige otra.",
  "welcome.auth.problem.samePassword":
    "Esa es la contraseña que ya tienes. Elige una nueva.",
  "welcome.auth.problem.email":
    "Ese email no sirve aquí. Revisa que esté bien escrito o usa otro.",
  "welcome.auth.problem.tries":
    "Demasiados intentos. Descansa unos minutos y prueba otra vez.",
  "welcome.auth.problem.emails":
    "Demasiados emails seguidos. Espera un rato y vuelve a intentarlo.",
  "welcome.auth.reset.needLink":
    "Primero abre el enlace de recuperación de tu email.",
  "welcome.auth.reset.done": "Contraseña actualizada.",
  "welcome.auth.profileFailed": "No se pudo cargar tu perfil.",
  "welcome.nav.shopCoins": "Tienda: {coins} monedas",
  "welcome.nav.shopUnlimited": "Tienda: monedas ilimitadas",
  "welcome.nav.shopYour": "Tienda: tus monedas",
  "welcome.nav.level": "Nv {level}",
  "welcome.nav.logout": "Cerrar sesión",
  "welcome.nav.signup": "Registrarse",
  "welcome.guestLogout.kicker": "Cuenta de invitado",
  "welcome.guestLogout.title": "¿Cerrar tu pase de invitado?",
  "welcome.guestLogout.text":
    "Las cuentas de invitado no se recuperan al cerrar sesión: perderías tus récords y títulos. Guarda tu cuenta con un email primero para conservarlos.",
  "welcome.guestLogout.save": "Guardar mi cuenta",
  "welcome.guestLogout.leave": "Cerrar sesión igual",
  "welcome.block.kicker": "Bloquear jugador",
  "welcome.block.title": "¿Bloquear a {name}?",
  "welcome.block.friends": "Amigos",
  "welcome.block.friendsWhat": "Sale de tu lista, y se borran sus solicitudes",
  "welcome.block.requests": "Solicitudes e invitaciones",
  "welcome.block.requestsWhat": "Ya no te puede mandar ninguna",
  "welcome.block.plaza": "la Plaza",
  "welcome.block.plazaWhat": "No lo vas a ver",
  "welcome.block.note":
    "No se le avisa. Puedes desbloquearlo en Amigos → Recientes.",
  "welcome.block.confirm": "Bloquear",
  "welcome.photo.needAccount": "Crea una cuenta para usar tu propia foto.",
  "welcome.photo.saveFailed": "No se pudo guardar esa foto.",
  "welcome.avatar.pick": "Elige un avatar de la galería.",
  "welcome.photoReport.kicker": "Reportar una foto",
  "welcome.photoReport.title": "¿Reportar la foto de {name}?",
  "welcome.photoReport.what": "Qué pasa",
  "welcome.photoReport.whatText":
    "Nuestro equipo la revisa. Las fotos que rompen las reglas se quitan.",
  "welcome.photoReport.confirm": "Reportar",
  "welcome.photoReport.done": "Gracias. La foto fue reportada.",
  "welcome.party.unavailable": "Los grupos no están disponibles.",
  "welcome.invites.unavailable": "Aquí no se puede invitar.",
  "welcome.raids.unavailable":
    "Tus récords de raids no cargaron y quizá veas jefes bloqueados. Sal y vuelve a entrar.",
  "welcome.fit.raidsFailed":
    "No se cargaron tus premios de raid. Cierra y vuelve a abrir para intentarlo.",
  "welcome.fit.shopFailed":
    "La persiana de la Tienda se atascó. Toca “Reintentar” y le damos otro empujón.",
  "welcome.journey.unavailable":
    "Tus niveles y tu temporada se perdieron en el camino. Toca “Reintentar” para traerlos.",
  "welcome.missions.unavailable":
    "Tus misiones vienen tarde. Toca “Reintentar” para apurarlas.",
  "welcome.accounts.unavailable": "Las cuentas no están disponibles.",
  "welcome.records.failed": "No se pudieron cargar tus récords.",
  "welcome.ranks.failed": "No se pudo cargar la clasificación.",
  "welcome.ranks.friendsFailed":
    "No se pudieron cargar los rangos de tus amigos.",
  "welcome.session.shop":
    "Tu sesión cambió. Vuelve a abrir la Tienda para seguir.",
  "welcome.session.journey": "Tu sesión cambió. Vuelve a abrir la Travesía.",
  "welcome.session.missions": "Tu sesión cambió. Vuelve a abrir Misiones.",
  "welcome.session.card": "Tu sesión cambió. Vuelve a abrir tu tarjeta.",
  "welcome.session.friendCard": "Tu sesión cambió. Vuelve a abrir la tarjeta.",
  "welcome.friends.now": "¡Ya son amigos!",
  "welcome.friends.already": "Ya son amigos.",
  "welcome.friends.sent": "Solicitud de amistad enviada.",
  "welcome.friends.sendFailed": "No se pudo enviar esa solicitud.",
  "welcome.friends.failed": "No se pudieron cargar tus amigos.",
  "welcome.friends.recentFailed":
    "No se pudieron cargar los jugadores recientes.",
  "welcome.friends.onlyFriends":
    "Solo los amigos pueden ver las partidas del otro.",
  "welcome.friends.incoming.one":
    "{name} quiere agregarte. Abre Amigos para responder.",
  "welcome.friends.incoming.other":
    "{count} jugadores quieren ser tus amigos. Abre Amigos para responder.",
  "welcome.report.needLogin": "Inicia sesión para reportar un problema.",
  "welcome.report.kicker": "Ayúdanos a arreglarlo",
  "welcome.report.title": "Reportar un problema",
  "welcome.report.player": "Reportar a {name}",
  "welcome.report.intro":
    "Cuéntale a los admins qué pasó. Tu pantalla actual se incluye sola.",
  "welcome.report.intro.player":
    "Cuéntale a los admins qué pasó. Tu pantalla actual y a quién reportas se incluyen solos.",
  "welcome.report.intro.room":
    "Cuéntale a los admins qué pasó. Tu pantalla actual y el código de sala {room} se incluyen solos.",
  "welcome.report.intro.playerRoom":
    "Cuéntale a los admins qué pasó. Tu pantalla actual, a quién reportas y el código de sala {room} se incluyen solos.",
  "welcome.report.kind": "¿Qué tipo de problema?",
  "welcome.report.category.bug": "Bug o falla",
  "welcome.report.category.player": "Conducta de un jugador",
  "welcome.report.category.account": "Cuenta o inicio de sesión",
  "welcome.report.category.other": "Otra cosa",
  "welcome.report.what": "¿Qué pasó?",
  "welcome.report.placeholder": "¿Qué estabas haciendo y qué salió mal?",
  "welcome.report.send": "Enviar reporte",
  "welcome.report.thanks": "¡Gracias! Tu reporte les llegó a los admins.",
  "welcome.report.failed": "No se pudo enviar el reporte.",
  "welcome.shards.gained":
    "+{got} Fragmentos del Vacío · {fighter} {have}/{need}",
  "welcome.shards.gainedOne":
    "+1 Fragmento del Vacío · {fighter} {have}/{need}",
  "welcome.shards.ready":
    "+{got} Fragmentos del Vacío · {fighter} {have}/{need}: Mítico listo para desbloquear",
  "welcome.rival.beat": "¡Venciste a un rival! [coins]+{coins} monedas[/coins]",
  "welcome.cup.points": "+{got} puntos de Copa · {points} este finde",
  "welcome.cup.prize":
    "Copa del Finde: #{place} · [coins]+{coins} monedas[/coins]",
  "welcome.cup.prizeShards":
    "Copa del Finde: #{place} · [coins]+{coins} monedas[/coins], +{shards} Fragmentos del Vacío",
  "welcome.cup.prizeChampion":
    "¡Ganaste la Copa del Finde! [coins]+{coins} monedas[/coins], +{shards} Fragmentos del Vacío y el marco de la Copa es tuyo",
  "welcome.bounty.claimed":
    "Recompensa cobrada: [coins]+{coins} monedas[/coins]",
  "welcome.bounty.onYou":
    "¡{wins} victorias seguidas! Hay recompensa por ti: [coins]{coins} monedas[/coins]",
  "welcome.guide.title": "Primeros pasos",
  "welcome.guide.kicker": "{count} de {total}",
  "welcome.guide.cardKicker": "Primeros pasos · {count} de {total}",
  "welcome.guide.allDone": "Todo listo",
  "welcome.guide.bot.title": "Juega tu primera partida",
  "welcome.guide.bot.hint":
    "Una partida cortita contra un bot Fácil. Muévete, esquiva y usa tus habilidades.",
  "welcome.guide.story.title": "Gana la primera etapa de la historia",
  "welcome.guide.story.hint":
    "Una nota se ha desafinado. Ve a averiguar de quién es.",
  "welcome.guide.raid.title": "Derrota a Cragmuff",
  "welcome.guide.raid.hint":
    "Tu primer jefe. Por tu cuenta está bien: tienes una autorreanimación.",
  "welcome.guide.wear.title": "Equipa tu primer premio",
  "welcome.guide.wear.hint":
    "Cragmuff te da una entrada. Póntela en el Vestidor.",
  "welcome.guide.lead":
    "Unos minutos para ver lo que trae el juego. Ve en el orden que prefieras y sáltate lo que quieras.",
  "welcome.guide.leadDone":
    "Todo listo: ya probaste todo lo que un jugador nuevo necesita. ¡A divertirse!",
  "welcome.guide.done": "Hecho",
  "welcome.guide.go": "Ir",
  "welcome.guide.goAria": "{step}: ir",
  "welcome.guide.opensAt": "Se abre en el nivel {level}",
  "welcome.guide.footDone": "{count} de {total} hechos",
  "welcome.guide.footHidden":
    "{count} de {total} hechos · guía oculta en el Lobby",
  "welcome.guide.hide": "Ocultar guía",
  "welcome.guide.show": "Mostrar en el Lobby",
  "welcome.guide.complete": "Primeros pasos completos. ¡A jugar!",
  "welcome.guide.progressToast": "Primeros pasos · {count} de {total} hechos",
  "welcome.tour.play.title": "Presiona JUGAR para pelear",
  "welcome.tour.play.text":
    "JUGAR abre todos los modos, Solo o con tu Grupo: Partida rápida, bots, salas, raids de jefe, la Spire y práctica.",
  "welcome.tour.rail.title": "Todo lo demás está aquí",
  "welcome.tour.rail.text":
    "Luchadores (cada kit y skin), Tienda, Misiones diarias, Rangos y Amigos. Los candados se abren al subir de nivel.",
  "welcome.tour.cards.title": "Tu siguiente paso",
  "welcome.tour.cards.text":
    "Primeros pasos te marca el siguiente paso. Luego esta estrella abre tu Travesía; con ×2, hoy tu XP vale doble.",
  "welcome.tour.fighter.title": "Tu luchador",
  "welcome.tour.fighter.text":
    "Las flechas cambian de luchador. Cada uno tiene su ataque básico, tres habilidades y una definitiva.",
  "welcome.tour.scenes.title": "Lobby y Plaza",
  "welcome.tour.scenes.text":
    "La Plaza es para pasear con otros jugadores, con misioncitas diarias que dan monedas.",
  "welcome.tour.menu.title": "Ajustes y ayuda",
  "welcome.tour.menu.text":
    "El engrane abre Ajustes. Su pestaña Ayuda tiene Cómo jugar, Controles y Primeros pasos; desde Cómo jugar puedes repetir este tour.",
  "welcome.tour.skip": "Saltar tour",
  "welcome.tour.back": "Atrás",
  "welcome.tour.next": "Siguiente",
  "welcome.tour.done": "Entendido",
  "welcome.help.title": "Cómo jugar",
  "welcome.help.topics": "Temas",
  "welcome.help.replayTour": "Repetir el tour del Lobby",
  "welcome.help.guide": "Primeros pasos",
  "welcome.help.basics": "Básico",
  "welcome.help.basics.lead":
    "Batallas en tiempo real entre luchadores elementales. Esta es toda la idea.",
  "welcome.help.win.title": "Gana la partida",
  "welcome.help.win.text":
    "Un duelo o un 2v2 es al mejor de {bestOf}: el primer lado en ganar {rounds} rondas se la lleva. En el todos contra todos gana quien llegue primero a {rounds} rondas, cueste las rondas que cueste. Una ronda dura hasta {minutes} minutos.",
  "welcome.help.play.title": "Presiona JUGAR",
  "welcome.help.play.text":
    "JUGAR inicia el modo de la barra de arriba. Partida rápida busca a otro jugador, o te ofrece un bot de práctica si no hay nadie.",
  "welcome.help.fighter.title": "Elige luchador",
  "welcome.help.fighter.text":
    "{count} luchadores, cada uno con ataque básico, tres habilidades y una definitiva. Cambia con las flechas del Lobby; Luchadores muestra cada kit y su combo.",
  "welcome.help.practise.title": "Practica primero",
  "welcome.help.practise.text":
    "Práctica solo te pone en una cancha con un blanco para probar cada habilidad. Vs IA Fácil es una primera partida real tranquilita.",
  "welcome.help.battle": "Combate",
  "welcome.help.battle.lead":
    "Lo que gana peleas. Todos los luchadores siguen estas reglas.",
  "welcome.help.attack.title": "No dejes de atacar",
  "welcome.help.attack.text":
    "Los ataques básicos no tienen enfriamiento. Cada uno que conecta le quita {seconds} s al enfriamiento de tus tres habilidades.",
  "welcome.help.ultimate.title": "Carga tu definitiva",
  "welcome.help.ultimate.text":
    "El medidor dorado se llena al hacer y recibir daño. Lleno, tu cuarta habilidad está lista. Perder una ronda te da ventaja para la siguiente.",
  "welcome.help.ex.title": "Potencia con EX",
  "welcome.help.ex.text":
    "Presiona la definitiva antes de que se llene para armar EX ({cost}% del medidor): tu siguiente habilidad pega {damage}% más fuerte y {radius}% más amplia.",
  "welcome.help.jump.title": "Impulso y salto",
  "welcome.help.jump.text":
    "El impulso (cada {seconds} s) esquiva disparos. Salta sobre las zonas brillantes del suelo.",
  "welcome.help.cover.title": "Cúbrete",
  "welcome.help.cover.text":
    "Los bloques de piedra frenan disparos, tuyos y suyos. Pelea alrededor de ellos.",
  "welcome.help.orbs.title": "Agarra los orbes",
  "welcome.help.orbs.text":
    "Aparecen orbes arriba y abajo de la cancha. El verde cura {heal}% de vida; el dorado da {energy} de carga de definitiva. En 1v1 sale uno a la vez; en 2v2 y todos contra todos, uno en cada punto.",
  "welcome.help.ring.title": "Quédate en el anillo",
  "welcome.help.ring.text":
    "En los últimos {seconds} segundos de una ronda, el círculo seguro se encoge al centro. Afuera pierdes vida.",
  "welcome.help.time.title": "Cuando se acaba el tiempo",
  "welcome.help.time.text":
    "Gana la ronda el lado con más vida. Un empate va a tiempo extra: todos pierden vida hasta que alguien cae.",
  "welcome.help.controls": "Controles",
  "welcome.help.controls.lead":
    "Tus controles en este dispositivo. Cambia para ver los demás.",
  "welcome.help.modes": "Modos",
  "welcome.help.modes.lead":
    "Todo lo que JUGAR puede iniciar. Elígelo en la barra sobre JUGAR.",
  "welcome.help.quick.title": "Partida rápida",
  "welcome.help.quick.text":
    "Un 1v1 contra otro jugador. Si nadie está buscando, te ofrecemos un bot para entrenar mientras esperas.",
  "welcome.help.bots.title": "Vs IA",
  "welcome.help.bots.text":
    "Bots Fácil, Normal o Difícil, al mejor de cinco. Tus dos primeras son más cortas: una ronda, luego al mejor de tres. Las partidas contra bots nunca cambian tu rango.",
  "welcome.help.rooms.title": "Salas privadas",
  "welcome.help.rooms.text":
    "1v1, Equipos 2v2 o Todos contra todos (3–4 jugadores). Comparte el código de sala; tus amigos pueden unirse o ver.",
  "welcome.help.raids.title": "Raids de jefe",
  "welcome.help.raids.text":
    "Únete en equipo (1–4 jugadores) contra un jefe gigante. Antes de pelear, cada uno elige {picks} de {offer} ritos. Quédate junto a un aliado caído para reanimarlo. Los jefes más fáciles le dan una autorreanimación a quien va por su cuenta.",
  "welcome.help.spire.title": "La Spire",
  "welcome.help.spire.text":
    "Una escalada, piso por piso, contra oleadas de Ecos y un jefe en la cima de cada zona. Elige una bendición tras cada piso; los pisos superados se guardan al instante.",
  "welcome.help.progress": "Progreso",
  "welcome.help.progress.lead":
    "Lo que ganas jugando. Los niveles nunca cambian las estadísticas de combate.",
  "welcome.help.level.title": "Nivel y XP",
  "welcome.help.level.text":
    "Partidas, raids y misiones dan XP. Los niveles desbloquean premios para lucir; la pelea sigue justa para todos.",
  "welcome.help.missions.title": "Misiones diarias",
  "welcome.help.missions.text":
    "Misiones nuevas cada día, pagadas en monedas y XP. Toca una misión para ver exactamente qué cuenta.",
  "welcome.help.journey.title": "Travesía",
  "welcome.help.journey.text":
    "El camino de la temporada: juega para subir sus tiers y desbloquear marcos y premios.",
  "welcome.help.ranks.title": "Rangos",
  "welcome.help.ranks.text":
    "Las partidas contra otros jugadores cambian tus puntos. Sube de Sprout a Legend: el título de cada rango es tuyo para siempre.",
  "welcome.help.shop.title": "Tienda y Vestidor",
  "welcome.help.shop.text":
    "Gasta monedas en skins y estilos. Ponte lo que tengas, premios de raid incluidos, en el Vestidor.",
  "welcome.help.social": "Plaza y amigos",
  "welcome.help.social.lead": "Jueguen juntos, o solo pasen el rato.",
  "welcome.help.plaza.title": "La Plaza",
  "welcome.help.plaza.text":
    "Pasea con otros jugadores, usa gestos y chatea. Plaza Hoy tiene misioncitas diarias (un gol, una vuelta, atrapar orbes que caen) que dan monedas.",
  "welcome.help.gifts.title": "Cajas de regalo",
  "welcome.help.gifts.text":
    "En la Plaza, toca el botón de regalo (T) para lanzar una caja: sus orbes son para los jugadores cerca de ti. Cada {every} que atrapan te dan {coins} monedas (hasta {daily} al día). Tienes {free} al día; las misiones y los peces raros dan más.",
  "welcome.help.catch.title": "Atrapa los orbes",
  "welcome.help.catch.text":
    "Pasa sobre los orbes de regalo de otros. Un orbe de moneda dorada da {coins} monedas ({daily} al día). Atrapa los {orbs} orbes de una Lluvia de Orbes para una caja de regalo gratis. Una rara caja arcoíris hace brillar a todos los que están cerca.",
  "welcome.help.friends.title": "Amigos y grupos",
  "welcome.help.friends.text":
    "Agrega amigos, mira quién está en línea e invítalos desde los lugares vacíos del Lobby. Un grupo juega y hace raids junto.",
  "welcome.help.chat.title": "Chat",
  "welcome.help.chat.text":
    "El botón de chat junto a tu perfil: habla con tu grupo, tu equipo, la sala o la Plaza, y manda mensajes a amigos.",
  "welcome.help.go.mode": "Elegir modo",
  "welcome.help.go.fighters": "Ver luchadores",
  "welcome.help.go.practice": "Práctica solo",
  "welcome.help.go.raids": "Abrir Raids",
  "welcome.help.go.spire": "Abrir la Spire",
  "welcome.help.go.missions": "Abrir Misiones",
  "welcome.help.go.journey": "Abrir Travesía",
  "welcome.help.go.ranks": "Abrir Rangos",
  "welcome.help.go.shop": "Abrir Tienda",
  "welcome.help.go.plaza": "Ir a la Plaza",
  "welcome.help.go.friends": "Abrir Amigos",
  "welcome.help.go.keys": "Cambiar teclas",
  "welcome.help.device": "Dispositivo",
  "welcome.help.device.touch": "Táctil",
  "welcome.help.device.keys": "Teclado",
  "welcome.help.device.pad": "Control",
  "welcome.help.touch.move": "Lado izquierdo",
  "welcome.help.touch.moveWhat":
    "Arrastra en cualquier parte de la mitad izquierda para moverte",
  "welcome.help.touch.attack": "Ataque",
  "welcome.help.touch.attackWhat":
    "El botón grande. Mantenlo para seguir atacando; apunta al enemigo más cercano",
  "welcome.help.touch.skills": "Habilidades",
  "welcome.help.touch.skillsWhat":
    "Los tres botones redondos; el cuarto, grande, es tu definitiva (o EX antes de llenarse)",
  "welcome.help.touch.dash": "Impulso · Salto",
  "welcome.help.touch.dashWhat": "Esquiva disparos · salta ataques del suelo",
  "welcome.help.touch.target": "Objetivo",
  "welcome.help.touch.targetWhat": "La mira elige a qué enemigo apuntar",
  "welcome.help.touch.settings": "Ajustes",
  "welcome.help.touch.settingsWhat":
    "El engrane: sonido, gráficos, controles y más",
  "welcome.help.keys.move": "Moverte · El mouse apunta",
  "welcome.help.keys.movePad": "Moverte · El stick derecho apunta",
  "welcome.help.keys.basic": "Ataque básico · mantén para seguir atacando",
  "welcome.help.keys.skills":
    "Habilidades · la última es tu definitiva (o EX antes de llenarse)",
  "welcome.help.keys.skillsPreview":
    "Habilidades · la última es tu definitiva (o EX antes de llenarse) · mantén para ver, suelta para lanzar",
  "welcome.help.keys.dash": "Impulso",
  "welcome.help.keys.jump": "Salto",
  "welcome.help.keys.settings": "Ajustes · cambia teclas en Controles",
  "welcome.controls.title": "Controles",
  "welcome.controls.heading": "A tu manera.",
  "welcome.controls.back": "Volver a Ajustes",
  "welcome.controls.touch": "Táctil",
  "welcome.controls.raidCourt": "Cancha completa en raids",
  "welcome.controls.raidCourtHint":
    "Las peleas de jefe muestran toda la cancha en vez de seguir a tu luchador. Los luchadores se ven más pequeños.",
  "welcome.controls.touchNote":
    "El joystick y los botones se ajustan solos a tu pantalla. Apuntas al rival más cercano; el botón de mira elige otro.",
  "welcome.controls.more": "Teclado, mouse y control",
  "welcome.controls.cast": "Lanzar habilidades",
  "welcome.controls.cast.preview": "Vista previa",
  "welcome.controls.cast.previewHint":
    "Mantén una tecla de habilidad para ver dónde cae; suelta para lanzar. Un toque rápido la lanza al instante.",
  "welcome.controls.cast.instant": "Instantáneo",
  "welcome.controls.cast.instantHint": "Se lanza en cuanto presionas la tecla.",
  "welcome.controls.assist": "Asistencia de mira (mouse)",
  "welcome.controls.assistHint":
    "Los ataques básicos se pegan a un rival cerca de tu cursor. Las habilidades van siempre justo donde apuntas.",
  "welcome.controls.bindingsAria": "Asignación de teclas",
  "welcome.controls.groupAria": "Teclas de {group}",
  "welcome.controls.group.movement": "Movimiento",
  "welcome.controls.group.combat": "Combate",
  "welcome.controls.head.action": "Acción",
  "welcome.controls.head.main": "Principal",
  "welcome.controls.head.backup": "Alterna",
  "welcome.controls.mainKeyAria": "{action}, tecla principal",
  "welcome.controls.backupKeyAria": "{action}, tecla alterna",
  "welcome.controls.action.up": "Arriba",
  "welcome.controls.action.left": "Izquierda",
  "welcome.controls.action.down": "Abajo",
  "welcome.controls.action.right": "Derecha",
  "welcome.controls.action.basic": "Ataque básico (mantener)",
  "welcome.controls.action.skill1": "Habilidad 1",
  "welcome.controls.action.skill2": "Habilidad 2",
  "welcome.controls.action.skill3": "Habilidad 3",
  "welcome.controls.action.skill4": "Definitiva (habilidad 4)",
  "welcome.controls.action.dash": "Impulso",
  "welcome.controls.action.jump": "Salto",
  "welcome.controls.bindingNote":
    "Haz clic en una casilla y presiona una tecla, o haz clic con el botón del mouse que quieras. Supr la borra, Esc cancela.",
  "welcome.controls.reset": "Restablecer",
  "welcome.controls.resetDone": "De vuelta a las teclas de siempre.",
  "welcome.controls.listening": "Presiona una tecla…",
  "welcome.controls.reserved": "{key} la usa el navegador. Elige otra tecla.",
  "welcome.controls.clearedMain": "{action}: tecla principal borrada.",
  "welcome.controls.clearedBackup": "{action}: tecla alterna borrada.",
  "welcome.controls.bound": "{key} ahora es {action}.",
  "welcome.controls.boundTaken":
    "{key} ahora es {action} (se la quitó a {from}).",
  "welcome.controls.pad": "Control",
  "welcome.controls.pad.connected": "Conectado",
  "welcome.controls.pad.waiting":
    "Conecta o empareja un control y presiona cualquier botón.",
  "welcome.controls.pad.menu": "Menú",
  "welcome.controls.pad.move": "Moverte",
  "welcome.controls.pad.aim":
    "Apuntar (al centro: apunta al rival más cercano)",

  "welcome.sent.kicker.signup": "Ya casi",
  "welcome.sent.kicker.reset": "Restablecer contraseña",
  "welcome.sent.kicker.change": "Email nuevo",
  "welcome.sent.kicker.save": "Guarda tu cuenta",
  "welcome.sent.kicker.unconfirmed": "Aún sin confirmar",
  "welcome.sent.title.signup": "Revisa tu email",
  "welcome.sent.title.reset": "Revisa tu email",
  "welcome.sent.title.change": "Confirma tu email nuevo",
  "welcome.sent.title.unconfirmed": "Primero confirma tu email",
  "welcome.sent.to.signup": "Enviamos un enlace de confirmación a",
  "welcome.sent.to.reset":
    "Si hay una cuenta con esta dirección, va un enlace para restablecer a",
  "welcome.sent.to.change": "Enviamos un enlace a",
  "welcome.sent.to.unconfirmed": "Tu cuenta espera el enlace que enviamos a",
  "welcome.sent.note.signup":
    "Tócalo para confirmar tu cuenta y luego inicia sesión. En un celular con la app, el enlace abre TussleTails.",
  "welcome.sent.note.reset": "Tócalo para elegir una contraseña nueva.",
  "welcome.sent.note.change":
    "Tócalo para terminar el cambio. Si tu dirección anterior también recibe uno, confirma los dos. Mientras, inicia sesión con tu email actual.",
  "welcome.sent.note.save":
    "Confírmalo y luego elige una contraseña con “¿Olvidaste tu contraseña?” en la pantalla de inicio. ¡Mientras, sigue jugando!",
  "welcome.sent.note.unconfirmed":
    "Toca el enlace de ese email y luego inicia sesión. ¿No lo encuentras? Te lo enviamos otra vez.",
  "welcome.sent.spam": "¿No está? Échale un ojo a spam o promociones.",
  "welcome.sent.resend": "Reenviar",
  "welcome.sent.resendIn": "Reenviar en {seconds} s",
  "welcome.sent.sending": "Enviando…",
  "welcome.sent.again": "¡Enviado otra vez! Revisa tu bandeja.",
  "welcome.sent.failed": "No se pudo enviar. Prueba en un ratito.",
  "welcome.sent.ok": "Entendido",
  "welcome.link.checking": "Revisando tu enlace…",
  "welcome.link.confirmed.kicker": "Email confirmado",
  "welcome.link.confirmed.title": "¡Ya estás dentro!",
  "welcome.link.confirmed.text":
    "Tu cuenta de TussleTails está lista. Nos vemos en la arena.",
  "welcome.link.changed.kicker": "Email cambiado",
  "welcome.link.changed.title": "¡Listo!",
  "welcome.link.changed.text":
    "Tu cuenta ya usa esta dirección. Inicia sesión con ella la próxima vez.",
  "welcome.link.halfway.kicker": "Cambio de email",
  "welcome.link.halfway.title": "Falta un enlace",
  "welcome.link.halfway.text":
    "Esta dirección ya está confirmada. Abre el enlace que enviamos a tu otra dirección para terminar el cambio.",
  "welcome.link.reset.kicker": "Restablecer contraseña",
  "welcome.link.reset.title": "Elige una contraseña nueva",
  "welcome.link.reset.save": "Guardar contraseña",
  "welcome.link.reset.short": "Que tenga al menos 8 caracteres.",
  "welcome.link.resetDone.kicker": "Contraseña cambiada",
  "welcome.link.resetDone.title": "¡Contraseña nueva guardada!",
  "welcome.link.resetDone.text": "Úsala la próxima vez que inicies sesión.",
  "welcome.link.expired.kicker": "Enlace caducado",
  "welcome.link.expired.title": "Este enlace caducó",
  "welcome.link.expired.text":
    "Los enlaces de email sirven una vez y por un rato. ¿Ya confirmaste? Solo inicia sesión. Si no, pide un enlace nuevo en el juego.",
  "welcome.link.failed.kicker": "Problema con el enlace",
  "welcome.link.failed.title": "No salió bien",
  "welcome.link.failed.text": "Revisa tu conexión y vuelve a intentarlo.",
  "welcome.link.app.login":
    "¿Juegas en la app? Vuelve a TussleTails e inicia sesión.",
  "welcome.link.app.newEmail":
    "¿Juegas en la app? Vuelve a TussleTails e inicia sesión con tu email nuevo.",
  "welcome.link.app.newPassword":
    "¿Juegas en la app? Vuelve a TussleTails e inicia sesión con tu contraseña nueva.",
  "welcome.link.play": "Jugar en la web",
  "welcome.link.retry": "Reintentar",
};
export default lines;
