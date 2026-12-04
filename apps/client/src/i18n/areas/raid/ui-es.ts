/** Spanish: every line of ui-en.ts, in the same order. */
import type { Lines } from "../../define";
import type { raidUi } from "./ui-en";

const lines: Lines<typeof raidUi> = {
  "raid.tab.party": "Grupo",
  "raid.tab.attacks": "Ataques",
  "raid.tab.rewards": "Premios",
  "raid.tab.guide": "Guía",
  "raid.filter.all": "Todos",
  "raid.filter.all.label": "Todos los jefes",
  "raid.filter.open": "Sin superar",
  "raid.filter.open.label": "Jefes que aún no has superado",
  "raid.filter.stars.1": "Jefes de una estrella",
  "raid.filter.stars.2": "Jefes de dos estrellas",
  "raid.filter.stars.3": "Jefes de tres estrellas",
  "raid.stars": "Dificultad {n} de 3",
  "raid.stars.one": "{n} estrella",
  "raid.stars.other": "{n} estrellas",
  "raid.card.soon": "Muy pronto",
  "raid.card.locked": "Supera a Cragmuff antes",
  "raid.card.clears.one": "{n} victoria",
  "raid.card.clears.other": "{n} victorias",
  "raid.card.new": "Nuevo",
  "raid.card.label": "{boss}, {stars}, {element}, {state}",
  "raid.card.state.locked": "bloqueado: supera a Cragmuff antes",
  "raid.card.state.soon": "muy pronto",
  "raid.card.state.new": "nuevo",
  "raid.card.tricks": "Luchadores con truco aquí",
  "raid.card.rewardsOf": "{earned} / {total} premios",
  "raid.card.rewards": "{total} premios",
  "raid.hall.title": "Raids",
  "raid.hall.kicker": "{n} jefes · solo o hasta {seats}",
  "raid.hall.kickerTotals":
    "{n} jefes · solo o hasta {seats} · {rewards} · {clears} victorias",
  "raid.hall.rewardTotal": "{earned}/{total} premios",
  "raid.hall.filters": "Filtrar jefes",
  "raid.hall.loading": "Cargando tus récords de raid…",
  "raid.hall.problem":
    "{problem} Las raids se pueden jugar igual; guardar premios necesita la actualización de la base de datos (migraciones 007–009) y el almacenamiento del servidor configurado.",
  "raid.hall.login": "Inicia sesión para guardar victorias y premios.",
  "raid.hall.bosses": "Jefes",
  "raid.hall.emptyTitle": "Ya superaste a todos los jefes de aquí",
  "raid.hall.emptyText": "Prueba otro filtro o repite tu favorito.",
  "raid.hall.showAll": "Ver todos",

  "raid.start": "Empezar raid",
  "raid.start.soon": "{boss} llega muy pronto.",
  "raid.start.locked": "Supera a Cragmuff una vez para desbloquear a {boss}.",
  "raid.start.inRoom": "Primero sal de tu sala actual.",
  "raid.start.notLeader": "Quien lidera el grupo empieza la raid.",
  "raid.start.soloRevive":
    "Solo tú · una autorreanimación · el jefe tiene algo menos de vida",
  "raid.start.soloNoRevive": "Solo tú · sin reanimar en ★★★",
  "raid.start.partySeats": "{n} de {seats} plazas · tu grupo entra contigo",
  "raid.start.room": "Una sala para hasta {seats} · invita a tus amigos ahí",
  "raid.play.label": "Cómo jugar la raid",
  "raid.play.solo": "Solo",
  "raid.play.soloLocked": "Sal de tu grupo para jugar solo",
  "raid.play.party": "En grupo",

  "raid.stage.howToWin": "Cómo ganar",
  "raid.seat.youLeader": "Tú · líder",
  "raid.seat.you": "Tú",
  "raid.seat.leader": "Líder",
  "raid.seat.member": "En tu grupo",
  "raid.seat.invite": "Invitar",
  "raid.seat.open": "Plaza libre",
  "raid.party.label": "Grupo de raid",
  "raid.party.invite": "Invitar",
  "raid.party.invited": "Invitado",
  "raid.party.inviteName": "Invitar a {name}",
  "raid.party.invitedName": "{name} invitado",
  "raid.party.loadingFriends": "Cargando a tus amigos…",
  "raid.party.noFriends": "Ninguno de tus amigos está conectado ahora.",
  "raid.party.friends": "Amigos",
  "raid.party.inviteFailed": "No se pudo enviar esta invitación.",
  "raid.picks.title": "Buenas opciones aquí",
  "raid.picks.note": "Luchadores con un truco contra {boss}",
  "raid.picks.line": "{skill}: {text}",
  "raid.picks.guideName": "{fighter} · {skill}",
  "raid.attacks.title": "Sus ataques",
  "raid.attacks.note": "Toca uno para ver cómo esquivarlo",
  "raid.attacks.label": "Ataques de {boss}",
  "raid.attacks.mini": "{name}: {summary}",
  "raid.attacks.howTo": "Cómo superarlo",
  "raid.rewards.soon":
    "Cada jefe trae sus propios títulos, aspecto, aura, entrada, marco y pose de victoria.",
  "raid.rewards.loading": "Cargando tu progreso…",
  "raid.rewards.login": "Inicia sesión para ver tu progreso.",
  "raid.rewards.earned": "{earned} de {total} conseguidos",
  "raid.rewards.wardrobe": "Vestidor",
  "raid.rewards.note":
    "Ponte lo que ganes en el Vestidor; se ve en todos tus luchadores. Solo apariencia, sin cambios de stats.",
  "raid.rewards.progress": "Progreso: {name}",
  "raid.rewards.check": "Conseguido",
  "raid.guide.soon": "Muy pronto.",
  "raid.guide.soonText":
    "Sus ataques y premios estarán disponibles cuando llegue.",
  "raid.guide.chapters": "Tres capítulos",
  "raid.guide.tricks": "Trucos de luchadores",
  "raid.guide.rules.revive":
    "Solo: una autorreanimación y el jefe con algo menos de vida. En equipo os reanimáis entre vosotros. Las raids nunca cambian tu ranking PvP.",
  "raid.guide.rules.noRevive":
    "Solo: sin reanimar contra un jefe ★★★, y el jefe con algo menos de vida. En equipo os reanimáis entre vosotros. Las raids nunca cambian tu ranking PvP.",

  "raid.preview.kicker": "Premio de raid · {boss}",
  "raid.preview.everyBoss": "Todos los jefes",
  "raid.preview.title": "Título",
  "raid.preview.what": "Qué es",
  "raid.preview.titleWhat": "Un título para lucir bajo tu nombre",
  "raid.preview.how": "Cómo se gana",
  "raid.preview.where": "Dónde se lleva",
  "raid.preview.whereTitle": "Tu perfil, cuando lo ganes",
  "raid.preview.whereLook":
    "El Vestidor, en todos los luchadores, cuando lo ganes",
  "raid.preview.earned": "Conseguido",
  "raid.preview.notYet": "Aún no conseguido",
  "raid.reward.titleName": "Título {name}",

  "raid.goal.first": "Primera victoria",
  "raid.goal.clears": "{n} victorias",
  "raid.goal.once": "Gana una vez",
  "raid.goal.times": "Gana {n} veces",
  "raid.goal.noDowns": "Gana sin que nadie caiga",
  "raid.goal.soloUnder": "Gana en solitario en menos de {time}",
  "raid.goal.soloNoDown": "Gana en solitario sin caer",
  "raid.goal.progress": "{n}/{max} victorias",
  "raid.goal.statPillars":
    "{n}/{max} choques contra pilares · cuentan victorias y derrotas",
  "raid.goal.statStrands": "{n}/{max} varadas · cuentan victorias y derrotas",
  "raid.goal.statRelights":
    "{n}/{max} faroles reavivados · cuentan victorias y derrotas",
  "raid.goal.statPairs":
    "{n}/{max} parejas de polaridad · cuentan victorias y derrotas",
  "raid.goal.statBraziers":
    "{n}/{max} braseros encendidos · cuentan victorias y derrotas",
  "raid.goal.statRelays":
    "{n}/{max} relevos de luz · cuentan victorias y derrotas",
  "raid.goal.statRunes":
    "{n}/{max} runas correctas · cuentan victorias y derrotas",
  "raid.goal.statRevives":
    "{n}/{max} reanimaciones · cuentan victorias y derrotas",
  "raid.goal.statLater": "Cuenta desde la próxima actualización de raids",
  "raid.goal.total": "{n}/{max} victorias sumando todos los jefes",
  "raid.next.title": "Tu próximo premio",
  "raid.next.open": "Abre las Raids para ver tu progreso.",
  "raid.next.loading": "Cargando tu progreso de premios…",
  "raid.next.milestone": "Tu próximo hito",
  "raid.next.allName": "Todos los premios por hitos conseguidos",
  "raid.next.allText":
    "Prueba con otro campeón, otro jefe o una victoria más rápida.",

  "raid.brief.kicker": "Raid de jefe · cooperativo",
  "raid.brief.name": "{boss} {trait}",
  "raid.brief.ascendant": "{boss} Ascendido",
  "raid.brief.instructions": "Instrucciones de la raid",
  "raid.brief.extra": "Tu luchador, equipo y modificadores",
  "raid.brief.signals":
    "Señales de equipo: {signals} (o usa los botones de la pantalla)",
  "raid.brief.meta.solo": "Tres fases · una pelea compartida · Solo",
  "raid.brief.meta.soloRevive":
    "Tres fases · una pelea compartida · Solo · una autorreanimación",
  "raid.brief.meta.team":
    "Tres fases · una pelea compartida · Equipo · ponte junto a quien caiga para reanimarle",
  "raid.brief.ready": "¡Listo!",
  "raid.brief.readyLabel": "Listo: empezar la raid",
  "raid.brief.waiting": "Esperando al equipo…",
  "raid.brief.waitingLabel": "Esperando al equipo",
  "raid.brief.loading": "Cargando la arena · {percent}%",
  "raid.brief.loadingLabel": "Cargando la arena",
  "raid.brief.goal": "Tu objetivo",
  "raid.brief.alive": "Sigue con vida",
  "raid.brief.tricks": "Trucos de campeones",
  "raid.brief.trick": "{who} · {fighter}",
  "raid.brief.you": "Tú",
  "raid.solo.noRevive": "Sin reanimar en solitario a ★★★ · un KO y se acaba",

  "raid.how.grumblecrag.goal":
    "Haz que el jefe choque contra un pilar y ataca su núcleo expuesto.",
  "raid.how.grumblecrag.1": "Provoca un choque con un pilar",
  "raid.how.grumblecrag.1.action":
    "Pon un pilar de piedra entre tú y el jefe. Esquiva de lado cuando se fije la ruta roja de la embestida.",
  "raid.how.grumblecrag.1.cue":
    "El jefe choca con el pilar y rompe su armadura.",
  "raid.how.grumblecrag.2": "Golpea el núcleo abierto",
  "raid.how.grumblecrag.2.action":
    "Usa tus habilidades más fuertes mientras se vea NÚCLEO ABIERTO.",
  "raid.how.grumblecrag.2.cue": "Guarda tu Definitiva para este momento.",
  "raid.how.grumblecrag.3.solo": "Repite la jugada",
  "raid.how.grumblecrag.3.team": "Ayudaos a sobrevivir",
  "raid.how.grumblecrag.3.action.solo":
    "Cuando vuelva su armadura, lleva la siguiente embestida a otro pilar.",
  "raid.how.grumblecrag.3.action.team":
    "Ponte junto a un compañero caído para reanimarle. Provoca otro choque cuando vuelva la armadura.",
  "raid.how.grumblecrag.3.cue": "Repite hasta derrotar al jefe.",
  "raid.how.grumblecrag.avoid":
    "Sal de las zonas rojas de ataque. Salta las ondas de choque del suelo.",
  "raid.how.tidewyrm.goal":
    "Atrae su zambullida a una isla para atacarle fuera del agua.",
  "raid.how.tidewyrm.1": "Lleva la onda a tierra",
  "raid.how.tidewyrm.1.action":
    "Cuando la onda de la zambullida te siga, sube a una isla. Bájate antes de que caiga.",
  "raid.how.tidewyrm.1.cue": "El jefe cae en la isla en vez de en el agua.",
  "raid.how.tidewyrm.2": "Ataca mientras está varado",
  "raid.how.tidewyrm.2.action":
    "Usa tus habilidades más fuertes mientras el jefe está atrapado en tierra.",
  "raid.how.tidewyrm.2.cue": "Apártate otra vez cuando vuelva al agua.",
  "raid.how.tidewyrm.3": "Sube a tierra en la Marea Alta",
  "raid.how.tidewyrm.3.action.solo":
    "Sube a una isla cuando empiece la Marea Alta. El suelo inundado hace daño.",
  "raid.how.tidewyrm.3.action.team":
    "Subid a las islas cuando empiece la Marea Alta. Repartid el espacio.",
  "raid.how.tidewyrm.3.cue.solo": "Quédate por encima del agua que sube.",
  "raid.how.tidewyrm.3.cue.team": "Máximo dos personas por isla.",
  "raid.how.tidewyrm.avoid.solo":
    "Salta las olas. ¿Atrapado en una burbuja? Pulsa ataque básico sin parar para escapar.",
  "raid.how.tidewyrm.avoid.team":
    "Salta las olas. Golpea tres veces la burbuja de un compañero atrapado para liberarle.",
  "raid.how.gloomshade.goal":
    "Mantén los faroles encendidos para encontrar y golpear al jefe real.",
  "raid.how.gloomshade.1": "Enciende un farol apagado",
  "raid.how.gloomshade.1.action":
    "Golpea dos veces un farol apagado con ataques básicos.",
  "raid.how.gloomshade.1.cue": "Aparece un círculo de luz a su alrededor.",
  "raid.how.gloomshade.2": "Busca la sombra",
  "raid.how.gloomshade.2.action":
    "Pelea dentro de la luz del farol. Solo el jefe real proyecta sombra.",
  "raid.how.gloomshade.2.cue":
    "Ataca al que tiene sombra. Las copias te maldicen.",
  "raid.how.gloomshade.3": "Límpiate las maldiciones",
  "raid.how.gloomshade.3.action.solo":
    "Quédate en la luz del farol para quitarte maldiciones. Reaviva los faroles cuando se apaguen.",
  "raid.how.gloomshade.3.action.team":
    "Quédate en la luz del farol para quitarte maldiciones. Aléjate del equipo mientras estés maldito.",
  "raid.how.gloomshade.3.cue":
    "Tus iconos de maldición desaparecen al recuperarte.",
  "raid.how.gloomshade.avoid":
    "Sal de las rutas de zarpazo y de las manos de sombra. Tres maldiciones te dejan Embrujado.",
  "raid.how.somnara.goal":
    "Lee la secuencia de runas y pisa las plataformas que coinciden, en orden.",
  "raid.how.somnara.1": "Lee el sueño",
  "raid.how.somnara.1.action.solo":
    "Eres el Soñador. Lee los símbolos de runa sobre la arena.",
  "raid.how.somnara.1.action.team":
    "El Soñador marcado ve la secuencia. Toca la barra de runas para compartir los símbolos.",
  "raid.how.somnara.1.cue":
    "Sigue los símbolos, no la posición de las plataformas.",
  "raid.how.somnara.2": "Pisa las plataformas correctas",
  "raid.how.somnara.2.action":
    "Pisa la plataforma de la primera runa y luego la siguiente. Sigue el orden mostrado.",
  "raid.how.somnara.2.cue": "Cada paso correcto avanza la secuencia.",
  "raid.how.somnara.3": "Ataca en la apertura",
  "raid.how.somnara.3.action":
    "Completa la secuencia y usa tus habilidades más fuertes mientras Snoozaku está expuesto.",
  "raid.how.somnara.3.cue": "Repite cuando aparezca un nuevo sueño.",
  "raid.how.somnara.avoid":
    "Salta los anillos, revienta las burbujas de sueño y sigue la Zona Tranquila móvil.",
  "raid.how.prismatail.goal":
    "Conecta el tragaluz con el corazón del jefe para romper su escudo.",
  "raid.how.prismatail.1": "Recoge la luz",
  "raid.how.prismatail.1.action":
    "Ponte cerca del tragaluz brillante a la izquierda de la arena. Tu luchador lleva la luz más allá.",
  "raid.how.prismatail.1.cue":
    "Un rayo dorado te alcanza cuando estás lo bastante cerca.",
  "raid.how.prismatail.2": "Apunta los espejos",
  "raid.how.prismatail.2.action":
    "Ponte cerca de un espejo. Usa Girar espejo para apuntar su flecha al siguiente poste y luego al corazón.",
  "raid.how.prismatail.2.cue":
    "Forma una cadena: tragaluz → tú → espejos → corazón.",
  "raid.how.prismatail.3": "Ataca cuando se abra el escudo",
  "raid.how.prismatail.3.action":
    "Usa tus habilidades más fuertes en cuanto aparezca CORAZÓN ABIERTO.",
  "raid.how.prismatail.3.cue": "Reconecta la luz cuando vuelva el escudo.",
  "raid.how.prismatail.avoid":
    "Abanico: sal de la cuña con el color y los puntos del emblema. Destello: mantén Apartar la vista hasta que pase.",
  "raid.how.emberwing.goal":
    "Enciende los tres braseros a la vez para derribar a Lumiwick.",
  "raid.how.emberwing.1": "Ponte en un brasero",
  "raid.how.emberwing.1.action":
    "Quédate dentro del círculo de un brasero 2 segundos.",
  "raid.how.emberwing.1.cue":
    "Ve al siguiente brasero cuando este se encienda.",
  "raid.how.emberwing.2": "Mantén los tres ardiendo",
  "raid.how.emberwing.2.action.solo":
    "Corre entre braseros antes de que se apague el primer fuego.",
  "raid.how.emberwing.2.action.team":
    "Separaos para que los tres braseros ardan a la vez.",
  "raid.how.emberwing.2.cue": "Los tres encendidos → Lumiwick cae.",
  "raid.how.emberwing.3": "Ataca el corazón expuesto",
  "raid.how.emberwing.3.action":
    "Usa tus habilidades más fuertes mientras Lumiwick está en el suelo.",
  "raid.how.emberwing.3.cue":
    "Cuando despegue, enciende otra vez los braseros.",
  "raid.how.emberwing.avoid.solo":
    "Esquiva de lado sus picados. Salta los anillos de fuego y evita el suelo en llamas.",
  "raid.how.emberwing.avoid.team":
    "Esquiva de lado sus picados. Salta los anillos de fuego y aleja las explosiones marcadas del equipo.",
  "raid.how.storm-twins.goal":
    "Baja las dos barras de vida a la par y derrota a ambos antes de que uno reviva.",
  "raid.how.storm-twins.1": "Equilibra las dos barras",
  "raid.how.storm-twins.1.action":
    "Cambia de objetivo a menudo. Toca Fizz o Crackle para elegir a quién atacas.",
  "raid.how.storm-twins.1.cue":
    "No dejes a uno sano mientras el otro está casi derrotado.",
  "raid.how.storm-twins.2": "Junta + con −",
  "raid.how.storm-twins.2.action.solo":
    "Cuando te toque un signo, pisa la plataforma con el signo contrario.",
  "raid.how.storm-twins.2.action.team":
    "Cuando salgan los signos, júntate con alguien de signo contrario antes de que acabe el tiempo.",
  "raid.how.storm-twins.2.cue":
    "Los signos contrarios se anulan. Los iguales, no.",
  "raid.how.storm-twins.3": "Remata rápido al que queda",
  "raid.how.storm-twins.3.action":
    "Cuando caiga uno, ve a por el otro y remátalo antes de que acabe la cuenta para revivir.",
  "raid.how.storm-twins.3.cue":
    "Si se acaba el tiempo, el gemelo caído vuelve.",
  "raid.how.storm-twins.avoid":
    "Aléjate del enlace de rayos. Sal de los círculos de explosión marcados.",

  "raid.art.opening": "APERTURA: ¡ATACA!",
  "raid.art.pillar": "PILAR",
  "raid.art.core": "NÚCLEO ABIERTO",
  "raid.art.reviving": "REANIMANDO",
  "raid.art.stranded": "VARADO",
  "raid.art.twoPerIsland": "DOS POR ISLA",
  "raid.art.popIt": "REVIÉNTALA: 3 GOLPES",
  "raid.art.twoHits": "DOS GOLPES",
  "raid.art.shadowReal": "SOMBRA = REAL",
  "raid.art.cleanse": "LA LUZ TE LIMPIA",
  "raid.art.dreamer": "SOLO LO VE EL SOÑADOR",
  "raid.art.inOrder": "PISA EN ORDEN",
  "raid.art.quiet": "SIGUE LA ZONA TRANQUILA",
  "raid.art.relay": "LUZ → ESPEJOS → CORAZÓN",
  "raid.art.nextPost": "SIGUIENTE POSTE",
  "raid.art.turnMirror": "USA GIRAR ESPEJO",
  "raid.art.glare": "APARTA LA VISTA",
  "raid.art.standInside": "QUÉDATE DENTRO · 1,5 s",
  "raid.art.allLit": "LOS TRES → AL SUELO",
  "raid.art.spread": "SEPARAOS ANTES DEL BOOM",
  "raid.art.twoBars": "DOS BARRAS DE VIDA",
  "raid.art.signs": "SIGNOS OPUESTOS SE ANULAN",
  "raid.art.finish": "REMATA ANTES DE QUE REVIVA",

  "raid.ping.stack": "Juntaos conmigo",
  "raid.ping.revive": "Reanímame",
  "raid.ping.bait": "Atráelo aquí",
  "raid.ping.bait.tidewyrm": "Isla aquí",
  "raid.ping.bait.storm-twins": "Foco aquí",
  "raid.ping.bait.emberwing": "Brasero aquí",
  "raid.ping.bait.prismatail": "Relevo aquí",
  "raid.ping.bait.somnara": "Runa aquí",
  "raid.ping.bait.gloomshade": "Ese es el real",
  "raid.rune.circle": "Círculo",
  "raid.rune.star": "Estrella",
  "raid.rune.moon": "Luna",
  "raid.rune.wave": "Ola",
  "raid.dream.awake": "Plataforma despierta: avisa",
  "raid.dream.lucid": "Pista lúcida",
  "raid.dream.revealed": "Sueño revelado",
  "raid.dream.half": "Tu mitad",
  "raid.dream.yours": "Tu sueño",
  "raid.dream.hidden": "oculta",
  "raid.dream.backwards": "Lee de derecha a izquierda",
  "raid.dream.backwardsList": "Lee de derecha a izquierda: {runes}",
  "raid.dream.seconds": "Quedan {n} segundos",
  "raid.dream.call": "avisa",
  "raid.dream.callGroup": "Avisa una runa a tu equipo",
  "raid.dream.callRune": "Avisar {rune} ({n})",
  "raid.prism.turn": "Girar espejo",
  "raid.prism.turnTitle": "Ataca el espejo cercano para girarlo 45°",
  "raid.prism.away": "Apartar vista",
  "raid.prism.awayTitle":
    "Mantén para apuntar lejos de Prismell durante el Destello",
  "raid.twins.choose": "Elige a qué gemelo apuntar",
  "raid.twins.aim":
    "Apuntando a {twin}. Toca otra vez para apuntar automáticamente.",
  "raid.twins.target": "Apuntar a {twin}",
  "raid.twins.targetSign": "Apuntar a {twin} {sign}",
  "raid.twins.defeated": "DERROTADO",
  "raid.twins.down": "CAÍDO",
  "raid.twins.revives": "REVIVE EN {n}s",
  "raid.twins.exposed": "NÚCLEO EXPUESTO",
  "raid.twins.health": "Vida de {twin}",
  "raid.twins.stagger": "Aturdimiento de {twin}",

  "raid.hud.gilded": "✦ {boss} DORADO",
  "raid.hud.exposed": "{title} · EXPUESTO",
  "raid.hud.furious": "{title} · FURIOSO",
  "raid.hud.phase": "Fase {n}/3",
  "raid.hud.phaseLabel": "Fase {n} de 3",
  "raid.hud.health": "Vida del jefe",
  "raid.hud.healthText": "{n}% de vida. Eliges ritos al 67% y al 33% de vida.",
  "raid.hud.elapsed": "Tiempo de raid",
  "raid.hud.stagger": "ATURDIMIENTO",
  "raid.hud.staggerOpen": "ATURDIDO · NÚCLEO EXPUESTO",
  "raid.hud.paperTorn": "PAPEL ROTO · CORAZÓN ABIERTO",
  "raid.hud.airborne": "EN EL AIRE · {n}/3 BRASEROS",
  "raid.hud.grounded": "EN EL SUELO · CORAZÓN EXPUESTO",
  "raid.hud.heartExposed": "CORAZÓN EXPUESTO",
  "raid.hud.relay": "RELEVO DE LUZ · CON ESCUDO",
  "raid.team.label": "Tu equipo",
  "raid.team.down": "{name}: caído, {n}% reanimado",
  "raid.team.health": "{name}: {n}% de vida",

  "raid.cue.you": "ti",
  "raid.cue.ally": "un aliado",
  "raid.cue.allyName": "Un aliado",
  "raid.cue.coreExposed": "¡Núcleo expuesto: suelta las Definitivas!",
  "raid.cue.furious": "¡{boss} se enfurece: ataques más rápidos y fuertes!",
  "raid.cue.fury": "¡La furia de {boss} crece ({n}/4)!",
  "raid.cue.twinRevives": "¡{twin} revive en {n}s: remata al otro gemelo!",
  "raid.cue.polarityPad": "¡Polaridad: pisa la plataforma del signo contrario!",
  "raid.cue.polarity": "¡Polaridad: ponte junto a un signo contrario!",
  "raid.cue.linkBeam":
    "¡Rayo Enlace: salta la cinta brillante; ojo con las curvas de cobre!",
  "raid.cue.chain": "¡Rayo en Cadena: separaos, a {distance}!",
  "raid.cue.twinRush": "¡Carga Gemela: sal de los dos carriles cruzados!",
  "raid.cue.thunderclap": "¡Trueno: salta el círculo marcado o sal de él!",
  "raid.cue.staticField": "¡Campo Estático: sal del círculo o sáltalo!",
  "raid.cue.twinStaggered": "¡{twin} aturdido: golpea su núcleo expuesto!",
  "raid.cue.twinsFinish":
    "Bájalos a los dos y remátalos juntos. Toca Fizz o Crackle para apuntar.",
  "raid.cue.twinsBalance":
    "Equilibra las dos barras. Los ritos llegan al 67% y al 33% de vida total.",
  "raid.cue.wingsBroken": "¡Alas rotas: el corazón sigue expuesto!",
  "raid.cue.grounded":
    "¡En el suelo: suelta las Definitivas! El fuego del suelo ha menguado.",
  "raid.cue.heatMark": "¡Marcas de Calor: aléjate de cada aliado marcado!",
  "raid.cue.diveLocked":
    "¡Picado fijado: apártate del carril y evita su estela de fuego!",
  "raid.cue.hotGust":
    "¡Ráfaga Ardiente: sal del cono o carga contra el viento!",
  "raid.cue.flameRing": "¡Anillo de Fuego: salta cuando te llegue el borde!",
  "raid.cue.emberRain": "¡Lluvia de Brasas: ponte entre los círculos marcados!",
  "raid.cue.fireSpreading":
    "¡El fuego se extiende: aléjate de las zonas que crecen!",
  "raid.cue.updraft":
    "¡Corriente Ascendente: braseros listos en {n}s. A tu puesto!",
  "raid.cue.airborne":
    "En el aire · {lit}/3 braseros encendidos · quédate en los anillos",
  "raid.cue.airborneGroundings":
    "En el aire · {lit}/3 braseros encendidos · quédate en los anillos · {n}/{max} derribos",
  "raid.cue.emberwing":
    "Esquiva los picados, salta los anillos de fuego y no pises el suelo en llamas.",
  "raid.cue.heartExposed": "¡Corazón expuesto: suelta las Definitivas!",
  "raid.cue.dazzled": "Deslumbrado: sigue moviéndote hasta ver bien.",
  "raid.cue.glare": "¡Destello: apunta lejos del jefe o mantén Apartar vista!",
  "raid.cue.fan":
    "¡Abanico {n} dispara: sal del color y los puntos que coinciden!",
  "raid.cue.halo": "¡El halo se cierra: pasa por el hueco turquesa!",
  "raid.cue.refraction": "¡Refracción: sal de los dos carriles marcados!",
  "raid.cue.lance": "¡Lanza fijada: apártate del carril fino!",
  "raid.cue.mirrors":
    "¡Los espejos parpadean: van a girar; prepárate para reorientarlos!",
  "raid.cue.splitLight": "¡Luz Dividida · {n}/2 rutas · juntadlas en {s}s!",
  "raid.cue.holdLight": "Mantén la ruta de luz: {n}/2s",
  "raid.cue.splitLightAll":
    "¡Luz Dividida: conecta las dos rutas en 3 segundos!",
  "raid.cue.relay":
    "Relevo tragaluz → jugador → espejos → corazón. Golpea los espejos para girarlos.",
  "raid.cue.chargeLocked": "¡Embestida fijada: despeja el carril!",
  "raid.cue.chargeYouTeach": "¡Vas tú: lleva la embestida contra un pilar!",
  "raid.cue.chargeYou": "¡Vas tú: atrae la embestida!",
  "raid.cue.chargeTeach":
    "¡Va a por {name}: lleva la embestida contra un pilar!",
  "raid.cue.charge": "¡Va a por {name}: atrae la embestida!",
  "raid.cue.avalancheYou":
    "¡Avalancha a por ti: sal del carril y no vuelvas a pisarlo!",
  "raid.cue.avalanche": "¡Avalancha: despeja el carril; se abre en magma!",
  "raid.cue.fissure": "¡El carril estalla: no pises la línea de magma!",
  "raid.cue.secondRing": "¡Segundo anillo: salta otra vez o sal!",
  "raid.cue.twinSlam": "¡Golpe Doble: salta el anillo 1 y luego el 2!",
  "raid.cue.secondSlam": "¡Segundo golpe: salta otra vez o sal del círculo!",
  "raid.cue.slamTeach": "¡Golpe al suelo: salta cuando se llene el anillo!",
  "raid.cue.slam": "¡Golpe: salta!",
  "raid.cue.debrisTeach": "¡Caen rocas: sal de los círculos marcados!",
  "raid.cue.debris": "¡Rocas: no pares de moverte!",
  "raid.cue.volleyTeach":
    "¡Lluvia de rocas: sal del cono o escóndete tras un pilar!",
  "raid.cue.volley": "¡Rocas: sal del cono!",
  "raid.cue.eruptionYou":
    "¡Las erupciones te persiguen: sigue corriendo, lejos de tu equipo!",
  "raid.cue.eruption": "¡Las erupciones persiguen a {name}: dejadle espacio!",
  "raid.cue.meteorLocked": "¡Meteorito fijado: sal del círculo!",
  "raid.cue.meteorWait": "¡Meteorito sobre ti: espera a que se fije y sal!",
  "raid.cue.meteorYou":
    "¡Meteorito sobre ti: reúne a tu equipo! ({n} compartiendo)",
  "raid.cue.meteor":
    "¡Meteorito sobre {name}: juntaos para repartirlo! ({n} compartiendo)",
  "raid.cue.ping": "¡{name}: {signal}!",
  "raid.cue.revive": "Reanima a {name}: ponte dentro de su anillo verde.",
  "raid.cue.stranded": "¡Varado: golpéalo mientras está en tierra!",
  "raid.cue.found": "¡Encontrado: golpea el núcleo brillante!",
  "raid.cue.armorBroken": "¡Armadura rota: golpea el núcleo brillante!",
  "raid.cue.bubbleTeam":
    "¡Atrapado en una burbuja: machaca ataque mientras tu equipo la revienta!",
  "raid.cue.bubbleSolo": "¡Atrapado en una burbuja: machaca ataque para salir!",
  "raid.cue.trapped":
    "¡{name} está atrapado: revienta la burbuja con tres golpes!",
  "raid.cue.highTideTeam": "¡Marea Alta: quedaos en una isla, dos por isla!",
  "raid.cue.highTide": "¡Marea Alta: quédate en una isla!",
  "raid.cue.undertowNow": "¡Resaca: sal disparado lejos del remolino!",
  "raid.cue.breakerNow":
    "¡Muro de Olas: quédate en un carril tranquilo o en una isla!",
  "raid.cue.highWaveNow": "¡Ola alta: a una isla!",
  "raid.cue.lowWaveNow": "¡Ola baja: sáltala!",
  "raid.cue.breaker":
    "¡Muro de Olas: métete en un carril tranquilo (o en una isla): no se puede saltar!",
  "raid.cue.geyserYou": "¡Géiseres bajo ti: apártate de lado de la línea!",
  "raid.cue.geyser": "¡Géiseres bajo {name}: sal de la línea!",
  "raid.cue.diveLockedYou": "¡Fijado: bájate ya!",
  "raid.cue.splash": "¡Viene el chapuzón: sal del anillo!",
  "raid.cue.rippleTeach": "¡La onda te sigue: llévala a una isla y bájate!",
  "raid.cue.rippleYou": "¡Onda sobre ti: llévala a una isla!",
  "raid.cue.ripple": "La onda sigue a {name}: dejadle sitio cerca de una isla.",
  "raid.cue.highWave": "¡Viene una ola alta: sube a una isla!",
  "raid.cue.lowWave": "¡Viene una ola baja: prepárate para saltar!",
  "raid.cue.bubblesTeach": "¡Burbujas: esquívalas o reviéntalas a golpes!",
  "raid.cue.bubbles": "¡Burbujas: esquívalas!",
  "raid.cue.rising": "¡El agua sube: a una isla!",
  "raid.cue.whirlpool": "¡Se forma un remolino: aléjate del centro!",
  "raid.cue.prisonYou": "¡Una burbuja se cierra sobre ti!",
  "raid.cue.prison": "¡Una burbuja se cierra sobre {name}!",
  "raid.cue.haunted": "¡Embrujado: ve a la luz de un farol para limpiarte!",
  "raid.cue.nightfall":
    "¡Anochecer: métete en un charco de luz de luna o de farol!",
  "raid.cue.pounceYou":
    "¡Salta a por ti: sal del círculo (el último salto es el real)!",
  "raid.cue.pounce": "¡Zarpazo Sombrío a por {name}: fuera de los círculos!",
  "raid.cue.handsFlip":
    "¡Manos Atrapadoras: las baldosas van a cambiar! Atento al parpadeo.",
  "raid.cue.hands": "¡Manos Atrapadoras: pisa una baldosa sin manos!",
  "raid.cue.pulseTeach":
    "¡Pulso de Pesadilla: salta cuando se llene el anillo (cada copia tiene uno)!",
  "raid.cue.pulse": "¡Pulso de Pesadilla: salta!",
  "raid.cue.lungeYou": "¡Embestida Sombría a por ti: apártate del carril!",
  "raid.cue.lunge": "¡Embestida Sombría a por {name}: fuera del carril!",
  "raid.cue.cursedTeam": "¡Maldito: aléjate de tu equipo y busca luz de farol!",
  "raid.cue.cursed": "¡Maldito: sigue moviéndote y busca luz de farol!",
  "raid.cue.snuff": "¡Un farol se está apagando!",
  "raid.cue.curseYou": "¡Una maldición va a por ti: busca luz de farol!",
  "raid.cue.curse": "¡Una maldición va a por {name}: separaos!",
  "raid.cue.split": "¡Se está dividiendo: mira cuál proyecta sombra en la luz!",
  "raid.cue.marked": "¡El real está marcado: golpéalo seis veces seguidas!",
  "raid.cue.findReal":
    "Busca al real: solo él proyecta sombra en la luz del farol. Las copias te maldicen.",
  "raid.cue.lanternOut":
    "Un farol se ha apagado: golpéalo dos veces para reavivarlo.",
  "raid.cue.asleep":
    "¡Dormido! Un compañero puede despertarte con un toque, sin hacerte daño.",
  "raid.cue.snore": "¡Ronquido Trueno: sigue la Zona Tranquila turquesa!",
  "raid.cue.tideSeer":
    "Solo tú lo ves: la plataforma {rune} sigue despierta. Avísala (1–4) ¡y corre!",
  "raid.cue.tideCalled":
    "¡{rune} avisada: sube a esa plataforma antes de la Marea Onírica!",
  "raid.cue.tideListen": "¡Marea Onírica: escucha el aviso de {name}!",
  "raid.cue.seer": "el Vidente",
  "raid.cue.stars":
    "¡Lluvia de Estrellas: ponte entre los puntos de la constelación!",
  "raid.cue.twinDream":
    "Sueño Doble: ves la mitad de las runas (las ? son de tu pareja). Avisa las tuyas por turnos ({step}/{length}).",
  "raid.cue.dreamer":
    "Eres el Soñador. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.dreamerBackwards":
    "Eres el Soñador: lee DE DERECHA A IZQUIERDA. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.dreamerFaded":
    "Eres el Soñador: el sueño se ha borrado, recuérdalo. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.dreamerBackwardsFaded":
    "Eres el Soñador: lee DE DERECHA A IZQUIERDA y el sueño se ha borrado, recuérdalo. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.revealed":
    "Sueño revelado. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.revealedBackwards":
    "Sueño revelado: lee DE DERECHA A IZQUIERDA. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.revealedFaded":
    "Sueño revelado: se ha borrado, recuérdalo. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.revealedBackwardsFaded":
    "Sueño revelado: lee DE DERECHA A IZQUIERDA y se ha borrado, recuérdalo. Avisa 1–4 y pisa las plataformas ({step}/{length}).",
  "raid.cue.runeCalled":
    "¡{rune} avisada: pisa esa plataforma de runa ({step}/{length})!",
  "raid.cue.listen":
    "Escucha las runas del Soñador y pisa las plataformas en orden.",
  "raid.cue.solved":
    "¡Sueño resuelto: golpea el corazón brillante de Snoozaku!",
  "raid.cue.lullaby":
    "¡Anillos de Nana: salta! Tres cargas de Modorra te dejan dormido.",
  "raid.cue.trunk": "¡Trompazo: sal del carril marcado!",
  "raid.cue.dreamBubbles": "Revienta las Burbujas de Sueño o déjalas atrás.",
  "raid.cue.eclipse":
    "¡Eclipse: sal de la lluvia de sol! La luz se abre en la ventana dorada.",
  "raid.cue.umbralAlone":
    "¡Prisma Umbrío sobre ti: ponte en la luz del tragaluz para limpiarlo!",
  "raid.cue.umbralYou":
    "¡Prisma Umbrío sobre ti: ponte un paso más allá de un compañero en la luz!",
  "raid.cue.umbral":
    "¡Prisma Umbrío sobre {name}: pásale la luz desde un paso de distancia!",
  "raid.cue.galeHold":
    "¡Vendaval Apagavelas: protege la llama! Quédate en el anillo: te resguarda.",
  "raid.cue.galeSomeone":
    "¡Vendaval Apagavelas: que alguien proteja esa llama! O sal del carril.",
  "raid.cue.gale": "¡Vendaval Apagavelas: sal del carril!",
  "raid.cue.wickSnap": "¡La mecha se rompe: sal de la Contrallama!",
  "raid.cue.wicksBoth": "¡Mechas Unidas: los dos anillos a la vez! {n}s",
  "raid.cue.wicksAll": "¡Mechas Unidas: los tres anillos a la vez! {n}s",
  "raid.cue.overload": "¡Sobrecarga: sal del anillo de {twin}!",
  "raid.cue.theTwin": "el gemelo",
  "raid.cue.shortHold":
    "¡Cortocircuito: aguanta en el rayo! {on}/{all} compartiendo · {n}s",
  "raid.cue.short":
    "¡Cortocircuito: poneos juntos en el rayo grueso! {on}/{all} encima · {n}s",
  "raid.cue.mirrorDone":
    "Carga Espejo: tu gemelo está descargado. Apártate · {n}s",
  "raid.cue.mirror":
    "Carga Espejo: eres {sign}, golpea a {twin} ({twinSign}) {hits}/{need} · {n}s",
  "raid.cue.mirrorFlip":
    "Carga Espejo: eres {sign}, golpea a {twin} ({twinSign}) {hits}/{need} · {n}s · cambia en {flip}s",

  "raid.rites.choose": "Elige {n} ritos",
  "raid.rites.label": "Elige {n} ritos, {picked} de {n} elegidos",
  "raid.rites.kicker": "{kicker} · Capítulo {n}",
  "raid.rites.timer": "Tiempo para elegir",
  "raid.rites.second": "segundo",
  "raid.rites.seconds": "segundos",
  "raid.rites.locked": "Ritos fijados · esperando al equipo",
  "raid.rites.team": "Ritos del equipo",
  "raid.rites.choosing": "Eligiendo ritos",
  "raid.rites.stillChoosing": "Eligiendo…",
  "raid.rites.chosen": "Elegido.",
  "raid.rites.details": "Detalles del rito",
  "raid.rites.close": "Cerrar detalles",
  "raid.rites.full": "Efectos completos de los ritos",
  "raid.rites.growth": "Por capítulo: {growth}",
  "raid.buff.shelter.unit": "daño · 3 s",
  "raid.buff.shelter.trigger": "Esquiva → protege aliados cerca",
  "raid.buff.sharing.unit": "carga de Definitiva / aliado",
  "raid.buff.sharing.trigger": "Coge energía → reparte carga",
  "raid.buff.core.unit": "daño · 1 vez/s",
  "raid.buff.core.trigger": "Golpea un núcleo expuesto",
  "raid.buff.rescue.unit": "vida al reanimar",
  "raid.buff.rescue.trigger": "Reanima a un aliado",
  "raid.buff.rescue.second": "velocidad al reanimar",
  "raid.buff.courage.unit": "daño",
  "raid.buff.courage.trigger": "Con menos del 50% de vida",
  "raid.buff.mending.unit": "vida curada a aliados",
  "raid.buff.mending.trigger": "Usa la Definitiva → cura aliados cerca",
  "raid.buff.grounded.value": "NO",
  "raid.buff.grounded.unit": "saltos de cadena",
  "raid.buff.grounded.trigger": "Polaridad errónea: daño normal",
  "raid.buff.fireproof.unit": "velocidad en braseros",
  "raid.buff.fireproof.trigger": "Resiste el fuego · enciende braseros antes",
  "raid.buff.fireproof.second": "daño del suelo",
  "raid.buff.polished.unit": "alcance de relevo (px)",
  "raid.buff.polished.trigger": "Lleva la luz del sol sin quemarte",
  "raid.buff.lucid.value": "1.ª",
  "raid.buff.lucid.unit": "runa revelada",
  "raid.buff.lucid.trigger": "Burbujas de Sueño: sin Modorra",
  "raid.buff.footing.unit": "velocidad en agua",
  "raid.buff.footing.trigger": "Las burbujas no te inmovilizan",
  "raid.buff.lamplighter.unit": "vida / segundo",
  "raid.buff.lamplighter.trigger": "1 golpe reaviva · curas en la luz",
  "raid.effect.transform": "Nuevo movimiento",
  "raid.effect.status": "Nuevo efecto",
  "raid.effect.damage": "Daño",
  "raid.effect.cooldown": "Recarga",
  "raid.effect.area": "Área",
  "raid.effect.reach": "Alcance y velocidad",
  "raid.effect.duration": "Dura más",
  "raid.effect.count": "Más disparos",
  "raid.effect.cast": "Lanzamiento rápido",
  "raid.effect.heal": "Curación",
  "raid.effect.knockback": "Empuje",
  "raid.effect.combo": "Bonus de combo",

  "raid.paused.title": "Un compañero se ha desconectado",
  "raid.paused.text": "La raid está en pausa mientras vuelve.",
  "raid.result.won": "¡{boss} derrotado!",
  "raid.result.lost.storm-twins": "La tormenta vuelve a formarse",
  "raid.result.lost.emberwing": "El cielo sigue ardiendo",
  "raid.result.lost.prismatail": "El corazón sigue protegido",
  "raid.result.lost.tidewyrm": "La marea sigue subiendo",
  "raid.result.lost.somnara": "El sueño sigue a la deriva",
  "raid.result.lost.gloomshade": "La noche continúa",
  "raid.result.lost.grumblecrag": "La montaña sigue en pie",
  "raid.result.soloAgain": "Mismo campeón y reto · elige ritos nuevos",
  "raid.result.teamAgain": "{n}/{all} listos · todos confirman para repetir",
  "raid.result.exit": "Volver al menú",
  "raid.result.change": "Cambiar",
  "raid.result.changeLabel": "Cambiar de campeón o de reto",
  "raid.result.waiting": "Esperando…",
  "raid.result.waitingLabel": "Esperando al equipo",
  "raid.result.again": "Repetir",
  "raid.result.saved": "✓ Premios guardados en tu cuenta.",
  "raid.result.unsaved":
    "No se pudo guardar esta victoria. Tu progreso de premios no se ha actualizado.",
  "raid.result.saving": "Guardando tus premios…",
  "raid.result.savedStats.grumblecrag":
    "✓ Progreso guardado: tus pilares y reanimaciones cuentan para títulos.",
  "raid.result.savedStats.tidewyrm":
    "✓ Progreso guardado: tus varadas y reanimaciones cuentan para títulos.",
  "raid.result.savedStats.gloomshade":
    "✓ Progreso guardado: tus faroles reavivados y reanimaciones cuentan para títulos.",
  "raid.result.savedStats.storm-twins":
    "✓ Progreso guardado: tus parejas de polaridad y reanimaciones cuentan para títulos.",
  "raid.result.savedStats.emberwing":
    "✓ Progreso guardado: tus braseros encendidos y reanimaciones cuentan para títulos.",
  "raid.result.savedStats.prismatail":
    "✓ Progreso guardado: tus relevos de luz y reanimaciones cuentan para títulos.",
  "raid.result.savedStats.somnara":
    "✓ Progreso guardado: tus runas correctas y reanimaciones cuentan para títulos.",
  "raid.result.clearTime": "Tiempo de victoria",
  "raid.result.survived": "Tiempo aguantado",
  "raid.result.revives": "Reanimaciones",
  "raid.result.downs": "Caídas",
  "raid.result.details": "Detalles de la raid",
  "raid.result.disconnected":
    "Un compañero está desconectado. Vuelve al Lobby para completar el grupo.",
  "raid.tip.storm-twins":
    "Baja las dos barras antes de rematar a ninguno. Junta signos de Polaridad opuestos y remata a los dos durante la cuenta atrás.",
  "raid.tip.emberwing":
    "Enciende los tres braseros a la vez para derribar a Lumiwick. En solitario las llamas duran más. Separaos con las Marcas de Calor y guarda las Definitivas para el corazón abierto.",
  "raid.tip.prismatail":
    "Ponte en el anillo del tragaluz, conecta con los postes espejo y golpea un espejo para girar su flecha. Guarda las Definitivas para el corazón abierto.",
  "raid.tip.somnara":
    "Avisa las runas y pisa sus plataformas en orden. Salta los anillos y revienta las Burbujas de Sueño antes de que tres cargas de Modorra te duerman.",
  "raid.tip.gloomshade.later":
    "Busca al que tiene sombra en la luz del farol y golpéalo seis veces seguidas para exponer su núcleo.",
  "raid.tip.gloomshade":
    "Reaviva los faroles apagados con dos golpes: su luz limpia maldiciones y muestra qué Inkpurr es el real.",
  "raid.tip.tidewyrm.later":
    "Guarda las Definitivas para cuando esté varado. Sube a una isla en cuanto brille la orilla del agua.",
  "raid.tip.tidewyrm":
    "Cuando la onda te siga, sube a una isla y bájate justo antes de que se fije.",
  "raid.tip.grumblecrag.later":
    "Guarda las Definitivas para el núcleo expuesto. Sal del círculo del golpe si tu salto está recargando.",
  "raid.tip.grumblecrag":
    "Intenta poner un pilar entre tú y el jefe, y esquiva cuando se fije la embestida.",
  "raid.tip.attack": "{attack}: {tip}",
  "raid.down.self": "Autorreanimación",
  "raid.down.reviving": "Reanimando",
  "raid.down.downed": "Caído",
  "raid.down.auto": "Reanimando automáticamente",
  "raid.down.crawl": "Arrástrate hacia un aliado para que te reanime",
  "raid.down.wait": "Esperando el resultado de la raid",
  "raid.down.hitBy": "Te dio {attack}",
  "raid.down.ring": "Fuera del anillo que se cierra",
  "raid.down.ringTip": "Quédate dentro del anillo que se encoge.",
  "raid.down.progress": "Progreso de reanimación",

  "raid.role.damage": "Puño de Hierro",
  "raid.role.revives": "Médico",
  "raid.role.grumblecrag": "Maestro del Cebo",
  "raid.role.tidewyrm": "Maestro de Varadas",
  "raid.role.gloomshade": "Guardián del Farol",
  "raid.role.storm-twins": "Pareja Perfecta",
  "raid.role.emberwing": "Portaantorchas",
  "raid.role.prismatail": "Guardián de la Luz",
  "raid.role.somnara": "Guía de Sueños",
  "raid.feature.grumblecrag": "Pilares",
  "raid.feature.tidewyrm": "Varadas",
  "raid.feature.gloomshade": "Faroles",
  "raid.feature.storm-twins": "Parejas",
  "raid.feature.emberwing": "Braseros",
  "raid.feature.prismatail": "Relevos",
  "raid.feature.somnara": "Runas",
  "raid.feature.title.grumblecrag": "Pilares rotos",
  "raid.feature.title.tidewyrm": "Varadas",
  "raid.feature.title.gloomshade": "Faroles reavivados",
  "raid.feature.title.storm-twins": "Parejas de polaridad",
  "raid.feature.title.emberwing": "Braseros encendidos",
  "raid.feature.title.prismatail": "Relevos de luz",
  "raid.feature.title.somnara": "Runas correctas",
  "raid.feature.note.grumblecrag":
    "Las reanimaciones cuentan para todos los que ayudaron. Los pilares cuentan para quien atrajo la embestida.",
  "raid.feature.note.tidewyrm":
    "Las reanimaciones cuentan para todos los que ayudaron. Las varadas cuentan para quien atrajo la zambullida.",
  "raid.feature.note.gloomshade":
    "Las reanimaciones cuentan para todos los que ayudaron. Los faroles cuentan para quien los encendió.",
  "raid.feature.note.storm-twins":
    "Las reanimaciones cuentan para todos los que ayudaron. Las parejas cuentan para todos los que anulan un signo opuesto (también la plataforma en solitario).",
  "raid.feature.note.emberwing":
    "Las reanimaciones cuentan para todos los que ayudaron. Los braseros cuentan para quien termina de encenderlos.",
  "raid.feature.note.prismatail":
    "Las reanimaciones cuentan para todos los que ayudaron. Los relevos cuentan para todos en una ruta de luz completa.",
  "raid.feature.note.somnara":
    "Las reanimaciones cuentan para todos los que ayudaron. Las runas cuentan para quien pisó la plataforma correcta con su luchador o su clon.",
  "raid.score.left": "Se fue",
  "raid.score.standIn": "Sustituto IA",
  "raid.score.best": "(mejor del equipo)",
  "raid.score.share": "{n}% del daño del equipo",
  "raid.score.you": "Tú",
  "raid.score.team": "{n} jugadores · {damage} de daño",
  "raid.score.solo": "Solo · {damage} de daño",
  "raid.score.title": "Aportes del equipo",
  "raid.score.raider": "Jugador",
  "raid.score.damage": "Daño",
  "raid.score.damageTitle": "Daño hecho",
  "raid.score.revives": "Rescates",
};
export default lines;
