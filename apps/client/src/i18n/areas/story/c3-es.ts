/** Spanish: every line of c3-en.ts, and why each fight happens (c3-why.ts). */
import type { Lines } from "../../define";
import type { storyC3 } from "./c3-en";
import type { storyC3SoFar } from "./c3-sofar";
import type { storyC3Why } from "./c3-why";

const lines: Lines<typeof storyC3 & typeof storyC3Why & typeof storyC3SoFar> = {
  "story.win.c3-t8":
    "Pégale al que tiene sombra. Si se apaga todo, no pegues: llévale luz y no te alejes.",
  "story.ch3.gardener.title": "El jardinero",
  "story.ch3.teahouse.hintTitle": "Una pista",
  "story.ch3.workshop.backOnTitle": "En su lugar",
  "story.ch3.gate.title": "El que sí da miedo",
  "story.ch3.gate.heldTitle": "Todo el tiempo",
  "story.ch3.boat.title": "Sigue esperando",
  "story.ch3.before.hum":
    "Siete Guardianes sostienen el Son, la canción de fondo del mundo.",
  "story.ch3.before.count":
    "Ahora desafina. Dos Guardianes ya volvieron a afinar. Faltan cinco.",
  "story.ch3.previously":
    "La vez pasada: volvió la marea. Y un papel viejo hablaba de un jardinero.",
  "story.ch3.before.rowed":
    "Los jardines de enfrente quedaron a oscuras. Cruzaste a buscar al jardinero.",
  "story.ch3.opening.place":
    "Jardines del Tintero. Todos los faroles, apagados. Y hay demasiados gatos.",
  "story.ch3.opening.wait":
    "Tú busca al jardinero. Yo espero aquí, con el bote.",
  "story.ch3.row.okay": "Bueno. Das más miedo que yo. Soy Duskveil. Hola.",
  "story.ch3.row.oneCat":
    "Ese es Inkpurr, nuestro Guardián. Antes era un solo gato.",
  "story.ch3.row.findIt":
    "Ahora hace copias. Si hallamos al de verdad, recuperamos la luz.",
  "story.ch3.row.heardOfYou": "Dicen que lograste que una montaña se sentara.",
  "story.ch3.row.witnesses": "Soy Shadopus. Ocho brazos, cero testigos.",
  "story.ch3.row.game":
    "Las copias quieren jugar. Cambian las caras de todos. Adivina cuál eres.",
  "story.ch3.gardener.stay": "Quédate en mi luz. Aquí todos se pierden.",
  "story.ch3.gardener.evenTheMaze": "Hasta el laberinto.",
  "story.ch3.gardener.ask":
    "Disculpa. ¿Eres el jardinero? ¿Arreglaste el Son hace mucho tiempo?",
  "story.ch3.gardener.hedges":
    "¡Soy UN jardinero! Podo setos. Casi todos con forma de gato.",
  "story.ch3.gardener.wheelbarrow":
    "¿Arreglar el Son? Ni una carretilla arreglo. Buscan al jardinero viejo.",
  "story.ch3.gardener.forgets":
    "El jardinero viejo planta cosas y luego olvida dónde.",
  "story.ch3.gardener.favorite":
    "Estos gatos son para Inkpurr. Ya no sabe cuál es su favorito.",
  "story.ch3.gardener.meAgain": "Uf. Ya soy yo otra vez.",
  "story.ch3.gardener.oneInTheMaze":
    "¿Buscas a un jardinero? Hay uno en el laberinto. ¡Vamos!",
  "story.ch3.maze.smudging":
    "Mira esa copia. Se le están corriendo los bordes.",
  "story.ch3.maze.notFun":
    "Yo me escondo por diversión. Inkpurr no se está divirtiendo.",
  "story.ch3.maze.hide":
    "Así que no las perseguimos. Nos escondemos en los techos y vendrán solas.",
  "story.ch3.maze.grinning":
    "El de verdad no va a estar sonriendo. Fíjate en eso.",
  "story.ch3.wick.kettle":
    "Prendo mi lámpara en el fogón. Pero a los Ecos les encanta una ventana con luz.",
  "story.ch3.wick.lostOnes":
    "No enciendo faroles para ver. Es para que quien se pierda me encuentre.",
  "story.ch3.wick.huh": "…Vaya.",
  "story.ch3.teahouse.nope": "Nada. Todas sonríen. Hasta la última.",
  "story.ch3.teahouse.owl":
    "Conozco un búho que lo sabe todo. Solo que no te lo dice.",
  "story.ch3.teahouse.ask":
    "¡Mystowl! ¿Cuál es el Inkpurr de verdad? ¿Y quién es el jardinero?",
  "story.ch3.teahouse.nineDays":
    "Llevo nueve días esperando mi té. Y ahora, encima, cantan.",
  "story.ch3.teahouse.askThem":
    "Pidámosles a esos dos que se vayan. En silencio. Sin definitivas.",
  "story.ch3.teahouse.hint":
    "Qué paz. Va una pista: lleven una luz y miren quién tiene sombra.",
  "story.ch3.workshop.yours": "¿Esa sombra es tuya? La dejaste aquí.",
  "story.ch3.workshop.wantsATussle":
    "Trajo compañía para un amistoso. Claro, ¡si eres tú!",
  "story.ch3.workshop.backOn":
    "Listo, de vuelta en su lugar. …Un poco chueca. Te queda bien.",
  "story.ch3.roof.properly":
    "¿Podrías tenerme miedo? ¿Solo una vez? ¿Pero en serio?",
  "story.ch3.roof.booLetters": "¡BU!",
  "story.ch3.roof.aaah": "¡AAAAH!",
  "story.ch3.roof.aah": "…¿Aaah?",
  "story.ch3.roof.kindAndBad": "…Qué amable de tu parte. Y qué mala actuación.",
  "story.ch3.gate.isScary":
    "…Ese Eco se parece a mí. Y SÍ da miedo. ¿Cómo lo hace?",
  "story.ch3.gate.hands":
    "Lleva tanto en la oscuridad de Inkpurr que le salieron manos.",
  "story.ch3.gate.doesntAsk": "Y nunca pregunta si funcionó.",
  "story.ch3.gate.lantern":
    "Quédate en los cuadros con luz. Yo sostengo el farol.",
  "story.ch3.gate.didntRun":
    "Lo sostuve todo el tiempo. Ni siquiera dije “bu”.",
  "story.ch3.gate.proud": "Lo vi. Con todos mis ojos.",
  "story.ch3.gate.darkFirst":
    "El Patio de Faroles se apagó primero. Ahí debe estar el Inkpurr de verdad.",
  "story.ch3.gate.bringMyLight": "Entonces llevamos mi luz. Yo voy delante.",
  "story.ch3.shadow.runny": "el son se desafinó, y se me corrieron los bordes.",
  "story.ch3.shadow.spareMe":
    "así que hice un yo de repuesto. luego más. luego perdí la cuenta.",
  "story.ch3.shadow.lightsOut":
    "apagué las luces para que nadie viera. y yo tampoco pude verme.",
  "story.ch3.shadow.whatMakes":
    "Entonces, ¿qué hace desafinar al Son? Tú tienes ojos en todas partes.",
  "story.ch3.shadow.looked": "Buscamos. Por todas partes.",
  "story.ch3.boat.waited": "Esperé. TODO el tiempo. ¿Alguien lo vio?",
  "story.ch3.boat.otherOar": "Yo sí. El otro remo era yo.",
  "story.ch3.boat.didYouFind": "…¿Encontraron al jardinero?",
  "story.ch3.boat.aGardener":
    "A un jardinero. No al que buscamos. Eso sí, qué lindos gatos.",
  "story.ch3.boat.keepLooking": "Entonces seguimos buscando. Yo cuido el bote.",
  "story.ch3.yawn.thereYouAre": "…Oh. Ahí estás.",
  "story.ch3.kicker": "Capítulo 3",
  "story.ch3.title": "El que tiene sombra",
  "story.ch3.copy": "Copia",
  "story.ch3.opening.waiting": "…Esperando. Mírame. Esperando.",
  "story.ch3.opening.lightsOut": "Luces apagadas—",
  "story.ch3.opening.nobody": "—para que nadie—",
  "story.ch3.opening.sees": "—vea.",
  "story.ch3.opening.boo": "¡BU!",
  "story.ch3.opening.terrifying": "Qué miedo.",
  "story.ch3.opening.aww": "Ay, qué lindo.",
  "story.ch3.opening.notAww":
    "¡Nada de “qué lindo”! ¡Soy lo que acecha en la oscuridad!",
  "story.ch3.opening.beingNice": "¿En serio? …Lo dices por ser amable.",
  "story.ch3.opening.tussle": "Hagamos un amistoso. ¡A ver si así te asusto!",
  "story.ch3.row.title": "Puerta equivocada",
  "story.ch3.row.moved":
    "Las copias movieron todo. Nadie encuentra su propia puerta.",
  "story.ch3.row.thisOne": "Es esta. Casi seguro.",
  "story.ch3.row.winThemBack": "Si ganamos, nos devuelven la cara. ¿Vamos?",
  "story.ch3.maze.title": "Bordes borrosos",
  "story.ch3.maze.echoesOnRoof":
    "Ecos de algún amistoso viejo. Primero ellos. Luego, el que no sonríe.",
  "story.ch3.wick.title": "La luz de Wick",
  "story.ch3.wick.scared": "Yo enciendo los faroles. Me da miedo la oscuridad.",
  "story.ch3.wick.why": "Por eso enciendo los faroles.",
  "story.ch3.wick.imWick": "Soy Wick. Enciendo los faroles.",
  "story.ch3.wick.guard": "¿Me cuidas la ventana? Solo un ratito.",
  "story.ch3.wick.thanks": "¡Encendió! Gracias. Ya me da menos miedo.",
  "story.ch3.wickLit.title": "Ya me da menos miedo",
  "story.ch3.teahouse.title": "Shhh",
  "story.ch3.teahouse.which": "¿Qué partida? ¡Pregunté por Inkpurr!",
  "story.ch3.teahouse.hush": "Sí. Y silencio. Reglas de la casa de té.",
  "story.ch3.teahouse.oldFights":
    "Esos son Ecos: los dejaron viejos amistosos. No son copias de Inkpurr.",
  "story.ch3.workshop.title": "Se te quedó",
  "story.ch3.workshop.goodSide": "Qué descaro. Se quedó con tu mejor ángulo.",
  "story.ch3.roof.title": "En el laberinto",
  "story.ch3.roof.never": "Nadie me ha tenido miedo nunca. Ni una vez.",
  "story.ch3.roof.lost":
    "Quería ser lo que acecha en la oscuridad. No quien se pierde en ella.",
  "story.ch3.roof.foundMe": "Tu farol me encontró primero.",
  "story.ch3.roof.bitScary": "Sí dabas un poquito de miedo.",
  "story.ch3.roof.oh": "…Ah.",
  "story.ch3.roof.aBit": "¡¿Un poquito?!",
  "story.ch3.roof.lamplighter":
    "Mira. Wick ya volvió a encender unos cuantos faroles.",
  "story.ch3.roof.lostOnce":
    "Una vez me perdí en el laberinto. Encendí este farol y esperé a alguien.",
  "story.ch3.yard.title": "¿Cuál?",
  "story.ch3.yard.welcome": "Te damos—",
  "story.ch3.yard.toThe": "—la bienvenida al—",
  "story.ch3.yard.name": "—Patio de Faroles.",
  "story.ch3.yard.whichOne": "¿A cuál de nosotros buscabas?",
  "story.ch3.yard.boo": "Bu.",
  "story.ch3.yard.aww": "…Ay, qué lindo.",
  "story.ch3.yard.shineTheLight":
    "No respondas. Alumbra. El que tenga sombra es el de verdad.",
  "story.ch3.yard.litWhatICould":
    "Encendí los faroles que pude. Pero se apagan a cada rato.",
  "story.ch3.shadow.title": "Una sola sombra",
  "story.ch3.shadow.whichWasI": "…¿cuál era yo?",
  "story.ch3.shadow.copiesDont": "Las copias no tienen una de estas.",
  "story.ch3.shadow.thatsYou": "Tú sí. Ahí estás tú.",
  "story.ch3.shadow.allAlong":
    "Siempre tuvo sombra. Solo faltaba que alguien trajera una luz.",
  "story.ch3.shadow.whatever": "Sea lo que sea—",
  "story.ch3.shadow.hidesBetter": "—se esconde mejor que nosotros.",
  "story.ch3.shadow.veryGood": "Y nosotros somos buenísimos.",
  "story.ch3.shadow.noNeedToHide": "Ya no hace falta escondernos.",
  "story.ch3.shadow.meNow": "gracias, yos de repuesto. ahora voy a ser yo.",
  "story.ch3.note.mi": "MI~",
  "story.ch3.note.witnesses": "Ocho brazos. Ocho faroles. Hola, testigos.",
  "story.ch3.note.oneShadow":
    "Todos los faroles encendidos. Y cada quien, con una sola sombra.",
  "story.ch3.noteBack":
    "El Guardián del MI volvió a afinar. Van tres. Faltan cuatro.",
  "story.ch3.yawn.title": "A media frase",
  "story.ch3.yawn.notYet": "…Todavía no.",
  "story.ch3.yawn.bo": "Bu—",
  "story.ch3.yawn.tea": "Tu té está listo, cari—",
  "story.ch3.yawn.sentence":
    "Un bostezo llegó desde las nubes del norte. Nadie terminó su frase.",
  "story.keeper.hiding": "{title} · SE ESCONDE",
  "story.keeper.light.fetch": "¡Recoge el farol antes de que se apague!",
  "story.keeper.light.carry": "Lleva la luz. Solo uno tiene sombra.",
  "story.keeper.light.hang":
    "¡Ahí! No le pegues. Espera junto al poste, sin moverte.",
  "story.keeper.light.stay":
    "Quédate en la luz y no le pegues al que tiene sombra.",
  "story.keeper.light.back": "¡Vuelve a la luz!",
  "story.ch3.twin.duskveil": "Bu. …Ah, ¡si soy yo!",
  "story.ch3.twin.shadopus": "Ocho brazos, dieciséis brazos. Cero testigos.",
  "story.rule.random.c3":
    "Las copias eligen por ti. ¡Alguien distinto en cada ronda!",
  "story.rule.noUltimate.c3": "Reglas de la casa de té: sin definitivas. ¡Shh!",
  "story.line.c3LanternUp": "Duskveil: Farol colgado. Busca la sombra.",
  "story.line.c3Gone": "Shadopus: Ahora me ves. Ahora no.",
  "story.line.c3WhichOne": "Inkpurr: ¿Cuál—",
  "story.line.c3WhichOneIs": "Inkpurr: —cuál de todos—",
  "story.line.c3Me": "Inkpurr: —soy yo?",
  "story.line.c3StopHitting":
    "Shadopus: Se apagó todo. No pegues más. ¡Trae la luz!",
  "story.line.c3YouCarry": "Duskveil: Llévalo tú. De asustar me encargo yo.",
  "story.line.c3RealOne": "Shadopus: Shh. Ese es el de verdad.",
  "story.line.c3Another": "Duskveil: Tengo otro. Siempre tengo otro.",
  "story.line.c3StepsIn": "Inkpurr entra en la luz.",
  "story.why.c3-t1": "Duskveil quiere asustarte. Dale una oportunidad.",
  "story.why.c3-t2":
    "Las copias nos cambiaron la cara. Gana y recupera la tuya.",
  "story.why.c3-s1": "Cuida la ventana de Wick mientras enciende su lámpara.",
  "story.why.c3-t4":
    "¡Ecos en el techo! Véncelos y busca al gato que no sonríe.",
  "story.why.c3-t5":
    "Dos Ecos ruidosos. Una casa de té tranquila. Sin definitivas.",
  "story.why.c3-s2": "Olvidaste tu sombra. Ve por ella.",
  "story.why.c3-t7":
    "Un Eco tapa el portón del Patio. Quédate en los cuadros con luz.",
  "story.why.c3-t8": "Decenas de gatos. Una sola sombra. Lleva la luz.",
  "story.encore.c3-t8": "Inkpurr pega un 60% más fuerte.",
  "story.name.c3-t1": "¡Bu!",
  "story.name.c3-t2": "¿Cuál soy yo?",
  "story.name.c3-t4": "A las escondidas",
  "story.name.c3-t5": "Silencio en la casa de té",
  "story.name.c3-t7": "Manos en el portón",
  "story.sofar.c3.one":
    "Inkpurr se escondió entre sus copias hasta perderse. Lo encontramos.",
  "story.sofar.c3.two":
    "Algo se esconde todavía mejor. Y Mystowl sabe más de lo que dice.",
  // Its stages, in a briefing's first line (story/stage-label.ts).
  "story.name.c3-t8": "El que tiene sombra",
  "story.name.c3-s1": "La luz de Wick",
  "story.name.c3-s2": "Se te quedó",
};

export default lines;
