/** Spanish: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { skills } from "./en";

const lines: Lines<typeof skills> = {
  // Voltkit
  "skills.role.voltkit": "Velocista a distancia",
  "skills.bio.voltkit":
    "Un petauro bebé que guarda estática en sus antenas. Planea sobre los problemas y es letal a distancia.",
  "skills.name.spark-dart": "Dardo Chispa",
  "skills.text.spark-dart": "Un rayo eléctrico rápido.",
  "skills.name.static-lance": "Lanza Estática",
  "skills.text.static-lance":
    "Un rayo veloz hacia donde apuntas. Paraliza un ratito.",
  "skills.name.lightning-rod": "Pararrayos",
  "skills.text.lightning-rod":
    "Clava una vara donde apuntas por 3 segundos: los enemigos que crucen la línea entre tú y la vara reciben daño y quedan paralizados. Las paredes cortan la línea.",
  "skills.name.static-glide": "Planeo Estático",
  "skills.text.static-glide":
    "Una descarga empuja y ralentiza a los enemigos cercanos, y luego planeas: en el aire y 30% más rápido.",
  "skills.name.thunderstorm": "Tormenta Eléctrica",
  "skills.text.thunderstorm":
    "Cuatro rayos caen sobre el enemigo más cercano a donde apuntas, en cualquier parte de la cancha. Cada uno paraliza.",
  "skills.combo.voltkit": "Cargado",
  "skills.combo.voltkit.text":
    "Planeo Estático carga a Voltkit. Una Lanza Estática lanzada estando Cargado aturde en vez de paralizar.",

  // Cindrake
  "skills.role.cindrake": "Daño explosivo",
  "skills.bio.cindrake":
    "Un tritón de magma bien robusto con una cresta de fuego viva. Acumula quemaduras y pega más fuerte de cerca.",
  "skills.name.cinder-snap": "Chasquido de Brasa",
  "skills.text.cinder-snap": "Una ráfaga corta de fuego frente a ti.",
  "skills.name.crest-flare": "Cresta Llameante",
  "skills.text.crest-flare": "Un cono corto de fuego por medio segundo. Quema.",
  "skills.name.magma-leap": "Salto de Magma",
  "skills.text.magma-leap":
    "Salta hacia donde apuntas, por encima de los ataques de suelo, y haz erupción donde caes. Quema.",
  "skills.name.heat-cracks": "Grietas de Calor",
  "skills.text.heat-cracks":
    "Tus grietas se abren por 2.5 segundos y chamuscan a los enemigos cercanos.",
  "skills.name.sunfire-pillar": "Pilar Solar",
  "skills.text.sunfire-pillar":
    "Un pilar de fuego que sigue tu puntería por 3 segundos. Quema.",
  "skills.combo.cindrake": "Chamuscado",
  "skills.combo.cindrake.text":
    "Cresta Llameante chamusca. Salto de Magma pega 35% más fuerte a objetivos Chamuscados y quema el doble de tiempo.",

  // Tidefin
  "skills.role.tidefin": "Asesino ágil",
  "skills.bio.tidefin":
    "Un ajolote duelista con banda de río. El luchador más rápido: pica, se escabulle, se regenera y remata.",
  "skills.name.tide-needle": "Aguja de Marea",
  "skills.text.tide-needle": "Un chorro de agua rápido.",
  "skills.name.gill-siphon": "Sifón Branquial",
  "skills.text.gill-siphon":
    "Engancha al enemigo más cercano a donde apuntas por 2 segundos y drénalo: te curas la mitad del daño.",
  "skills.name.river-dash": "Impulso Fluvial",
  "skills.text.river-dash":
    "Impúlsate hacia donde apuntas, atravesando enemigos. Si cruzas uno, el enfriamiento baja a 3 segundos.",
  "skills.name.tide-double": "Doble de Marea",
  "skills.text.tide-double":
    "Deja un doble que bloquea un disparo y sal disparado más rápido, curándote un poquito.",
  "skills.name.riptide-wave": "Ola Resaca",
  "skills.text.riptide-wave":
    "Dos muros de agua cruzan la cancha hacia donde apuntas, por encima de las paredes, arrastrando enemigos. Si chocan contra una pared, quedan aturdidos.",
  "skills.combo.tidefin": "Empapado",
  "skills.combo.tidefin.text":
    "Impulso Fluvial empapa a los enemigos que atraviesa. Ola Resaca hace 30% más de daño a objetivos Empapados.",

  // Auralynx
  "skills.role.auralynx": "Especialista en contraataques",
  "skills.bio.auralynx":
    "Un lince monje con puños de cristal. Resistente, paciente y brutal contra los ataques descuidados.",
  "skills.name.prism-jab": "Jab Prisma",
  "skills.text.prism-jab": "Un puñetazo de energía a corta distancia.",
  "skills.name.prism-shot": "Disparo Prisma",
  "skills.text.prism-shot": "Lanza un fragmento de cristal que ralentiza.",
  "skills.name.shatter-paw": "Zarpa Rompedora",
  "skills.text.shatter-paw":
    "Un zarpazo aplastante: empuje enorme y un aturdimiento breve.",
  "skills.name.facet-guard": "Guardia Facetada",
  "skills.text.facet-guard":
    "Lánzate hacia donde apuntas. Por 1.6 segundos, los disparos te hacen la mitad del daño y reflejas el 35%; los golpes de cerca, un 30% menos.",
  "skills.name.crystal-cage": "Jaula de Cristal",
  "skills.text.crystal-cage":
    "Un anillo de cristal se alza a tu alrededor por 2.5 segundos: nada lo cruza. Los enemigos dentro reciben daño y son atraídos.",
  "skills.combo.auralynx": "Listo",
  "skills.combo.auralynx.text":
    "Refracta un disparo con Guardia Facetada para dejar Lista a Zarpa Rompedora: 40% más de daño y un aturdimiento más largo.",

  // Lumoth
  "skills.role.lumoth": "Todoterreno",
  "skills.bio.lumoth":
    "Una polilla esponjosa que suelta polvito brillante. Equilibrada a cualquier distancia; Avivar convierte la presión en una carrera.",
  "skills.name.glint": "Destello",
  "skills.text.glint": "Un rayo de estrella brillante.",
  "skills.name.wing-dust": "Polvo de Alas",
  "skills.text.wing-dust": "Cinco motas de polvo de alas en abanico.",
  "skills.name.eyespot-flash": "Ojos Relámpago",
  "skills.text.eyespot-flash":
    "Golpea a los enemigos cercanos; los que te estén apuntando quedan aturdidos.",
  "skills.name.kindle": "Avivar",
  "skills.text.kindle":
    "Por 5 segundos, haces 25% más de daño y atacas 30% más rápido.",
  "skills.name.radiant-flare": "Bengala Radiante",
  "skills.text.radiant-flare":
    "Una bengala donde apuntas atrae a los enemigos cercanos por 2 segundos, luego estalla y aturde.",
  "skills.combo.lumoth": "Avivado",
  "skills.combo.lumoth.text":
    "Bengala Radiante lanzada estando Avivado atrae y estalla 25% más amplia.",

  // Mystowl
  "skills.role.mystowl": "Duelista de alto poder",
  "skills.bio.mystowl":
    "Un búho flotante de tres ojos. Ataques lentos y pesados; controla el espacio con el rayo de su tercer ojo, un shhh que silencia y su capa de alas.",
  "skills.name.mind-dart": "Dardo Mental",
  "skills.text.mind-dart": "Un rayo psíquico.",
  "skills.name.third-eye-ray": "Rayo del Tercer Ojo",
  "skills.text.third-eye-ray":
    "Un rayo instantáneo hacia donde apuntas. Ralentiza. Las paredes lo bloquean.",
  "skills.name.hush": "Shhh",
  "skills.text.hush":
    "Empuja a los enemigos cercanos y Siléncialos: sin habilidades por 1.2 segundos.",
  "skills.name.wing-cloak": "Capa de Alas",
  "skills.text.wing-cloak": "Bloquea el 60% del daño por 3 segundos.",
  "skills.name.mind-maze": "Laberinto Mental",
  "skills.text.mind-maze":
    "Un laberinto donde apuntas: los enemigos atrapados reciben daño y quedan Confundidos, con el movimiento al revés.",
  "skills.combo.mystowl": "Mareado",
  "skills.combo.mystowl.text":
    "Shhh marea. Laberinto Mental hace 40% más de daño a objetivos Mareados.",

  // Terradon
  "skills.role.terradon": "Tanque defensivo",
  "skills.bio.terradon":
    "Una tortuga roca dormilona que mueve el suelo mismo: rebota en las paredes dentro de su caparazón, sacude la cancha y despierta como una montaña andante.",
  "skills.name.boulder-swipe": "Barrido Roca",
  "skills.text.boulder-swipe": "Un barrido amplio frente a ti.",
  "skills.name.shell-ricochet": "Caparazón Rebote",
  "skills.text.shell-ricochet":
    "Sal disparado en tu caparazón hacia donde apuntas, rebotando en hasta 2 paredes y apartando enemigos.",
  "skills.name.shell-up": "Al Caparazón",
  "skills.text.shell-up":
    "Métete en tu caparazón por 1.5 segundos (no te mueves): recibes 45% menos daño, devuelves el 40% de los disparos y te curas, luego sales de golpe empujando enemigos.",
  "skills.name.aftershock": "Réplica",
  "skills.text.aftershock":
    "El suelo a tu alrededor tiembla por 3 segundos: los enemigos que se mueven reciben daño y se ralentizan; un impulso o salto los aturde.",
  "skills.name.mountain-wake": "Montaña Despierta",
  "skills.text.mountain-wake":
    "Conviértete en montaña por 4 segundos: 40% más rápido, más grande e imparable. Los enemigos con los que chocas salen volando.",
  "skills.combo.terradon": "Sacudido",
  "skills.combo.terradon.text":
    "Réplica sacude a los enemigos. Caparazón Rebote pega 30% más fuerte a un enemigo Sacudido y lo aturde por 0.8 segundos.",

  // Duskveil
  "skills.role.duskveil": "Embaucador / control de zona",
  "skills.bio.duskveil":
    "Un fuego fatuo encapuchado con farol. Cuelga su farol embrujado para defender terreno y ataca desde las sombras a todo lo que su fuego fantasma ilumina.",
  "skills.name.lantern-wisp": "Fuego Fatuo",
  "skills.text.lantern-wisp": "Un rayo fantasmal.",
  "skills.name.shade-crawl": "Sombra Reptante",
  "skills.text.shade-crawl":
    "Tu sombra atrapa al primer enemigo que alcanza: daño y un Enraizado corto (sin moverse ni impulsarse).",
  "skills.name.ghostfire": "Fuego Fantasma",
  "skills.text.ghostfire":
    "Tres llamas fantasma que queman e iluminan al objetivo (Iluminado).",
  "skills.name.haunted-lantern": "Farol Embrujado",
  "skills.text.haunted-lantern":
    "Cuelga tu farol donde apuntas: por 4 segundos le dispara al enemigo más cercano bajo su luz.",
  "skills.name.wraith-hunt": "Caza Espectral",
  "skills.text.wraith-hunt":
    "Un espectro caza al enemigo más cercano por 3 segundos, atravesando paredes. Noquea a un enemigo con menos del 20% de vida.",
  "skills.combo.duskveil": "Iluminado",
  "skills.combo.duskveil.text":
    "Fuego Fantasma ilumina a los enemigos. Sombra Reptante hace 25% más de daño a objetivos Iluminados y los enraíza por 0.9 segundos.",

  // Coilemur
  "skills.role.coilemur": "Agarrador",
  "skills.bio.coilemur":
    "Un lémur de cola anillada cuya cola rayada es un electroimán vivo. Jala a los que huyen y ya no los suelta.",
  "skills.name.coil-swipe": "Zarpazo Bobina",
  "skills.text.coil-swipe": "Un zarpazo rápido y chispeante frente a ti.",
  "skills.name.magnet-lash": "Látigo Imán",
  "skills.text.magnet-lash":
    "Chasquea la cola hacia donde apuntas: el primer enemigo golpeado es arrastrado hacia ti.",
  "skills.name.static-clamp": "Pinza Estática",
  "skills.text.static-clamp":
    "Pégale una carga al enemigo de enfrente. Estalla un momento después, paraliza y salta a los enemigos cercanos.",
  "skills.name.live-wire": "Cable Vivo",
  "skills.text.live-wire":
    "Corre 30% más rápido y conecta un cable al enemigo más cercano a donde apuntas por 2.5 segundos. Si se aleja mucho, el cable lo jala de vuelta y lo paraliza.",
  "skills.name.electromagnet": "Electroimán",
  "skills.text.electromagnet":
    "Por 2 segundos, arrastra a todos los enemigos cercanos hacia ti y dales descargas.",
  "skills.combo.coilemur": "Magnetizado",
  "skills.combo.coilemur.text":
    "Látigo Imán magnetiza. Pinza Estática sobre un objetivo Magnetizado estalla al instante, hace 35% más de daño y aturde.",

  // Pyranda
  "skills.role.pyranda": "Artillería",
  "skills.bio.pyranda":
    "Un panda rojo tímido, el “zorro de fuego”, con una flama en la punta de la cola. Lanza castañas ardientes desde atrás y se enrolla en su cola cuando lo atrapan.",
  "skills.name.ember-lob": "Brasa Bombeada",
  "skills.text.ember-lob":
    "Una brasa de largo alcance. Empuja a los enemigos que golpea de cerca.",
  "skills.name.chestnut-mortar": "Mortero de Castañas",
  "skills.text.chestnut-mortar":
    "Lanza una castaña ardiente por encima de las paredes hacia donde apuntas. Quema.",
  "skills.name.hot-coals": "Brasas Ardientes",
  "skills.text.hot-coals":
    "Esparce brasas ardientes por 4 segundos que queman a quien se pare en ellas.",
  "skills.name.ember-curtain": "Cortina de Brasas",
  "skills.text.ember-curtain":
    "Una cortina de brasas a lo ancho de donde apuntas por 3 segundos: quema los disparos enemigos, y quema y empuja a los enemigos sobre ella.",
  "skills.name.chestnut-storm": "Tormenta de Castañas",
  "skills.text.chestnut-storm":
    "Cinco explosiones de castañas avanzan hacia donde apuntas, por encima de las paredes: daño, quemadura y empujón.",
  "skills.combo.pyranda": "Tostadito",
  "skills.combo.pyranda.text":
    "Brasas Ardientes tuestan a los enemigos. Mortero de Castañas hace 30% más de daño a objetivos Tostaditos.",

  // Glacelle
  "skills.role.glacelle": "Controladora de hielo",
  "skills.bio.glacelle":
    "Un ángel de mar flotante de la plataforma de hielo. Ralentiza y luego te congela por completo; la única con Congelación de verdad.",
  "skills.name.rime-shard": "Esquirla de Escarcha",
  "skills.text.rime-shard": "Un fragmentito de hielo.",
  "skills.name.black-ice": "Hielo Negro",
  "skills.text.black-ice":
    "Hielo negro donde apuntas por 2 segundos: los enemigos encima resbalan por todos lados y reciben daño.",
  "skills.name.frost-bloom": "Flor de Escarcha",
  "skills.text.frost-bloom":
    "Una flor de escarcha brota donde apuntas y, tras un momento, congela a todos adentro.",
  "skills.name.frost-breath": "Aliento Helado",
  "skills.text.frost-breath":
    "Un cono helado por 1 segundo que ralentiza. Cuatro alientos seguidos congelan por completo a un enemigo.",
  "skills.name.whiteout": "Ventisca Blanca",
  "skills.text.whiteout":
    "Una ventisca donde apuntas por 2.6 segundos: la primera ráfaga congela, las demás pican.",
  "skills.combo.glacelle": "Helado",
  "skills.combo.glacelle.text":
    "Hielo Negro enfría. Flor de Escarcha pega 30% más fuerte a objetivos Helados y los congela más tiempo.",

  // Halcyra
  "skills.role.halcyra": "Tiradora",
  "skills.bio.halcyra":
    "Un martín pescador que concentra aura en un pico de cristal. El mayor alcance de la arena y el cuerpo más frágil.",
  "skills.name.aura-quill": "Pluma de Aura",
  "skills.text.aura-quill":
    "Una pluma rápida y de largo alcance: hasta 50% más de daño cuanto más lejos vuela.",
  "skills.name.pinning-quill": "Pluma Ancla",
  "skills.text.pinning-quill":
    "Una pluma pesada que amarra a su objetivo por 1.4 segundos: no puede alejarse mucho de donde recibió el golpe.",
  "skills.name.focus-shot": "Tiro Enfocado",
  "skills.text.focus-shot":
    "Apunta un momento y dispara un rayo instantáneo de lado a lado de la cancha: más daño a larga distancia. Las paredes lo bloquean.",
  "skills.name.halcyon-rewind": "Rebobinado Alción",
  "skills.text.halcyon-rewind":
    "Vuelve en picada a donde estabas hace 2 segundos y recupera parte de la vida perdida desde entonces.",
  "skills.name.skyline-lance": "Lanza del Horizonte",
  "skills.text.skyline-lance":
    "Tras una carga larga, una lanza de aura cruza toda la cancha. Las paredes y los señuelos la detienen.",
  "skills.combo.halcyra": "Clavado",
  "skills.combo.halcyra.text":
    "Pluma Ancla amarra a su objetivo. Tiro Enfocado hace 35% más de daño a un objetivo Clavado.",

  // Sunbara
  "skills.role.sunbara": "Apoyo",
  "skills.bio.sunbara":
    "Un capibara que toma el sol con un yuzu brillante en la cabeza. Amigo de todos; cura a sus compañeros desde lejos.",
  "skills.name.sunseed": "Semilla Solar",
  "skills.text.sunseed": "Una semillita de luz tibia.",
  "skills.name.yuzu-toss": "Yuzu al Aire",
  "skills.text.yuzu-toss":
    "Un yuzu que revienta: te curas una quinta parte del daño que hace.",
  "skills.name.warm-spring": "Manantial Tibio",
  "skills.text.warm-spring":
    "Abre un manantial tibio donde apuntas por 3.5 segundos: cura a los aliados dentro, y a ti la mitad.",
  "skills.name.daybreak": "Amanecer",
  "skills.text.daybreak":
    "Un destello de luz a tu alrededor que aturde un ratito.",
  "skills.name.sunlink": "Lazo Solar",
  "skills.text.sunlink":
    "Une con luz de sol al aliado más cercano a donde apuntas y cúralo por 4 segundos. Sin aliados a tu alcance, te curas tú (menos).",
  "skills.combo.sunbara": "Cítrico",
  "skills.combo.sunbara.text":
    "Yuzu al Aire deja Cítricos a los enemigos. Amanecer aturde a objetivos Cítricos casi el doble de tiempo.",

  // Astrabun
  "skills.role.astrabun": "Duelista de teletransporte",
  "skills.bio.astrabun":
    "Un conejo lunar con mazo de mochi. Brinca por el espacio para caerte justo encima.",
  "skills.name.mallet-bop": "Mazazo",
  "skills.text.mallet-bop": "Un coscorrón con el mazo de mochi.",
  "skills.name.moon-hop": "Salto Lunar",
  "skills.text.moon-hop":
    "Teletranspórtate hacia donde apuntas (no a través de paredes), con una pequeña explosión al caer.",
  "skills.name.mochi-pound": "Machaca Mochi",
  "skills.text.mochi-pound":
    "Tres mazazos: úsalo otra vez antes de 1.4 segundos para el siguiente. El tercero aturde y empuja.",
  "skills.name.sticky-mochi": "Mochi Pegajoso",
  "skills.text.sticky-mochi":
    "Mochi pegajoso: el primer enemigo golpeado queda Pegado al suelo por 0.9 segundos (sin impulso ni salto).",
  "skills.name.full-moon": "Luna Llena",
  "skills.text.full-moon":
    "Elévate y luego cae en picada donde apuntas con una onda expansiva enorme.",
  "skills.combo.astrabun": "Lunar",
  "skills.combo.astrabun.text":
    "El primer Machaca Mochi dentro de los 2 segundos tras un Salto Lunar hace 35% más de daño.",

  // Wombolder
  "skills.role.wombolder": "Embestidor",
  "skills.bio.wombolder":
    "Un wombat con un trasero como roca. Entra arrasando, bloquea con su parte trasera y nunca deja de excavar.",
  "skills.name.rump-bump": "Pompazo",
  "skills.text.rump-bump": "Un empujón amplio con el trasero.",
  "skills.name.burrow-rush": "Embestida Excavadora",
  "skills.text.burrow-rush":
    "Embiste hacia donde apuntas: el primer enemigo golpeado sale empujado y aturdido, más fuerte contra una pared.",
  "skills.name.bush-boomerang": "Bumerán de Arbusto",
  "skills.text.bush-boomerang":
    "Un bumerán que golpea enemigos a la ida y otra vez a la vuelta.",
  "skills.name.grudge-thump": "Pisotón Rencoroso",
  "skills.text.grudge-thump":
    "Provoca a los enemigos cercanos por 1.1 segundos: tienen que caminar hacia ti. Quedas Firme: sin empujes ni jalones.",
  "skills.name.landslide": "Derrumbe",
  "skills.text.landslide":
    "Una embestida larga e imparable que hace erupción al impactar. Más daño contra una pared.",
  "skills.combo.wombolder": "Bombardeado",
  "skills.combo.wombolder.text":
    "Bumerán de Arbusto bombardea. Embestida Excavadora pega 30% más fuerte a objetivos Bombardeados y aturde más tiempo.",

  // Shadopus
  "skills.role.shadopus": "Asesino sigiloso",
  "skills.bio.shadopus":
    "Un pulpo de medianoche que desaparece en su propia tinta. Frágil, rápido y se va antes de que voltees.",
  "skills.name.tentacle-lash": "Latigazo Tentáculo",
  "skills.text.tentacle-lash": "Un latigazo rápido de tentáculos.",
  "skills.name.ink-jet": "Chorro de Tinta",
  "skills.text.ink-jet":
    "Tinta en los ojos: Cegados por 0.7 segundos, sus ataques básicos fallan.",
  "skills.name.ink-strike": "Golpe de Tinta",
  "skills.text.ink-strike": "Un golpe filoso de ocho brazos frente a ti.",
  "skills.name.ink-cloud": "Nube de Tinta",
  "skills.text.ink-cloud":
    "Desaparece por 2.5 segundos con un arranque de velocidad. Usar habilidades o recibir daño te revela; tu primer golpe después hace 30% más.",
  "skills.name.kraken-grasp": "Agarre Kraken",
  "skills.text.kraken-grasp":
    "Agarra al enemigo de enfrente y lánzalo hacia donde apuntas. Más daño contra una pared; los enemigos donde cae reciben la mitad.",
  "skills.combo.shadopus": "Entintado",
  "skills.combo.shadopus.text":
    "Chorro de Tinta entinta (y ciega) a los enemigos. Golpe de Tinta hace 40% más de daño a objetivos Entintados.",

  // Pangrove
  "skills.role.pangrove": "Excavador acorazado",
  "skills.bio.pangrove":
    "Un pangolín cuyas escamas son hojas vivas. Tres placas de armadura absorben golpes; se jala con la lengua, cava un túnel bajo la cancha para salir debajo de ti, suelta sus placas como cuchillas y las hace remolino.",
  "skills.name.scale-swipe": "Barrido de Escamas",
  "skills.text.scale-swipe": "Un barrido de escamas de hoja frente a ti.",
  "skills.name.tongue-grapple": "Lengua Gancho",
  "skills.text.tongue-grapple":
    "Una lengua pegajosa: el primer enemigo golpeado se ralentiza y tú sales disparado hacia él. Si pega en una pared, vas hacia la pared.",
  "skills.name.scale-shrapnel": "Metralla de Escamas",
  "skills.text.scale-shrapnel":
    "Suelta dos placas de armadura como un abanico de cuchillas: más placas, más cuchillas. Vuelven a crecer.",
  "skills.name.tunnel": "Túnel",
  "skills.text.tunnel":
    "Cava bajo tierra hasta 1 segundo (úsalo otra vez para salir): nada te puede golpear. Al salir lanzas a los enemigos cercanos y te crece una placa.",
  "skills.name.leaf-storm": "Tormenta de Hojas",
  "skills.text.leaf-storm":
    "Tres cuchillas de hoja giran a tu alrededor por 2.5 segundos, ralentizando y empujando enemigos, y luego estallan. Nada te empuja.",
  "skills.combo.pangrove": "Enganchado",
  "skills.combo.pangrove.text":
    "Lengua Gancho deja Enganchado a Pangrove. Metralla de Escamas dentro de 2.5 segundos hace 35% más de daño.",

  // Mossloth
  "skills.role.mossloth": "Jardinero del tiempo",
  "skills.bio.mossloth":
    "Un perezoso de tres dedos con un jardín de musgo en la espalda. El musgo crece si se queda quieto; planta semillas que crecen, ralentiza el tiempo mismo y cambia de lugar con toda la flojera.",
  "skills.name.seed-spit": "Escupe Semillas",
  "skills.text.seed-spit": "Escupe una semilla dura.",
  "skills.name.seedling": "Brote",
  "skills.text.seedling":
    "Planta una semilla donde apuntas (hasta 3). El primer enemigo que la pise recibe daño y queda Enraizado, más cuanto más haya crecido.",
  "skills.name.sloth-time": "Hora Perezosa",
  "skills.text.sloth-time":
    "Una burbuja donde apuntas por 3 segundos: los enemigos y sus disparos dentro van a un tercio de su velocidad.",
  "skills.name.lazy-swap": "Cambio Flojito",
  "skills.text.lazy-swap":
    "Cambia de lugar con el enemigo o brote tuyo más cercano a donde apuntas. Un enemigo cambiado queda ralentizado.",
  "skills.name.overgrowth": "Maleza Salvaje",
  "skills.text.overgrowth":
    "Un jardín salvaje donde apuntas por 2.5 segundos ralentiza a los enemigos encima y enraíza a quien siga ahí al final. Tus brotes florecen.",
  "skills.combo.mossloth": "Detenido",
  "skills.combo.mossloth.text":
    "Un brote activado por un enemigo con un estado dañino (en Hora Perezosa, ralentizado por un cambio, enraizado) hace 40% más de daño.",

  // Passives
  "skills.passive.plates": "Placas de Armadura",
  "skills.passive.plates.text":
    "Tres placas de hoja en tu espalda. Un golpe de 10 de daño o más rompe una, y solo pasa el 40%. Tras 2.5 segundos sin recibir daño vuelven a crecer, una cada 2 segundos. Metralla de Escamas las gasta; salir de Túnel hace crecer una.",
  "skills.passive.moss": "Musgo",
  "skills.passive.moss.text":
    "Quedarte quieto hace crecer musgo: una capa cada 0.5 segundos, hasta 5. Cada capa quita 5% del daño y cura 0.6 de vida por segundo; moverte lo suelta. Maleza Salvaje lo llena por completo.",
  // PvP rites: name, then what it changes.
  "skills.rite.voltkit-quick-lance": "Lanza Veloz",
  "skills.rite.voltkit-quick-lance.text":
    "Enfriamiento de Lanza Estática 8s → 6.5s.",
  "skills.rite.voltkit-tall-rod": "Vara Alta",
  "skills.rite.voltkit-tall-rod.text": "Pararrayos dura 4s en vez de 3s.",
  "skills.rite.voltkit-long-glide": "Planeo Largo",
  "skills.rite.voltkit-long-glide.text":
    "Planeo Estático dura 2s en vez de 1.4s.",
  "skills.rite.voltkit-hot-darts": "Dardos Calientes",
  "skills.rite.voltkit-hot-darts.text":
    "Dardo Chispa hace 7 de daño en vez de 6.",
  "skills.rite.voltkit-tailwind": "Viento a Favor",
  "skills.rite.voltkit-tailwind.text":
    "Enfriamiento de Planeo Estático 12s → 8s.",
  "skills.rite.voltkit-high-voltage": "Alto Voltaje",
  "skills.rite.voltkit-high-voltage.text":
    "La línea de Pararrayos hace 11 en vez de 10.",
  "skills.rite.cindrake-long-breath": "Aliento Largo",
  "skills.rite.cindrake-long-breath.text":
    "Cresta Llameante dura 0.7s en vez de 0.5s.",
  "skills.rite.cindrake-wide-eruption": "Erupción Amplia",
  "skills.rite.cindrake-wide-eruption.text":
    "La erupción de Salto de Magma es 30% más amplia.",
  "skills.rite.cindrake-deep-cracks": "Grietas Hondas",
  "skills.rite.cindrake-deep-cracks.text":
    "Grietas de Calor dura 3.5s en vez de 2.5s.",
  "skills.rite.cindrake-searing-snap": "Chasquido Abrasador",
  "skills.rite.cindrake-searing-snap.text":
    "Chasquido de Brasa hace 18 de daño en vez de 14.",
  "skills.rite.cindrake-solar-pillar": "Pilar del Sol",
  "skills.rite.cindrake-solar-pillar.text":
    "Pilar Solar hace erupción al instante y es 25% más amplio.",
  "skills.rite.cindrake-burning-cracks": "Grietas Ardientes",
  "skills.rite.cindrake-burning-cracks.text":
    "Grietas de Calor prende fuego a los enemigos.",
  "skills.rite.tidefin-deep-siphon": "Sifón Profundo",
  "skills.rite.tidefin-deep-siphon.text":
    "Sifón Branquial dura 3s en vez de 2.1s.",
  "skills.rite.tidefin-long-dash": "Impulso Largo",
  "skills.rite.tidefin-long-dash.text": "Impulso Fluvial llega 25% más lejos.",
  "skills.rite.tidefin-slipstream": "Rebufo",
  "skills.rite.tidefin-slipstream.text":
    "El arranque de velocidad de Doble de Marea dura 3s en vez de 2s.",
  "skills.rite.tidefin-long-needle": "Aguja Larga",
  "skills.rite.tidefin-long-needle.text": "Aguja de Marea vuela 25% más lejos.",
  "skills.rite.tidefin-whitewater": "Aguas Bravas",
  "skills.rite.tidefin-whitewater.text":
    "Impulso Fluvial lanza a un lado a los enemigos que atraviesa (un empuje fuerte) y hace 26 en vez de 20.",
  "skills.rite.tidefin-thirsty-gills": "Branquias Sedientas",
  "skills.rite.tidefin-thirsty-gills.text":
    "Sifón Branquial te devuelve todo el daño que hace en vez de la mitad.",
  "skills.rite.auralynx-swift-prism": "Prisma Veloz",
  "skills.rite.auralynx-swift-prism.text":
    "Disparo Prisma vuela 35% más rápido.",
  "skills.rite.auralynx-long-paw": "Zarpa Larga",
  "skills.rite.auralynx-long-paw.text": "Zarpa Rompedora llega 20% más lejos.",
  "skills.rite.auralynx-steady-guard": "Guardia Firme",
  "skills.rite.auralynx-steady-guard.text":
    "Guardia Facetada dura 2.2s en vez de 1.6s.",
  "skills.rite.auralynx-hard-jab": "Jab Duro",
  "skills.rite.auralynx-hard-jab.text":
    "Jab Prisma hace 14 de daño en vez de 12.",
  "skills.rite.auralynx-prism-burst": "Estallido Prisma",
  "skills.rite.auralynx-prism-burst.text":
    "Disparo Prisma explota al impactar y golpea a todos alrededor.",
  "skills.rite.auralynx-long-cage": "Jaula Larga",
  "skills.rite.auralynx-long-cage.text":
    "Jaula de Cristal dura 4s en vez de 2.5s y hace 28 en vez de 20.",
  "skills.rite.lumoth-dust-storm": "Tormenta de Polvo",
  "skills.rite.lumoth-dust-storm.text":
    "Polvo de Alas lanza 7 motas de 7 de daño en vez de 5 de 8.",
  "skills.rite.lumoth-wide-wings": "Alas Anchas",
  "skills.rite.lumoth-wide-wings.text": "Ojos Relámpago llega 20% más lejos.",
  "skills.rite.lumoth-long-kindle": "Avivar Largo",
  "skills.rite.lumoth-long-kindle.text": "Avivar dura 6.5s en vez de 5s.",
  "skills.rite.lumoth-bright-glint": "Destello Brillante",
  "skills.rite.lumoth-bright-glint.text":
    "Destello hace 7 de daño en vez de 6.",
  "skills.rite.lumoth-quick-flare": "Bengala Rápida",
  "skills.rite.lumoth-quick-flare.text":
    "Bengala Radiante carga en 0.15s en vez de 0.35s.",
  "skills.rite.lumoth-dazzle": "Deslumbrar",
  "skills.rite.lumoth-dazzle.text":
    "Ojos Relámpago aturde 0.9s en vez de 0.5s.",
  "skills.rite.mystowl-far-sight": "Vista Lejana",
  "skills.rite.mystowl-far-sight.text":
    "Rayo del Tercer Ojo llega 20% más lejos.",
  "skills.rite.mystowl-deep-hush": "Shhh Profundo",
  "skills.rite.mystowl-deep-hush.text": "Shhh es 20% más amplio.",
  "skills.rite.mystowl-long-cloak": "Capa Larga",
  "skills.rite.mystowl-long-cloak.text": "Capa de Alas dura 4s en vez de 3s.",
  "skills.rite.mystowl-heavy-dart": "Dardo Pesado",
  "skills.rite.mystowl-heavy-dart.text":
    "Dardo Mental hace 10 de daño en vez de 8.",
  "skills.rite.mystowl-mind-lock": "Bloqueo Mental",
  "skills.rite.mystowl-mind-lock.text":
    "Rayo del Tercer Ojo aturde 0.5s en vez de ralentizar.",
  "skills.rite.mystowl-deep-maze": "Laberinto Profundo",
  "skills.rite.mystowl-deep-maze.text": "Laberinto Mental es 35% más amplio.",
  "skills.rite.terradon-long-roll": "Rodada Larga",
  "skills.rite.terradon-long-roll.text":
    "Caparazón Rebote rueda 19 m en vez de 15 m.",
  "skills.rite.terradon-thick-moss": "Musgo Grueso",
  "skills.rite.terradon-thick-moss.text":
    "Al Caparazón recupera 27 de vida en vez de 21.",
  "skills.rite.terradon-wide-quake": "Sismo Amplio",
  "skills.rite.terradon-wide-quake.text": "Réplica llega 20% más lejos.",
  "skills.rite.terradon-heavy-swipe": "Barrido Pesado",
  "skills.rite.terradon-heavy-swipe.text":
    "Barrido Roca hace 18 de daño en vez de 15.",
  "skills.rite.terradon-old-mountain": "Montaña Ancestral",
  "skills.rite.terradon-old-mountain.text":
    "Montaña Despierta dura 5.5s en vez de 4s.",
  "skills.rite.terradon-deep-fault": "Falla Profunda",
  "skills.rite.terradon-deep-fault.text":
    "Réplica golpea por 8 en vez de 6 a quien se mueva.",
  "skills.rite.duskveil-deep-crawl": "Sombra Profunda",
  "skills.rite.duskveil-deep-crawl.text":
    "Sombra Reptante enraíza 0.7 segundos en vez de 0.4.",
  "skills.rite.duskveil-five-flames": "Cinco Llamas",
  "skills.rite.duskveil-five-flames.text":
    "Fuego Fantasma lanza 5 llamas en vez de 3.",
  "skills.rite.duskveil-long-watch": "Guardia Larga",
  "skills.rite.duskveil-long-watch.text":
    "Farol Embrujado dura 5.5s en vez de 4s.",
  "skills.rite.duskveil-bright-wisp": "Fuego Brillante",
  "skills.rite.duskveil-bright-wisp.text":
    "Fuego Fatuo hace 11 de daño en vez de 9.",
  "skills.rite.duskveil-bright-lantern": "Farol Brillante",
  "skills.rite.duskveil-bright-lantern.text":
    "Farol Embrujado dispara el doble de seguido.",
  "skills.rite.duskveil-long-hunt": "Caza Larga",
  "skills.rite.duskveil-long-hunt.text":
    "El espectro caza por 4.5 segundos en vez de 3.",
  "skills.rite.coilemur-long-lash": "Látigo Largo",
  "skills.rite.coilemur-long-lash.text": "Látigo Imán llega 20% más lejos.",
  "skills.rite.coilemur-tight-clamp": "Pinza Firme",
  "skills.rite.coilemur-tight-clamp.text":
    "Pinza Estática hace 32 de daño en vez de 28.",
  "skills.rite.coilemur-long-wire": "Cable Largo",
  "skills.rite.coilemur-long-wire.text":
    "Cable Vivo aguanta 3.5s en vez de 2.5s.",
  "skills.rite.coilemur-hot-coil": "Bobina Caliente",
  "skills.rite.coilemur-hot-coil.text":
    "Zarpazo Bobina hace 14 de daño en vez de 12.",
  "skills.rite.coilemur-quick-lash": "Látigo Rápido",
  "skills.rite.coilemur-quick-lash.text":
    "Enfriamiento de Látigo Imán 11s → 9s.",
  "skills.rite.coilemur-superconductor": "Superconductor",
  "skills.rite.coilemur-superconductor.text":
    "Electroimán es 25% más amplio y jala más fuerte.",
  "skills.rite.pyranda-big-chestnut": "Castañota",
  "skills.rite.pyranda-big-chestnut.text":
    "La explosión de Mortero de Castañas es 25% más amplia.",
  "skills.rite.pyranda-slow-burn": "Fuego Lento",
  "skills.rite.pyranda-slow-burn.text":
    "Brasas Ardientes duran 5.5s en vez de 4s.",
  "skills.rite.pyranda-long-curtain": "Cortina Larga",
  "skills.rite.pyranda-long-curtain.text":
    "Cortina de Brasas dura 4.5s en vez de 3s.",
  "skills.rite.pyranda-hot-lob": "Brasa Caliente",
  "skills.rite.pyranda-hot-lob.text":
    "Brasa Bombeada hace 12 de daño en vez de 10.",
  "skills.rite.pyranda-rapid-fire": "Fuego Rápido",
  "skills.rite.pyranda-rapid-fire.text":
    "Enfriamiento de Mortero de Castañas 8s → 5.5s.",
  "skills.rite.pyranda-harvest-storm": "Tormenta de Cosecha",
  "skills.rite.pyranda-harvest-storm.text":
    "Las explosiones de Tormenta de Castañas son 30% más amplias.",
  "skills.rite.glacelle-wide-ice": "Hielo Amplio",
  "skills.rite.glacelle-wide-ice.text": "Hielo Negro es 25% más amplio.",
  "skills.rite.glacelle-wide-bloom": "Flor Amplia",
  "skills.rite.glacelle-wide-bloom.text": "Flor de Escarcha es 20% más amplia.",
  "skills.rite.glacelle-long-breath": "Aliento Eterno",
  "skills.rite.glacelle-long-breath.text":
    "Aliento Helado dura 1.4s en vez de 1s.",
  "skills.rite.glacelle-sharp-rime": "Escarcha Filosa",
  "skills.rite.glacelle-sharp-rime.text":
    "Esquirla de Escarcha hace 9 de daño en vez de 8.",
  "skills.rite.glacelle-glacier": "Glaciar",
  "skills.rite.glacelle-glacier.text": "Hielo Negro dura 3.5s en vez de 2s.",
  "skills.rite.glacelle-permafrost": "Permafrost",
  "skills.rite.glacelle-permafrost.text":
    "Ventisca Blanca dura 3.6s y es 15% más amplia.",
  "skills.rite.halcyra-heavy-quill": "Pluma Pesada",
  "skills.rite.halcyra-heavy-quill.text":
    "Pluma Ancla amarra 2.2s en vez de 1.4s.",
  "skills.rite.halcyra-steady-aim": "Pulso Firme",
  "skills.rite.halcyra-steady-aim.text":
    "Tiro Enfocado carga en 0.25s en vez de 0.4s.",
  "skills.rite.halcyra-quick-rewind": "Rebobinado Rápido",
  "skills.rite.halcyra-quick-rewind.text":
    "Enfriamiento de Rebobinado Alción 17s → 12s.",
  "skills.rite.halcyra-keen-quill": "Pluma Afilada",
  "skills.rite.halcyra-keen-quill.text":
    "Pluma de Aura hace 9 de daño en vez de 8.",
  "skills.rite.halcyra-rapid-focus": "Enfoque Rápido",
  "skills.rite.halcyra-rapid-focus.text":
    "Enfriamiento de Tiro Enfocado 12s → 8s.",
  "skills.rite.halcyra-stunning-lance": "Lanza Aturdidora",
  "skills.rite.halcyra-stunning-lance.text":
    "Lanza del Horizonte también aturde 0.6s.",
  "skills.rite.sunbara-deep-spring": "Manantial Hondo",
  "skills.rite.sunbara-deep-spring.text": "Manantial Tibio es 25% más amplio.",
  "skills.rite.sunbara-big-yuzu": "Yuzote",
  "skills.rite.sunbara-big-yuzu.text":
    "El estallido de Yuzu al Aire es 30% más amplio.",
  "skills.rite.sunbara-wide-dawn": "Amanecer Amplio",
  "skills.rite.sunbara-wide-dawn.text": "Amanecer es 20% más amplio.",
  "skills.rite.sunbara-bright-seed": "Semilla Brillante",
  "skills.rite.sunbara-bright-seed.text":
    "Semilla Solar hace 8 de daño en vez de 7.",
  "skills.rite.sunbara-hot-spring": "Aguas Termales",
  "skills.rite.sunbara-hot-spring.text":
    "Manantial Tibio cura a los aliados 7 por pulso en vez de 5.",
  "skills.rite.sunbara-long-summer": "Verano Largo",
  "skills.rite.sunbara-long-summer.text": "Lazo Solar dura 5.5s en vez de 4s.",
  "skills.rite.astrabun-far-hop": "Salto Lejano",
  "skills.rite.astrabun-far-hop.text":
    "Salto Lunar llega a 7.6 m en vez de 6 m.",
  "skills.rite.astrabun-sticky-mochi": "Mochi Chicloso",
  "skills.rite.astrabun-sticky-mochi.text":
    "Machaca Mochi aturde 0.7s en vez de 0.45s.",
  "skills.rite.astrabun-gooey-mochi": "Mochi Derretido",
  "skills.rite.astrabun-gooey-mochi.text":
    "Mochi Pegajoso pega al suelo 1.5 segundos en vez de 0.9.",
  "skills.rite.astrabun-big-bop": "Mazazo Grande",
  "skills.rite.astrabun-big-bop.text": "Mazazo hace 16 de daño en vez de 14.",
  "skills.rite.astrabun-double-hop": "Doble Salto",
  "skills.rite.astrabun-double-hop.text":
    "Enfriamiento de Salto Lunar 7s → 5s.",
  "skills.rite.astrabun-harvest-moon": "Luna de Cosecha",
  "skills.rite.astrabun-harvest-moon.text":
    "Luna Llena cae al instante y es 20% más amplia.",
  "skills.rite.wombolder-long-burrow": "Túnel Largo",
  "skills.rite.wombolder-long-burrow.text":
    "Embestida Excavadora llega 20% más lejos.",
  "skills.rite.wombolder-heavy-boomerang": "Bumerán Pesado",
  "skills.rite.wombolder-heavy-boomerang.text":
    "Bumerán de Arbusto hace 14 de daño por pasada en vez de 11.",
  "skills.rite.wombolder-long-grudge": "Rencor Largo",
  "skills.rite.wombolder-long-grudge.text":
    "Pisotón Rencoroso provoca 1.6s en vez de 1.1s.",
  "skills.rite.wombolder-big-bump": "Pompazo Grande",
  "skills.rite.wombolder-big-bump.text":
    "Pompazo hace 18 de daño en vez de 16.",
  "skills.rite.wombolder-quick-burrow": "Excavación Rápida",
  "skills.rite.wombolder-quick-burrow.text":
    "Enfriamiento de Embestida Excavadora 9s → 6.5s.",
  "skills.rite.wombolder-avalanche": "Avalancha",
  "skills.rite.wombolder-avalanche.text":
    "La erupción de Derrumbe es 35% más amplia.",
  "skills.rite.shadopus-thick-ink": "Tinta Espesa",
  "skills.rite.shadopus-thick-ink.text":
    "Chorro de Tinta ciega 1.1s en vez de 0.7s.",
  "skills.rite.shadopus-sharp-ink": "Tinta Filosa",
  "skills.rite.shadopus-sharp-ink.text":
    "Golpe de Tinta hace 28 de daño en vez de 24.",
  "skills.rite.shadopus-deep-ink": "Tinta Profunda",
  "skills.rite.shadopus-deep-ink.text":
    "El sigilo de Nube de Tinta dura 3.5s en vez de 2.5s.",
  "skills.rite.shadopus-long-arms": "Brazos Largos",
  "skills.rite.shadopus-long-arms.text":
    "Latigazo Tentáculo llega 20% más lejos.",
  "skills.rite.shadopus-vanishing-act": "Acto de Magia",
  "skills.rite.shadopus-vanishing-act.text":
    "Enfriamiento de Nube de Tinta 15s → 10s.",
  "skills.rite.shadopus-leviathan": "Leviatán",
  "skills.rite.shadopus-leviathan.text": "Agarre Kraken llega 25% más lejos.",
  "skills.rite.pangrove-long-tongue": "Lengua Larga",
  "skills.rite.pangrove-long-tongue.text": "Lengua Gancho llega 25% más lejos.",
  "skills.rite.pangrove-sharp-plates": "Placas Filosas",
  "skills.rite.pangrove-sharp-plates.text":
    "Las cuchillas de Metralla de Escamas hacen 7 de daño en vez de 6.",
  "skills.rite.pangrove-deep-tunnel": "Túnel Profundo",
  "skills.rite.pangrove-deep-tunnel.text":
    "Túnel dura hasta 1.4s en vez de 1s.",
  "skills.rite.pangrove-sharp-scales": "Escamas Filosas",
  "skills.rite.pangrove-sharp-scales.text":
    "Barrido de Escamas hace 17 de daño en vez de 15.",
  "skills.rite.pangrove-upheaval": "Levantamiento",
  "skills.rite.pangrove-upheaval.text":
    "Salir de Túnel alcanza 3 m en vez de 2.2 m.",
  "skills.rite.pangrove-gale-force": "Vendaval",
  "skills.rite.pangrove-gale-force.text":
    "Tormenta de Hojas gira 4 cuchillas en vez de 3.",
  "skills.rite.mossloth-thicket": "Matorral",
  "skills.rite.mossloth-thicket.text": "Hasta 4 brotes a la vez en vez de 3.",
  "skills.rite.mossloth-wide-bubble": "Burbuja Amplia",
  "skills.rite.mossloth-wide-bubble.text":
    "La burbuja de Hora Perezosa es 20% más amplia.",
  "skills.rite.mossloth-lazier": "Más Flojito",
  "skills.rite.mossloth-lazier.text":
    "Enfriamiento de Cambio Flojito 11s → 9s.",
  "skills.rite.mossloth-hard-seed": "Semilla Dura",
  "skills.rite.mossloth-hard-seed.text":
    "Escupe Semillas hace 10 de daño en vez de 9.",
  "skills.rite.mossloth-deep-roots": "Raíces Hondas",
  "skills.rite.mossloth-deep-roots.text": "Los brotes enraízan 50% más tiempo.",
  "skills.rite.mossloth-long-nap": "Siesta Larga",
  "skills.rite.mossloth-long-nap.text": "Hora Perezosa dura 4.5s en vez de 3s.",
};
export default lines;
