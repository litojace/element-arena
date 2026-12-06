/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { progress } from "./en";

const lines: Lines<typeof progress> = {
  "progress.time.dh": "{d} d {h} h",
  "progress.time.hm": "{h} h {m} min",
  "progress.time.m": "{m} min",
  "progress.pets.time.dh": "{d}d {h}h",
  "progress.pets.time.hm": "{h}h {m}m",
  "progress.pets.time.m": "{m}m",

  "progress.coinChip.unlimited": "Ilimitadas",
  "progress.coinChip.coins": "monedas",
  "progress.coinChip.title":
    "Monedas ilimitadas · Las compras no gastan monedas",

  "progress.missions.title": "Misiones",
  "progress.missions.kicker": "Diarias · nuevas en {time}",
  "progress.missions.tier.easy": "Fácil",
  "progress.missions.tier.medium": "Media",
  "progress.missions.tier.hard": "Difícil",
  "progress.missions.paid": "Pagada",
  "progress.missions.swap": "Cambiar por una misión en solitario: {mission}",
  "progress.missions.change": "Cambiar esta misión: {mission}",
  "progress.missions.howTo": "Cómo completarla: {mission}",
  "progress.missions.saveNote":
    "Termina la partida o el raid para guardar tu progreso. El modo de prueba en solitario no cuenta.",
  "progress.missions.rowLabel": "{mission}: {n} de {target}. Cómo completarla",
  "progress.missions.progress": "Progreso: {mission}",
  "progress.missions.withOthers": "En equipo",
  "progress.missions.streak": "Racha",
  "progress.missions.streakDays.one": "{n} día",
  "progress.missions.streakDays.other": "{n} días",
  "progress.missions.streakLabel":
    "{lit} de {days} días para el bono de racha de +{bonus}",
  "progress.missions.sum": "{count} hechas · las {total}: {price}",
  "progress.missions.sumAll": "{count} hechas · las {total} pagadas {price}",
  "progress.missions.changesLeft.one": "Te queda {n} cambio",
  "progress.missions.changesLeft.other": "Te quedan {n} cambios",
  "progress.missions.caps":
    "Monedas de hoy: raids superados {raids}/{raidCap} pagados, partidas contra jugadores {pvp}/{pvpCap} pagadas. Las partidas contra bots cuentan para misiones; solo pagan monedas cuando el bot sustituye a un rival en Partida rápida (+{win} por victoria, hasta {cap} victorias al día).",
  "progress.missions.pay":
    "Las monedas y la XP llegan en cuanto completas una misión. Completa las {total} cada día: el día {days} paga +{bonus}.",
  "progress.missions.payAllDone":
    "¡Todo listo por hoy, qué crack! Las monedas y la XP llegan en cuanto completas una misión. Completa las {total} cada día: el día {days} paga +{bonus}.",
  "progress.missions.changes.one":
    "{n} cambio de misión gratis al día; cambiar una misión reinicia su progreso.",
  "progress.missions.changes.other":
    "{n} cambios de misión gratis al día; cambiar una misión reinicia su progreso.",
  "progress.missions.together":
    "Una misión marcada En equipo necesita amigos: cámbiala por una que puedas hacer solito.",
  "progress.missions.tapHint": "Toca una misión para ver cómo completarla.",
  "progress.missions.empty.title": "Aún no hay misiones",
  "progress.missions.empty.text":
    "Las misiones de hoy llegan con la primera respuesta del servidor.",
  "progress.missions.loading.title": "Cargando misiones",
  "progress.missions.loading.text": "Un momentito…",
  "progress.missions.problem.title": "Las misiones no están disponibles",
  "progress.missions.guest.title": "Inicia sesión para tener misiones",
  "progress.missions.guest.text":
    "Inicia sesión y recibe {n} misiones diarias que pagan monedas.",
  "progress.missions.ready": "¡Nueva misión lista!",
  "progress.missions.failed": "Ups, no funcionó. Inténtalo otra vez.",

  "progress.gift.label": "Regalo diario",
  "progress.gift.kicker": "Regalo diario · Día {day} de {days}",
  "progress.gift.taken": "Recibido: {gift}",
  "progress.gift.tomorrow": "Mañana: {gift}",
  "progress.gift.today": "Hoy: {gift}",
  "progress.gift.comeBack": "Vuelve cada día por uno más grande.",
  "progress.gift.calendar": "Calendario",
  "progress.gift.claim": "Reclamar",

  "progress.mission.play-2": "Juega 2 partidas",
  "progress.mission.raid-1": "Supera cualquier raid",
  "progress.mission.skills-30": "Usa 30 habilidades",
  "progress.mission.ults-3": "Usa tu definitiva 3 veces",
  "progress.mission.win-1": "Gana una partida",
  "progress.mission.raid-play-1": "Termina un raid, ganes o pierdas",
  "progress.mission.minutes-10": "Juega 10 minutos",
  "progress.mission.pvp-wins-2": "Gana 2 partidas contra jugadores",
  "progress.mission.daily-1": "Supera un raid con Voltkit o Auralynx",
  "progress.mission.revives-3": "Ayuda a revivir a 3 aliados en raids",
  "progress.mission.earth-water": "Gana una partida con Terradon o Tidefin",
  "progress.mission.fire-light": "Gana una partida con Cindrake o Lumoth",
  "progress.mission.electric-aura": "Gana una partida con Voltkit o Auralynx",
  "progress.mission.psychic-shadow": "Gana una partida con Mystowl o Duskveil",
  "progress.mission.hard-bot": "Vence a un bot en Difícil",
  "progress.mission.bot-wins-3": "Gana 3 partidas contra bots",
  "progress.mission.raids-2": "Supera 2 raids",
  "progress.mission.raid-solo-1": "Supera un raid tú solito",
  "progress.mission.ults-8": "Usa tu definitiva 8 veces",
  "progress.mission.raid-party": "Supera un raid con un amigo",
  "progress.mission.raid-p3": "Supera 2 raids tú solito",
  "progress.mission.raid-flawless": "Supera un raid sin que nadie caiga",
  "progress.mission.teams-unharmed": "Gana un 2v2 sin que te noqueen",
  "progress.mission.feat-1": "Completa una hazaña de jefe",
  "progress.mission.pvp-wins-5": "Gana 5 partidas contra jugadores",
  "progress.mission.hard-bots-3": "Vence a 3 bots en Difícil",
  "progress.mission.raids-3": "Supera 3 raids",
  "progress.mission.raid-solo-p2": "Supera 2 raids sin que nadie caiga",
  "progress.mission.minutes-30": "Juega 30 minutos",
  "progress.mission.ffa-win": "Gana un todos contra todos",

  "progress.missionHelp.or": "{a} o {b}",
  "progress.missionHelp.unknown":
    "Cumple el objetivo de esta tarjeta en una partida o un raid terminado.",
  "progress.missionHelp.play":
    "Termina partidas contra bots u otros jugadores. Cuentan victorias y derrotas. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos. Los raids no cuentan para esta misión.",
  "progress.missionHelp.wins":
    "Gana una partida completa contra un bot u otros jugadores. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos. Superar un raid no cuenta como victoria.",
  "progress.missionHelp.pvp-wins":
    "Gana partidas completas contra otros jugadores en una sala sin bots. Deben durar al menos 20 segundos; las victorias contra bots y los raids superados no cuentan.",
  "progress.missionHelp.skill-uses":
    "Activa las habilidades 1–4 en partidas o raids. Cada lanzamiento exitoso, definitivas incluidas, se suma entre varias partidas. Los ataques básicos no cuentan.",
  "progress.missionHelp.ults":
    "Llena tu medidor de definitiva y activa la habilidad 4 en una partida o raid. Repite en varias partidas o raids hasta llegar a la meta. Las habilidades EX no cuentan como definitivas.",
  "progress.missionHelp.raid-clear":
    "Elige Raid de jefe y derrota a un jefe. Cuentan los raids en solitario y en grupo. Las derrotas no cuentan.",
  "progress.missionHelp.raid-clear.as":
    "Elige Raid de jefe con {champions} y derrota a un jefe. Cuentan los raids en solitario y en grupo. Las derrotas no cuentan.",
  "progress.missionHelp.revives":
    "Juega un raid con aliados. Quédate cerca de un aliado caído para llenar su barra de reanimación. Cada reanimación completada en la que ayudaste cuenta, aunque otro aliado también ayude. Revivirte tú solo en solitario no cuenta.",
  "progress.missionHelp.raid-peril3":
    "Elige Raid de jefe y derrota al jefe. Cuentan los raids en solitario o en grupo.",
  "progress.missionHelp.raid-flawless":
    "Derrota a un jefe de raid sin que nadie del grupo caiga en toda la partida. Puedes hacerlo en solitario. Recibir daño está bien; que te revivan no recupera la partida perfecta.",
  "progress.missionHelp.feat":
    "Gana un raid cumpliendo la hazaña especial de ese jefe. Los retos de abajo se completan en una sola partida.",
  "progress.missionHelp.hard-bot-win":
    "En la pantalla principal elige Difícil como dificultad del bot, luego elige pelear contra un bot de IA y gana la partida completa. Las partidas terminadas cuentan sin importar su duración. Los bots en Fácil y Normal no cuentan.",
  "progress.missionHelp.wins-with":
    "Elige a {champions} y gana una partida contra un bot u otros jugadores. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos. Los raids superados no cuentan.",
  "progress.missionHelp.teams-unharmed":
    "Gana una partida completa de 2v2 por equipos sin que noqueen a tu luchador en ninguna ronda. Tu compañero sí puede caer. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos.",
  "progress.missionHelp.bot-wins":
    "Elige pelear contra un bot de IA y gana partidas completas en cualquier dificultad. Las partidas terminadas cuentan sin importar su duración. Las victorias contra jugadores no cuentan para esta misión.",
  "progress.missionHelp.minutes":
    "Termina partidas o raids. El tiempo de combate se suma entre partidas terminadas, incluidos los segundos sueltos de partidas cortas; el progreso muestra minutos completos. El tiempo en menús no cuenta. No necesitas llegar a la meta en una sola partida.",
  "progress.missionHelp.raid-play":
    "Termina un raid derrotando al jefe o llegando a una derrota. Una derrota debe durar al menos 20 segundos para contar. Salirte antes no cuenta.",
  "progress.missionHelp.raid-solo":
    "Empieza un Raid de jefe con solo tú en el grupo y derrota al jefe. Superar un raid con otro jugador no cuenta como en solitario.",
  "progress.missionHelp.raid-solo-p2":
    "Empieza un Raid de jefe con solo tú en el grupo y derrota al jefe.",
  "progress.missionHelp.raid-party":
    "Crea una sala de Raid de jefe, invita a alguien de tu lista de Amigos y derroten juntos al jefe.",
  "progress.missionHelp.ffa-wins":
    "Elige Todos contra todos, juega contra otros jugadores sin bots y gana la partida completa. Debe durar al menos 20 segundos. Las victorias en duelo y 2v2 no cuentan.",

  "progress.journey.title": "Travesía",
  "progress.journey.kicker": "Temporada · {season}",
  "progress.journey.sections": "Secciones de la Travesía",
  "progress.journey.tab.season": "Temporada",
  "progress.journey.tab.levels": "Niveles",
  "progress.journey.tab.arcade": "Arcade semanal",
  "progress.journey.spark": "Chispa diaria",
  "progress.journey.spark.usedUp": "Agotada",
  "progress.journey.spark.left": "quedan hoy a ×2 · se renueva en {time}",
  "progress.journey.spark.spent": "por hoy · se renueva en {time}",
  "progress.journey.ring.level": "Nivel",
  "progress.journey.ring.label": "Nivel {level}, {percent}% para el siguiente",
  "progress.journey.tierCount": "Tier {tier} / {tiers}",
  "progress.journey.tierProgress": "Progreso de tier de temporada",
  "progress.journey.allTiers": "Los {tiers} tiers conseguidos",
  "progress.journey.toTier": "{into} / {need} XP al {next}",
  "progress.journey.endsIn": "Acaba en {time}",
  "progress.journey.nextAdventure": "Lo que sigue",
  "progress.journey.maxLevel": "Nivel máximo",
  "progress.journey.playerLevelProgress": "Progreso del nivel {level}",
  "progress.journey.nextMilestone": "Siguiente hito · Nivel {level} · {names}",
  "progress.journey.allMilestones":
    "Todos los hitos conseguidos. Las temporadas siguen trayendo premios.",
  "progress.journey.tier.earned": "conseguido",
  "progress.journey.tier.next": "siguiente",
  "progress.journey.tier.coinsLabel": "Tier {tier}: {coins} monedas, {state}",
  "progress.journey.tier.coins": "+{coins}",
  "progress.journey.tier.itemLabel": "Tier {tier}: {name}, {state}",
  "progress.journey.slot.frame": "Marco",
  "progress.journey.slot.aura": "Aura",
  "progress.journey.slot.skin": "Colores",
  "progress.journey.slot.victory": "Final",
  "progress.journey.slot.entrance": "Entrada",
  "progress.journey.goal.paid": "Pagado · +{xp} XP de temporada",
  "progress.journey.goal.xp": "+{xp} XP de temporada",
  "progress.journey.goal.play": "Termina 5 partidas o intentos de raid",
  "progress.journey.goal.skills": "Usa 50 habilidades",
  "progress.journey.goal.raids": "Supera 2 raids",
  "progress.journey.goal.arcade": "Termina 3 partidas del arcade semanal",
  "progress.journey.titleName": "Título: {title}",
  "progress.journey.level": "Nivel {level}",
  "progress.journey.levelRoad": "Camino de niveles",
  "progress.journey.coinsEveryLevel": "+{coins} monedas por nivel",
  "progress.journey.levelStep": "Nivel {level} → {next}",
  "progress.journey.max": "Máx.",
  "progress.journey.levelProgress": "Progreso del nivel {level}",
  "progress.journey.allLevelRewards": "Todos los premios de nivel son tuyos.",
  "progress.journey.seasonRoad": "Camino de temporada",
  "progress.journey.seasonRoadNote":
    "{tiers} tiers · {cosmetics} cosméticos · cada tier paga {coins} monedas",
  "progress.journey.seasonRoadLabel":
    "Camino de temporada, tier {tier} de {tiers}",
  "progress.journey.weeklyGoals": "Metas semanales",
  "progress.journey.goalXpEach": "+{xp} XP cada una",
  "progress.journey.resetsIn": "Se reinicia en {time}",
  "progress.journey.seasonNote":
    "Toda la XP que ganas en tu cuenta también avanza esta temporada. Los premios llegan solitos; los cosméticos que ganas son tuyos para siempre. Los repetidos de un tema que regresa pagan 100 monedas extra.",
  "progress.journey.prize.earned": "✓ Conseguido",
  "progress.journey.prize.title": "Título",
  "progress.journey.prize.reward": "Premio",
  "progress.journey.milestonesTo": "{n} hitos hasta el nivel {max}",
  "progress.journey.levelRewards": "Premios de nivel",
  "progress.journey.howToEarn": "Cómo ganar XP",
  "progress.journey.earn.xp":
    "Partida contra jugadores: {win} XP si ganas, {loss} si pierdes ({ffa} si pierdes un todos contra todos tras ganar una ronda). Partidas contra IA: {bot} XP. Raids superados: {one} / {two} / {three} XP según las estrellas del jefe, la mitad después de tus primeros {full} del día. Los intentos de raid dan {phase} XP por fase alcanzada. Las misiones diarias suman 50 XP. Chispa diaria: los primeros {spark} XP que ganes cada día cuentan doble.",
  "progress.journey.earn.rules":
    "Los resultados piden al menos 20 segundos de juego y participación. Las prácticas y partidas abandonadas no dan XP. Los premios llegan solitos.",
  "progress.journey.levelsNote":
    "Cada nivel da 30 monedas, y 100 monedas del nivel 50 al {max}. Los hitos traen cosméticos y títulos. Tu nivel nunca cambia tus stats de combate.",
  "progress.journey.arcade.kicker": "El arcade de esta semana",
  "progress.journey.arcade.motto.crown-chase": "Ve por la corona",
  "progress.journey.arcade.motto.meteor-mayhem": "Ojo al cielo",
  "progress.journey.arcade.motto.ultimate-overload": "Suelta tu definitiva",
  "progress.journey.arcade.crown-chase.text":
    "Persigue la colina que se mueve. Mantenla sin rivales 18 segundos o noquea al otro lado.",
  "progress.journey.arcade.crown-chase.tip":
    "El círculo dorado se mueve cada 15 segundos. Llega primero y defiende tu espacio.",
  "progress.journey.arcade.meteor-mayhem.text":
    "Pelea bajo una lluvia de estrellas. Los círculos marcados te avisan antes de cada impacto.",
  "progress.journey.arcade.meteor-mayhem.tip":
    "Sal de los círculos rojos. Los meteoros le pegan a todos, úsalos para presionar a tu rival.",
  "progress.journey.arcade.ultimate-overload.text":
    "Las definitivas cargan cuatro veces más rápido. Orbes de energía y rondas cortas mantienen la presión.",
  "progress.journey.arcade.ultimate-overload.tip":
    "Espera definitivas de ambos lados. Guarda tu dash para los ataques grandes.",
  "progress.journey.arcade.move": "Haz tu jugada",
  "progress.journey.arcade.way": "Juega a tu modo",
  "progress.journey.arcade.wayText":
    "Reta a la IA, comparte un código 1v1 privado o trae a tres amigos para un 2v2. El arcade da XP y progreso de metas semanales. Tu puntuación PvP va aparte.",
  "progress.journey.arcade.footNote": "Suma XP y metas semanales",
  "progress.journey.arcade.duel": "1v1 privado",
  "progress.journey.arcade.teams": "2v2 privado",
  "progress.journey.arcade.bot": "Jugar vs IA",
  "progress.journey.source.season": "Tier {tier} de temporada",
  "progress.journey.source.earlier": "Una temporada pasada",
  "progress.journey.preview.yourLevel": "Tu nivel",
  "progress.journey.preview.seasonXp": "XP de temporada",
  "progress.journey.preview.howLevel":
    "Llega al nivel {level}. Cada partida, raid y misión diaria da XP.",
  "progress.journey.preview.howSeason":
    "Llega al tier {tier} de la temporada {season} ({xp} XP de temporada).",
  "progress.journey.preview.howEarlier": "Un premio de una temporada pasada.",
  "progress.journey.preview.levelKicker": "Premio de nivel · {source}",
  "progress.journey.preview.seasonKicker": "Premio de temporada · Tier {tier}",
  "progress.journey.preview.seasonKickerOld": "Premio de temporada · {source}",
  "progress.journey.preview.whatItIs": "Qué es",
  "progress.journey.preview.howToEarn": "Cómo ganarlo",
  "progress.journey.preview.titleWhat": "Un título para lucir bajo tu nombre",
  "progress.journey.preview.titleWhere": "Dónde lucirlo",
  "progress.journey.preview.titleWhereText": "En tu Perfil, cuando lo consigas",
  "progress.journey.state.wearing": "Lo llevas puesto",
  "progress.journey.state.owned": "En tu colección",
  "progress.journey.state.claimable": "Conseguido · llega pronto",
  "progress.journey.state.earned": "Conseguido",
  "progress.journey.state.locked": "Bloqueado",
  "progress.journey.foot.pick": "Elige un premio para verlo.",
  "progress.journey.foot.line": "{source} · {state}",
  "progress.journey.foot.arriving": "Llega pronto",
  "progress.journey.foot.keepLevelling": "Sigue subiendo de nivel",
  "progress.journey.foot.seasonXp": "{source} · {xp} XP de temporada",
  "progress.journey.wardrobe": "Vestidor",
  "progress.journey.equip": "Equipar",
  "progress.journey.equipped": "Equipado",
  "progress.journey.equipping": "Equipando…",
  "progress.journey.problem": "Problema",
  "progress.journey.equipFailed": "No se pudo equipar ese premio.",

  "progress.pets.stageLabel": "Escenario de mascota",
  "progress.pets.inSkin": "{pet} con {skin}",
  "progress.pets.state.following": "Te sigue",
  "progress.pets.state.itsLook": "Su look",
  "progress.pets.state.owned": "Tuyo",
  "progress.pets.state.preview": "Vista previa",
  "progress.pets.awake": "Despierto · {time}",
  "progress.pets.asleep": "Dormido",
  "progress.pets.notAdoptedYet": "Sin adoptar aún",
  "progress.pets.powerAsleep": "Poder dormido",
  "progress.pets.freeDay": "Día gratis",
  "progress.pets.notAdopted": "Sin adoptar",
  "progress.pets.out": "Contigo",
  "progress.pets.card.label": "{pet}: {power}. {status}",
  "progress.pets.card.labelOut": "{pet}: {power}. {status}. Te sigue",
  "progress.pets.card.awake": "Poder despierto, quedan {time}",
  "progress.pets.free": "Gratis",
  "progress.pets.trialHours": "{hours} horas",
  "progress.pets.trialLabel":
    "Despierta el poder de {pet} gratis por {hours} horas",
  "progress.pets.plan.one": "{n} día",
  "progress.pets.plan.other": "{n} días",
  "progress.pets.planLabel": "{plan} de {power} por {price} monedas",
  "progress.pets.planTooLong": "Hasta {days} días de poder por adelantado",
  "progress.pets.awakeLeft": "Despierto · quedan {time}",
  "progress.pets.asleepPlan": "Dormido: despiértalo con un plan",
  "progress.pets.adoptAny": "Adopta a {pet}: cualquier plan",
  "progress.pets.adoptFree": "Adopta a {pet}: su día gratis o un plan",
  "progress.pets.powerLabel": "Poder de {pet}",
  "progress.pets.wakeGroup": "Despierta su poder",
  "progress.pets.fair":
    "Los poderes funcionan contra bots, jefes y la Torre, y los bots traen una mascota de la misma especie. Contra personas, tu mascota solo te hace compañía. Tu mascota sigue siendo tuya cuando su poder duerme; los aspectos son tuyos para siempre.",
  "progress.pets.power.mend": "Sanar",
  "progress.pets.power.mend.text":
    "Cuando te golpean: 10% de probabilidad de curar 5% de tu vida.",
  "progress.pets.power.thorns": "Púas",
  "progress.pets.power.thorns.text":
    "Cuando te golpean: 6% de probabilidad de bloquear el golpe y devolver 30%.",
  "progress.pets.power.guard": "Escudo",
  "progress.pets.power.guard.text":
    "Un golpe fuerte (10%+ de tu vida): 30% de probabilidad de reducirlo a la mitad.",
  "progress.pets.loading": "Cargando tus mascotas…",
  "progress.pets.unavailable.title": "Las mascotas no están disponibles",
  "progress.pets.unavailable.text":
    "Las mascotas necesitan la última actualización de la base de datos. Inténtalo pronto.",
  "progress.pets.retry": "Reintentar",
  "progress.pets.group": "Mascotas",
  "progress.pets.skins": "Aspectos de {pet}",
  "progress.pets.ownedCount": "{have}/{total} tuyos",
  "progress.pets.foot.title": "Mascotas",
  "progress.pets.foot.note": "Un compañero a tu lado en batalla.",
  "progress.pets.buy": "Comprar",
  "progress.pets.needMore": "Te faltan {n} monedas",
  "progress.pets.testing": "Prueba: las compras no gastan monedas",
  "progress.pets.skinForGood": "Aspecto de {pet} · tuyo para siempre",
  "progress.pets.earnCoins": "Ganar monedas",
  "progress.pets.wakePlan":
    "Despierta a {pet} con un plan de arriba para llevarlo",
  "progress.pets.wakeFree": "Despierta a {pet} gratis arriba para llevarlo",
  "progress.pets.following": "{pet} te sigue",
  "progress.pets.takeInto": "Lleva a {pet} a la batalla con este aspecto",
  "progress.pets.putAway": "Guardar",
  "progress.pets.takeAlong": "Llevar",
  "progress.pets.mine": "Tus mascotas",
  "progress.pets.yoursAlready": "¡{pet} ya es tuyo! Renuévalo en Mis mascotas.",
  "progress.pets.renewGroup": "Renueva su poder",
  "progress.pets.none.title": "Aún sin mascotas",
  "progress.pets.none.text":
    "Adopta una en la Tienda. El primer día de cada mascota va por la casa.",
  "progress.pets.findOne": "Buscar mascota",
  "progress.pets.morePets": "Adoptar más",
  "progress.pets.morePetsSub": "{n} más en la Tienda",
  "progress.pets.moreSkins": "{n} más por coleccionar",
  "progress.pets.wear": "Poner",
  "progress.pets.wearNote": "{pet} se lo pone al instante",
  "progress.pets.dressIn": "¡Tuyo! Vístelo a {pet} en Mis mascotas",
};
export default lines;
