# Spanish, second reading (blind)

The owner's order of 23 December: every translation is read again as a
native speaker would (issue #320). This is the second reader's list for
Spanish. It was written without opening the first reader's list or
`docs/story/read-through/`. The Spanish was read first, without the English;
the English came after, for the meaning.

Each finding gives the file and key, where the player meets it, today's
line, what is wrong and a new line. **WRONG MEANING** misleads the player.
**UNNATURAL** is a line that has to be read twice, that nobody would say, that
sounds translated, or that is odd in part of the Spanish-speaking world.
Taste alone is left out. No game file is changed here.

**In all:** 8,651 lines read (story 1,566, game 6,844 more, website 241).
114 findings kept after a second look, over 513 lines: 24 WRONG MEANING and
90 UNNATURAL. The new lines were not seen on a screen: check their width when
they go in.

## Part 1: the story

Read at these commits: chapter 1 `story-ch1-panels` 5f7fa8a1, chapters 2 and
3 `story-chapter-3` 4cda9d67, chapter 4 `story-chapter-4` b6e2736a, chapter 5
`story-chapter-5-comic` 5e17b76b (its words are newer than on `-5` and
`-5-words`), chapter 6 `story-chapter-6` a8678b52, chapter 7
`story-chapter-7` 9cdc39a6, finale `story-finale` c443172a.

1,566 lines read (story and world map, each key once), 24 findings kept
after a second look. Not findings: "amistoso" for a tussle, and "el Soñador"
for the player, which is the raid's name for that role on every screen.

**What holds up well.** Who speaks to whom is steady from chapter 1 to the
finale: everyone says "tú" to one and "ustedes" to several, never "vosotros";
the one "usted" is Waltz to Madame Sunny, and it fits. Each character keeps its own
speech: Terradon's slow "…", Tidelotl's "Por orden de la Corona", Prismell's
"cariño", Ladle's and Rinse's "corazón", Granny Maple's "mi vida", Pyranda's
stammer, Inkpurr and Snoozaku in small letters. The lines avoid guessing the
player's gender. No bubble is over 80 characters
(only the six chapter-end win lines are, 81 to 88).

**When the branches merge.** Older words are still on some branches; the
chapter 2 and 3 lines on `story-chapter-3` are the good ones.
`story.win.c3-t8` still shows in English on `story-chapter-5-comic`
(`c3-to-translate.ts`), and `story.sofar.c1.*` has only English on
`story-finale` (`c1-sofar.ts`).
`story.keeper.light.hang` on `story-chapter-6` says "Quédate quieto", which
assumes a male player; `story-chapter-3` has it fixed.

### 1. Chapter 1, last stage's name on the map · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/story/c1-es.ts` on `claude/story-chapter-3`
- **What is wrong:** "No pregunta" means "doesn't ask a question". The chapter's title and Cragmuff's own line say "no pide ayuda" (doesn't ask for help), so the payoff line and the stage name no longer match. Same on the chapter 4–7 and finale branches.
- `story.name.c1-t8` (23 → 25 characters)
  - today: Una montaña no pregunta
  - new: Una montaña no pide ayuda

### 2. Star goals, stage card · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/story/es.ts` on `claude/story-chapter-3`
- **What is wrong:** Reads as "win a round landing at most one hit of the skill", so a player would hold back their own skill. The goal is not being hit by it. The sister goals ("Que {skill} te dé…") are clear.
- `story.goal.skillHitsRound.one` (49 → 51 characters)
  - today: Gana una ronda con un golpe de {skill} como mucho
  - new: Gana una ronda sin que {skill} te dé más de una vez
- `story.goal.skillHitsRound.other` (51 → 53 characters)
  - today: Gana una ronda con {n} golpes de {skill} como mucho
  - new: Gana una ronda sin que {skill} te dé más de {n} veces

### 3. World map, chapter panel · UNNATURAL

- **File:** `apps/client/src/i18n/areas/storymap/es.ts` on `claude/story-chapter-3`
- **What is wrong:** One thing, two names. The result screen, the briefing and the server's messages call a stage "Fase"; only the map says "Etapa". "Etapa" is also the name of an Awakening stage. The two map lines are the cheapest to change.
- `storymap.stages` (6 → 5 characters)
  - today: Etapas
  - new: Fases
- `storymap.locked.stage` (30 → 29 characters)
  - today: Supera antes la etapa anterior
  - new: Supera antes la fase anterior

### 4. Chapter 1, last comic, last page · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c1-es.ts` on `claude/story-ch1-panels`
- **What is wrong:** The next chapter is announced as "Marea baja" but is called "Cuando baja la marea" everywhere else (chapter title, last stage, Tidelotl's line).
- `story.ch1.oneNight.next` (36 → 46 characters)
  - today: Capítulo 2 · Marea baja · Muy pronto
  - new: Capítulo 2 · Cuando baja la marea · Muy pronto

### 5. Chapter 1, before stage 2, page "copy" · Wombolder · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c1-es.ts` on `claude/story-ch1-panels`
- **What is wrong:** Has to be read twice: after "El Son desafina", "andan sueltos" has no subject, and it is the line that explains why Echoes attack.
- `story.ch1.shh.gotLoose` (65 → 67 characters)
  - today: El Son desafina y andan sueltos. Gánales un amistoso y se calman.
  - new: Con el Son desafinado, los Ecos andan sueltos. Gánales y se calman.

### 6. Chapter 1, "Sobre los Ecos" · Coach Cocoa · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c1-es.ts` on `claude/story-ch1-panels`
- **What is wrong:** The game writes "la Spire" with a small article in every other place.
- `story.ch1.coach.spire` (78 → 78 characters)
  - today: Cada amistoso hace sonar La Spire, esa torre. Y a veces el sonido no se apaga.
  - new: Cada amistoso hace sonar la Spire, esa torre. Y a veces el sonido no se apaga.

### 7. Chapter 2, opening, page "reply" · Tidefin · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c2-es.ts` on `claude/story-chapter-3`
- **What is wrong:** "Entonces tendrías que" copies "then you'd have to". After a real question, Spanish uses the plain future.
- `story.ch2.opening.keepUpWithMe` (56 → 55 characters)
  - today: ¿Quieres venir? Entonces tendrías que seguirme el ritmo.
  - new: ¿Quieres venir? Pues vas a tener que seguirme el ritmo.

### 8. Chapter 2, last comic · Terradon's note in the bottle · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c2-es.ts` on `claude/story-chapter-3`
- **What is wrong:** The note breaks off at "Ver a—" (go see—). Chapters 2 and 3 and the finale all quote it as "pregúntale al jardinero", so the clue and its quotes don't match.
- `story.ch2.night.noteToSelf` (78 → 78 characters)
  - today: Para no olvidar: la otra vez que falló el Son, lo arregló el jardinero. Ver a—
  - new: Para no olvidar: cuando falló el Son, lo arregló el jardinero. Preguntarle al—

### 9. Chapter 2, Tidelotl's fight, you in a bubble · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c2-es.ts` on `claude/story-chapter-3`
- **What is wrong:** "Machacar ataque" is "mashing" word for word, with no article; a Latin American player reads "crush attack". See the raid lines with the same phrase in part 2.
- `story.line.c2TidefinHoldStill` (43 → 38 characters)
  - today: Tidefin: ¡Sigue machacando ataque! ¡Ya voy!
  - new: Tidefin: ¡No dejes de atacar! ¡Ya voy!
- `story.line.c2GlacelleHoldStill` (49 → 44 characters)
  - today: Glacelle: Sigue machacando ataque. Yo me encargo.
  - new: Glacelle: No dejes de atacar. Yo me encargo.

### 10. Chapter 3, comic after stage 2, title · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c3-es.ts` on `claude/story-chapter-3`
- **What is wrong:** Double meaning: "corrida" as a noun or on its own is vulgar in Spain and in several Latin American countries, and here it stands alone in a big heading. The lines inside the comic ("se le están corriendo los bordes") are plain in context and can stay.
- `story.ch3.maze.title` (13 → 15 characters)
  - today: Tinta corrida
  - new: Bordes borrosos

### 11. Chapter 3, Inkpurr's stage, how to win · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c3-es.ts` on `claude/story-chapter-3`
- **What is wrong:** "Pega al que" without "le" is not said in Latin America, and "al apagarse todo" is written-manual Spanish on a line read in a hurry.
- `story.win.c3-t8` (84 → 84 characters)
  - today: Pega al que tiene sombra. Al apagarse todo, no pegues: llévale luz y quédate con él.
  - new: Pégale al que tiene sombra. Si se apaga todo, no pegues: llévale luz y no te alejes.

### 12. Chapter 5, Prismell's fight · Lumoth · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c5-es.ts` on `claude/story-chapter-5-comic`
- **What is wrong:** "Sharing is caring" has a set phrase in Spanish that everyone knows: "compartir es vivir". "Compartir es querer" sounds like a miss.
- `story.line.c5Sharing` (29 → 28 characters)
  - today: Lumoth: ¡Compartir es querer!
  - new: Lumoth: ¡Compartir es vivir!

### 13. Chapter 5, after stage 3 · Madame Sunny to Waltz · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c5-es.ts` on `claude/story-chapter-5-comic`
- **What is wrong:** "Pimpollo" (petal) is a rosebud in Argentina, a good-looking young man in Spain, and hardly used in Mexico. "Florecita" keeps the flower joke in every country.
- `story.ch5.mirrors.hush` (34 → 35 characters)
  - today: Shh, pimpollo. De eso no se habla.
  - new: Shh, florecita. De eso no se habla.
- `story.ch5.mirrors.nobodyAsked` (44 → 45 characters)
  - today: …Es que nadie se lo ha preguntado, pimpollo.
  - new: …Es que nadie se lo ha preguntado, florecita.

### 14. Chapter 5, after stage 6 · Halcyra · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c5-es.ts` on `claude/story-chapter-5-comic`
- **What is wrong:** "Dejé a Prismell en esto a solas" is not Spanish anyone says ("a solas" means in private), and this is the line where Halcyra admits its fault.
- `story.ch5.shade.allAlone` (55 → 71 characters)
  - today: Y dejé a Prismell en esto a solas. Por semanas. …Vamos.
  - new: Y yo dejé que Prismell cargara con esto sin nadie. Por semanas. …Vamos.

### 15. Chapter 5, before Prismell · Sunbara · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c5-es.ts` on `claude/story-chapter-5-comic`
- **What is wrong:** "Nadie puede más de sueño" mixes two idioms ("no poder más" and "caerse de sueño").
- `story.ch5.atrium.aLittle` (62 → 57 characters)
  - today: Ya nadie puede más de sueño. ¿Podrías bajar la luz un poquito?
  - new: Todos se caen de sueño. ¿Podrías bajar la luz un poquito?

### 16. Chapter 6, Lumiwick's fight · Cindrake to Pyranda · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c6-es.ts` on `claude/story-chapter-6`
- **What is wrong:** Double meaning: "cola" is also "bottom" in Argentina, Chile and Colombia, and "¡Arriba esa cola!" out of a picture is exactly that phrase. The other "cola" lines point at the tail and are fine.
- `story.line.c6TailUp` (39 → 41 characters)
  - today: Cindrake: ¡Arriba esa cola! ¡Tú puedes!
  - new: Cindrake: ¡Esa llama en alto! ¡Tú puedes!

### 17. Chapter 6, "Una lucecita" · Lumoth · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/c6-es.ts` on `claude/story-chapter-6`
- **What is wrong:** "Rió" has had no accent since the 2010 spelling rules ("rio"), and "rio" looks like a typo for "río". A small rewording avoids both.
- `story.ch6.wall.oneSpot` (56 → 67 characters)
  - today: En toda la noche no se rió. Mira siempre el mismo lugar.
  - new: En toda la noche no soltó ni una risa. Mira siempre el mismo lugar.

### 18. Finale, "everywhere" page, caption · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/finale-es.ts` on `claude/story-finale`
- **What is wrong:** "Se acabaron las muecas" (the grimaces ended) doesn't say whose, and the reader has to guess that everyone had been wincing at the sour note.
- `story.finale.stoppedWincing` (50 → 62 characters)
  - today: En todas partes, a la vez, se acabaron las muecas.
  - new: En todas partes, a la vez, todo el mundo dejó de hacer muecas.

### 19. Finale, star goal · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/es.ts` on `claude/story-finale`
- **What is wrong:** "Deja que te dé" has no subject: what hits you? The other finale goal already calls it a "topetazo".
- `story.goal.landsUnder` (32 → 36 characters)
  - today: Deja que te dé en menos de {s} s
  - new: Recibe su topetazo en menos de {s} s

### 20. Star goals for Inkpurr and Lumiwick · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/es.ts` on `claude/story-chapter-3`
- **What is wrong:** "Tú" hangs at the end, after the object. The neighbours put it after the verb ("Pisa tú las runas").
- `story.goal.pillars.gloomshade` (33 → 28 characters)
  - today: Vuelve a encender faroles tú ×{n}
  - new: Enciende tú los faroles ×{n}
- `story.goal.pillars.emberwing` (25 → 29 characters)
  - today: Enciende braseros tú ×{n}
  - new: Enciende tú los braseros ×{n}

### 21. Star goal, elite stages · UNNATURAL

- **File:** `apps/client/src/i18n/areas/story/es.ts` on `claude/story-chapter-3`
- **What is wrong:** Hard to parse at the first reading, and "la élite" means the elite as a class. The Spire says "el élite" for the enemy.
- `story.goal.dodgeBorrowed` (47 → 40 characters)
  - today: Que el movimiento prestado de la élite no te dé
  - new: Que no te dé el golpe prestado del élite

### 22. World map, stars didn't load · UNNATURAL

- **File:** `apps/client/src/i18n/areas/storymap/es.ts` on `claude/story-chapter-3`
- **What is wrong:** "Te mostramos un mapa nuevo" promises a new map; the player should learn that the stars are missing only on screen.
- `storymap.offline` (54 → 62 characters)
  - today: No cargaron tus estrellas. Te mostramos un mapa nuevo.
  - new: No cargaron tus estrellas. Por ahora, el mapa se ve sin ellas.

### 23. World map, a prize's card · UNNATURAL

- **File:** `apps/client/src/i18n/areas/storymap/es.ts` on `claude/story-chapter-3`
- **What is wrong:** "A tope" is slang from Spain, and "en ningún sitio" is also Spain's choice of word.
- `storymap.prize.onlyLine` (66 → 66 characters)
  - today: En ningún sitio. Solo en el modo Historia, así que presume a tope.
  - new: En ningún lado. Solo en el modo Historia, así que presúmelo mucho.

### 24. World map, first comic's card · UNNATURAL

- **File:** `apps/client/src/i18n/areas/storymap/es.ts` on `claude/story-chapter-3`
- **What is wrong:** "Botana" (snack) is Mexican only; in Spain it is not used and in Colombia few know it. "Palomitas" is understood everywhere and keeps the joke.
- `storymap.comic.line` (30 → 33 characters)
  - today: Así empieza todo. Trae botana.
  - new: Así empieza todo. Trae palomitas.

## Part 2: the game's words

Read on `main` at 636c1d02: all 6,984 Spanish lines in
`apps/client/src/i18n/areas/`, first in Spanish only, then each area beside
the English (none is missing). 140 of them are the story and world map lines
on `main`, which part 1 read in their newer form. 74 findings kept after a
second look, over 446 lines.

Many findings are one pattern over many lines, listed together, so that it
can be fixed in one pass. A line with two problems is listed once, with both
fixed. The names in the new lines were checked against the rest of the area
files; the lengths were not checked on a screen. The ones that grow most are
"Cuerpo a cuerpo" (Fighters filter), "Luchadores" (Lobby rail), "Fragmentos
del Vacío" (reward toasts) and "La Hora de las Brujas" (raid chapter).

**What holds up well.** Settings, chat, the fighters' quips, skills, front
page, Lobby and the missions' help read as if written in Spanish: funny,
warm, neutral. Opening ¿ and ¡ are in place in every line read, and the
only misspelt words found are the "reventar" ones.

**Where it doesn't.** The raids look like another translator's work: Spain's
"vosotros", Spain's vocabulary, commas in decimals, and their own names for
the fighters' skills. They need the most work, and the callouts first.

### 25. Raids, Inkpurr: curse callouts and guide · WRONG MEANING

- **Files:** `raid/data-es.ts`, `raid/ui-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "¡Maldito: aléjate de tu equipo…!" is an insult in every country ("You bastard: get away from your team!"), shouted at the player in mid-fight. The guide has the same word ("cerca de un maldito"). Say that a curse landed, not what the player is.
- `raid.cue.cursedTeam` (52 → 65 characters)
  - today: ¡Maldito: aléjate de tu equipo y busca luz de farol!
  - new: ¡Llevas una maldición: aléjate de tu equipo y busca luz de farol!
- `raid.cue.cursed` (48 → 61 characters)
  - today: ¡Maldito: sigue moviéndote y busca luz de farol!
  - new: ¡Llevas una maldición: sigue moviéndote y busca luz de farol!
- `raid.how.gloomshade.3.action.team` (97 → 94 characters)
  - today: Quédate en la luz del farol para quitarte maldiciones. Aléjate del equipo mientras estés maldito.
  - new: Quédate en la luz del farol para quitarte maldiciones. Aléjate del equipo mientras lleves una.
- `raid.attack.curse.tip` (128 → 139 characters)
  - today: Separaos: la maldición se pega a quien esté cerca de un maldito. Con tres cargas quedas Embrujado. La luz de un farol la limpia.
  - new: Sepárense: la maldición se le pega a quien esté cerca de alguien que ya la tiene. Con tres cargas te embruja. La luz de un farol la limpia.

### 26. Voltkit's line in the Lobby · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/quips/es.ts`
- **What is wrong:** "Se te para" said of a boy or a man means an erection in most of Latin America and in Spain. "El pelo" is only implied here ("se te para el tuyo"), so the double meaning is what is read first.
- `quips.voltkit.science` (44 → 42 characters)
  - today: Frota mi pelo y se te para el tuyo. Ciencia.
  - new: Frota mi pelo y el tuyo se eriza. Ciencia.

### 27. Raids, Cragmuff: the charge is coming at you · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/raid/ui-es.ts`
- **What is wrong:** "¡Vas tú!" means "your turn / you go". The warning is that the boss is charging at you, so a player may run in instead of getting ready.
- `raid.cue.chargeYou` (28 → 34 characters)
  - today: ¡Vas tú: atrae la embestida!
  - new: ¡Viene por ti: atrae la embestida!
- `raid.cue.chargeYouTeach` (44 → 50 characters)
  - today: ¡Vas tú: lleva la embestida contra un pilar!
  - new: ¡Viene por ti: lleva la embestida contra un pilar!

### 28. Starting screen, server waking up · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/front/es.ts`
- **What is wrong:** "Entrarás solo" reads as "you will go in alone". The English means "by itself, without pressing anything".
- `front.curtain.waking` (68 → 79 characters)
  - today: El servidor se está despertando. Entrarás solo en cuanto esté listo.
  - new: El servidor se está despertando. Entrarás automáticamente en cuanto esté listo.

### 29. Friends, button that keeps a friend · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/players/es.ts`
- **What is wrong:** "Dejar" is also "to leave, to drop", which is the opposite button. This is the answer to "remove this friend?".
- `players.friends.keep` (5 → 9 characters)
  - today: Dejar
  - new: Conservar

### 30. PLAY, the mode you played last · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/hub/es.ts`
- **What is wrong:** "Lo último" means "the latest thing", so the mode looks new.
- `hub.modes.last` (9 → 13 characters)
  - today: Lo último
  - new: Último jugado

### 31. Photo too big · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/misc/es.ts`
- **What is wrong:** Says "that photo could not be taken so small". The game failed to shrink it.
- `misc.photo.small` (55 → 59 characters)
  - today: No se pudo hacer esa foto tan pequeña. Prueba con otra.
  - new: No se pudo reducir lo suficiente esa foto. Prueba con otra.

### 32. Share, when the phone doesn't open it · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/misc/es.ts`
- **What is wrong:** "Guardar imagen se queda con la foto" = "Save image keeps the photo for itself". The player is not told to press the button.
- `misc.share.failedSave` (64 → 73 characters)
  - today: Aquí no se abrió compartir. Guardar imagen se queda con la foto.
  - new: Aquí no se abrió compartir. Usa Guardar imagen para quedarte con la foto.

### 33. Plaza photos: buttons that don't exist · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/plaza/es.ts`
- **What is wrong:** The text sends the player to "Guardar en álbum" and "Guardar imagen", but the buttons say "Al álbum" (`plaza.photo.save`) and "Descargar" (`plaza.photo.keep`).
- `plaza.album.emptyText` (59 → 51 characters)
  - today: Toma una en el Rincón de fotos y presiona Guardar en álbum.
  - new: Toma una en el Rincón de fotos y presiona Al álbum.
- `plaza.album.errorText` (66 → 61 characters)
  - today: Este navegador no guarda fotos. Usa Guardar imagen en la polaroid.
  - new: Este navegador no guarda fotos. Usa Descargar en la polaroid.
- `plaza.photo.cantKeep` (59 → 54 characters)
  - today: Este navegador no pudo guardar la foto. Usa Guardar imagen.
  - new: Este navegador no pudo guardar la foto. Usa Descargar.

### 34. Void Shards guide · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/fighters/es.ts`
- **What is wrong:** "Cortar la recompensa de una racha" = cutting short a reward. The shards are for collecting the bounty on somebody's streak.
- `fighters.guide.bounty` (33 → 34 characters)
  - today: Cortar la recompensa de una racha
  - new: Cobrar la recompensa por una racha

### 35. Weekly arcade, Crown Chase · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/progress/es.ts`
- **What is wrong:** "Colina" is a real hill. The player looks for a hill; what moves is a zone.
- `progress.journey.arcade.crown-chase.text` (88 → 86 characters)
  - today: Persigue la colina que se mueve. Mantenla sin rivales 18 segundos o noquea al otro lado.
  - new: Persigue la zona que se mueve. Mantenla sin rivales 18 segundos o noquea al otro lado.

### 36. Spire route, rest stop · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/spire/es.ts`
- **What is wrong:** "Campo" is a field or the countryside. A camp is "campamento".
- `spire.route.camp` (5 → 10 characters)
  - today: Campo
  - new: Campamento

### 37. Raid, Dreamer calls a rune too fast · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/server/es.ts`
- **What is wrong:** "Pedir una runa" = ask for a rune, and "llamadas" = phone calls. The buttons in the same fight say "Anunciar".
- `server.raid.rune` (78 → 79 characters)
  - today: Solo el Soñador despierto puede pedir una runa. Espera un poco entre llamadas.
  - new: Solo el Soñador despierto puede anunciar una runa. Espera un poco entre avisos.

### 38. Shop skins, "for its sprout" · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/shop/es.ts`
- **What is wrong:** "Por brote" and "por yuzu" read as "per sprout" and "per yuzu" (one antenna for each). The dish takes the place of the sprout.
- `shop.skin.terradon-tank-mk2.text` (59 → 68 characters)
  - today: Blindaje oliva, una antena radar por brote y luces naranjas
  - new: Blindaje oliva, una antena radar en lugar del brote y luces naranjas
- `shop.skin.terradon-world-shell.text` (73 → 82 characters)
  - today: Cuernos de carnero, cristales de obsidiana por brote y caparazón con púas
  - new: Cuernos de carnero, cristales de obsidiana en lugar del brote y caparazón con púas
- `shop.skin.sunbara-solar-mech.text` (60 → 69 characters)
  - today: Placas canela, antena radar por yuzu y núcleo solar turquesa
  - new: Placas canela, antena radar en lugar del yuzu y núcleo solar turquesa

### 39. Shop, the snow globe · WRONG MEANING

- **Files:** `quips/es.ts`, `shop/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "Bola de Nieve" is a snowball, and Terradon's Snowball skin has the very same name (`shop.skin.terradon-snowball`). The glass toy is an "esfera de nieve" in Latin America and is understood in Spain.
- `shop.skin.glacelle-snow-globe` (13 → 15 characters)
  - today: Bola de Nieve
  - new: Esfera de Nieve
- `shop.look.winter-victory` (19 → 21 characters)
  - today: Final Bola de Nieve
  - new: Final Esfera de Nieve
- `shop.look.winter-victory.text` (41 → 43 characters)
  - today: Una bola de nieve se agita a tu alrededor
  - new: Una esfera de nieve se agita a tu alrededor
- `quips.glacelle.snowGlobe` (35 → 37 characters)
  - today: ¡Giro! Ahora soy un globo de nieve.
  - new: ¡Giro! Ahora soy una esfera de nieve.

### 40. Shop, party pet · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/shop/es.ts`
- **What is wrong:** Says it dressed up for a party nobody invited it to, which is sad. The joke is that it is always ready, invited or not.
- `shop.pet.pet-quillpup-party.text` (52 → 46 characters)
  - today: Se arregló para una fiesta a la que nadie lo invitó.
  - new: Siempre listo para la fiesta, lo inviten o no.

### 41. Titles, Good Sport · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/shop/es.ts`
- **What is wrong:** "Buen Deportista" is a good athlete. The title is paid for GGs from others, so it is about fair play.
- `shop.title.good-sport` (15 → 12 characters)
  - today: Buen Deportista
  - new: Juego Limpio

### 42. Home screen tour, first button · WRONG MEANING

- **File:** `apps/client/src/i18n/areas/hub/es.ts`
- **What is wrong:** The tour points at "Luchadores", but that button is called "Elenco", a word used nowhere else in the game. The screen it opens is "Luchadores" (`fighters.title`). Check the width on the rail at 667 px.
- `hub.rail.fighters` (6 → 10 characters)
  - today: Elenco
  - new: Luchadores

### 43. Spelling: "reviéntalas" · UNNATURAL

- **Files:** `raid/data-es.ts`, `spire/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "Revuéntalas" is not a word (reventar → revienta), and "Revientalas" lacks its accent. Two of them are Spire warnings shown in the fight.
- `spire.mechanic.bubbles.hint` (70 → 70 characters)
  - today: esquiva las burbujas lentas o revuéntalas: si te pegan, te inmovilizan
  - new: esquiva las burbujas lentas o reviéntalas: si te pegan, te inmovilizan
- `spire.mechanic.bubbles.cue` (43 → 43 characters)
  - today: ¡Vienen burbujas, esquívalas o revuéntalas!
  - new: ¡Vienen burbujas, esquívalas o reviéntalas!
- `raid.attack.dream-bubbles.summary` (58 → 58 characters)
  - today: Burbujas lentas te siguen. Revientalas o sigue moviéndote.
  - new: Burbujas lentas te siguen. Reviéntalas o sigue moviéndote.

### 44. Friends and Ranks didn't load · UNNATURAL

- **File:** `apps/client/src/i18n/areas/players/es.ts`
- **What is wrong:** Plural subject, singular adjective ("Amigos no disponible").
- `players.friends.problem` (20 → 21 characters)
  - today: Amigos no disponible
  - new: Amigos no disponibles
- `players.friends.recentProblem` (23 → 24 characters)
  - today: Recientes no disponible
  - new: Recientes no disponibles
- `players.ranks.problem` (20 → 21 characters)
  - today: Rangos no disponible
  - new: Rangos no disponibles
- `players.ranks.friendsProblem` (30 → 31 characters)
  - today: Rangos de amigos no disponible
  - new: Rangos de amigos no disponibles

### 45. Boss defeated · UNNATURAL

- **Files:** `match/es.ts`, `raid/ui-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** Breaks for the Storm Twins, who are two ("¡Storm Twins derrotado!").
- `raid.result.won` (18 → 19 characters)
  - today: ¡{boss} derrotado!
  - new: ¡Venciste a {boss}!
- `match.watch.raidWon` (18 → 20 characters)
  - today: ¡{boss} derrotado!
  - new: ¡Vencieron a {boss}!

### 46. Plaza, one person says no · UNNATURAL

- **File:** `apps/client/src/i18n/areas/plaza/es.ts`
- **What is wrong:** One person was asked, so "Dijeron" (they, several) puzzles. The English singular "they" was copied.
- `plaza.pair.laterThey` (24 → 21 characters)
  - today: Dijeron que mejor luego.
  - new: Dijo que mejor luego.

### 47. Pets, a new skin bought · UNNATURAL

- **File:** `apps/client/src/i18n/areas/progress/es.ts`
- **What is wrong:** "Vístelo a {pet}" is not grammatical: it dresses "it" and the pet at once.
- `progress.pets.dressIn` (38 → 38 characters)
  - today: ¡Tuyo! Vístelo a {pet} en Mis mascotas
  - new: ¡Tuyo! Pónselo a {pet} en Mis mascotas

### 48. Getting started, footer · UNNATURAL

- **File:** `apps/client/src/i18n/areas/welcome/es.ts`
- **What is wrong:** "3 de 9 hechos · oculta": the second adjective has no noun to agree with.
- `welcome.guide.footHidden` (46 → 51 characters)
  - today: {count} de {total} hechos · oculta en el Lobby
  - new: {count} de {total} hechos · guía oculta en el Lobby

### 49. Friend request already sent · UNNATURAL

- **File:** `apps/client/src/i18n/areas/players/es.ts`
- **What is wrong:** "Pedido" is an order (food, a parcel) in Latin America. The other states read "Invitado", "Amigo".
- `players.friends.asked` (6 → 7 characters)
  - today: Pedido
  - new: Enviada

### 50. "Coger" in the raids · UNNATURAL

- **Files:** `raid/data-es.ts`, `raid/ui-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "Coger" is the vulgar word for sex in Mexico, Argentina and most of Latin America. "Coge energía" is a live buff label.
- `raid.chapter.prismatail.1.detail` (433 → 438 characters)
  - today: Ponte en el anillo del tragaluz para coger el rayo. La luz viaja hasta 6 m entre jugadores y postes espejo, y 5,2 m hasta el corazón. Junto a un espejo, pulsa Girar espejo para girar su flecha 45°. Una cadena mantenida 1,2 segundos (1 en solitario) rompe el escudo 5 segundos. Llevar luz quema 6 de vida por segundo y las lanzas buscan a quien la lleva. Cuando el corazón se cierra, los espejos que llevaron la luz parpadean y giran.
  - new: Ponte en el anillo del tragaluz para recibir el rayo. La luz viaja hasta 6 m entre jugadores y postes espejo, y 5.2 m hasta el corazón. Junto a un espejo, presiona Girar espejo para girar su flecha 45°. Una cadena mantenida 1.2 segundos (1 en solitario) rompe el escudo 5 segundos. Llevar luz quema 6 de vida por segundo y las lanzas buscan a quien la lleva. Cuando el corazón se cierra, los espejos que llevaron la luz parpadean y giran.
- `raid.rite.sharing.text` (66 → 66 characters)
  - today: Coger energía da a los aliados cercanos 12 de carga de Definitiva.
  - new: Tomar energía da a los aliados cercanos 12 de carga de Definitiva.
- `raid.buff.sharing.trigger` (28 → 28 characters)
  - today: Coge energía → reparte carga
  - new: Toma energía → reparte carga

### 51. Words with a second meaning · UNNATURAL

- **Files:** `plaza/es.ts`, `raid/data-es.ts`, `skills/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "Resacoso" is "hungover". "Faja" is a girdle (Tidefin's own line calls it "banda"). "Cacho" is slang in several countries: a horn, a cheating partner, a joint.
- `skills.bio.tidefin` (102 → 103 characters)
  - today: Un ajolote duelista con faja de río. El luchador más rápido: pica, se escabulle, se regenera y remata.
  - new: Un ajolote duelista con banda de río. El luchador más rápido: pica, se escabulle, se regenera y remata.
- `plaza.fish.name.dawn-dace` (14 → 16 characters)
  - today: Cacho del Alba
  - new: Sardina del Alba
- `raid.trait.rip-current` (8 → 15 characters)
  - today: Resacoso
  - new: Corriente Brava

### 52. "Vosotros" outside the raids · UNNATURAL

- **Files:** `hub/es.ts`, `misc/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The game speaks to several players as "ustedes" everywhere else. "Vuestra peña" and "Quedad" are only said in Spain, and "le invitas" is Spain's "le".
- `hub.modes.ffa.party2` (45 → 44 characters)
  - today: Vosotros dos + dos bots, cada quien a lo suyo
  - new: Ustedes dos + dos bots, cada quien a lo suyo
- `hub.pick.roulette.textUs` (74 → 69 characters)
  - today: Cada ronda todos reciben un luchador al azar. Sin bots: solo vuestra peña.
  - new: Cada ronda todos reciben un luchador al azar. Sin bots: solo ustedes.
- `hub.pick.botSeatLine` (26 → 25 characters)
  - today: Entra cuando estéis listos
  - new: Entra cuando estén listos
- `misc.invite.partyNote` (39 → 30 characters)
  - today: Quedad juntos en el vestíbulo y a jugar
  - new: Júntense en el Lobby y a jugar
- `hub.seat.kick.backWhat` (27 → 27 characters)
  - today: Solo si le invitas otra vez
  - new: Solo si lo invitas otra vez

### 53. Skill names in the raids · UNNATURAL

- **File:** `apps/client/src/i18n/areas/raid/data-es.ts`
- **What is wrong:** The raid pages and tips call 17 skills by other names than the fighter's own page (`skills.name.*`), so a player can't find the skill a tip tells them to use. "Guardia Faceta" on one, "Guardia Facetada" on the other. The new lines use the fighter's page. "Braced" too: "En guardia" here, "Firme" on the skill.
- `raid.skill.overgrowth` (6 → 14 characters)
  - today: Maleza
  - new: Maleza Salvaje
- `raid.skill.kindle` (7 → 6 characters)
  - today: Prender
  - new: Avivar
- `raid.perk.storm-twins.wombolder` (83 → 78 characters)
  - today: En guardia, paras del todo la Carga Gemela y sumas 15 de aturdimiento a ese gemelo.
  - new: Firme, paras del todo la Carga Gemela y sumas 15 de aturdimiento a ese gemelo.
- `raid.attack.glare.tip` (143 → 145 characters)
  - today: Apunta lejos del jefe cuando se llene el aviso del ojo. En táctil, mantén Apartar vista. La Capa Alada de Mystowl protege a los aliados dentro.
  - new: Apunta lejos del jefe cuando se llene el aviso del ojo. En táctil, mantén Apartar vista. La Capa de Alas de Mystowl protege a los aliados dentro.
- `raid.attack.dive-bomb.tip` (120 → 122 characters)
  - today: Apártate del carril fijado. El picado deja una estela de fuego 4 segundos. Auralynx puede reflejarlo con Guardia Faceta.
  - new: Apártate del carril fijado. El picado deja una estela de fuego 4 segundos. Auralynx puede reflejarlo con Guardia Facetada.
- `raid.attack.link-beam.tip` (135 → 137 characters)
  - today: Salta la cinta brillante o sal de su camino. Desde la fase 2 los postes de cobre la curvan. Guardia Faceta la refleja contra un gemelo.
  - new: Salta la cinta brillante o sal de su camino. Desde la fase 2 los postes de cobre la curvan. Guardia Facetada la refleja contra un gemelo.
- `raid.attack.volley.tip` (89 → 91 characters)
  - today: Sal del cono o pon un pilar entre tú y el jefe. La Guardia Faceta de Auralynx lo bloquea.
  - new: Sal del cono o pon un pilar entre tú y el jefe. La Guardia Facetada de Auralynx lo bloquea.
- `raid.perk.gloomshade.sunbara` (93 → 91 characters)
  - today: Los aliados dentro de tu manantial, o sujetos por tu Enlace Solar, se limpian de maldiciones.
  - new: Los aliados dentro de tu manantial, o sujetos por tu Lazo Solar, se limpian de maldiciones.
- `raid.skill.facet-guard` (14 → 16 characters)
  - today: Guardia Faceta
  - new: Guardia Facetada
- `raid.skill.wing-cloak` (10 → 12 characters)
  - today: Capa Alada
  - new: Capa de Alas
- `raid.skill.warm-spring` (16 → 15 characters)
  - today: Manantial Cálido
  - new: Manantial Tibio
- `raid.skill.mochi-pound` (14 → 13 characters)
  - today: Machaque Mochi
  - new: Machaca Mochi
- `raid.skill.burrow-rush-and-landslide` (23 → 31 characters)
  - today: Excavación Veloz y Alud
  - new: Embestida Excavadora y Derrumbe
- `raid.skill.tongue-grapple` (13 → 13 characters)
  - today: Lengua Garfio
  - new: Lengua Gancho
- `raid.skill.radiant-flare` (17 → 16 characters)
  - today: Destello Radiante
  - new: Bengala Radiante
- `raid.skill.warm-spring-and-sunlink` (31 → 28 characters)
  - today: Manantial Cálido y Enlace Solar
  - new: Manantial Tibio y Lazo Solar
- `raid.skill.landslide` (4 → 8 characters)
  - today: Alud
  - new: Derrumbe
- `raid.skill.crest-flare` (18 → 16 characters)
  - today: Destello de Cresta
  - new: Cresta Llameante
- `raid.skill.shade-crawl` (14 → 15 characters)
  - today: Reptar Sombrío
  - new: Sombra Reptante
- `raid.skill.river-dash` (15 → 15 characters)
  - today: Carrera Fluvial
  - new: Impulso Fluvial
- `raid.skill.wing-dust` (11 → 13 characters)
  - today: Polvo Alado
  - new: Polvo de Alas
- `raid.skill.aura-quill-and-focus-shot` (31 → 29 characters)
  - today: Pluma de Aura y Disparo Certero
  - new: Pluma de Aura y Tiro Enfocado
- `raid.skill.focus-shot` (15 → 13 characters)
  - today: Disparo Certero
  - new: Tiro Enfocado
- `raid.skill.grudge-thump` (15 → 17 characters)
  - today: Golpe Rencoroso
  - new: Pisotón Rencoroso

### 54. The raids speak Spain's Spanish: "vosotros" · UNNATURAL

- **Files:** `raid/data-es.ts`, `raid/ui-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The whole raid area says "Separaos", "Juntaos", "Poneos", "os reanimáis"; the rest of the game, the Spire with the same bosses included, says "ustedes". It is heaviest on the callouts, which must be understood in half a second. A few lines mixed "tú" and "vosotros" in one sentence; the new ones keep to one.
- `raid.attack.chain-lightning.summary` (64 → 65 characters)
  - today: Un jugador marcado inicia la cadena. Separaos para que no salte.
  - new: Un jugador marcado inicia la cadena. Sepárense para que no salte.
- `raid.attack.chain-lightning.tip` (151 → 146 characters)
  - today: Separaos más de 4 m. El rayo salta hasta tres jugadores. Voltkit lo absorbe y gana 15 de carga de Definitiva; Toma de Tierra impide que salte desde ti.
  - new: Sepárense más de 4 m. El rayo salta hasta tres jugadores. Voltkit lo absorbe y gana 15 de carga de Definitiva; A Tierra impide que salte desde ti.
- `raid.attack.share.tip` (115 → 116 characters)
  - today: Juntaos sobre el jugador marcado para repartir el daño del meteorito. En solitario, sal del círculo cuando se fije.
  - new: Júntense sobre el jugador marcado para repartir el daño del meteorito. En solitario, sal del círculo cuando se fije.
- `raid.attack.whale-song.tip` (104 → 103 characters)
  - today: Quédate dentro de la Zona Tranquila turquesa hasta que acabe el ronquido. Cabéis todos, pero es pequeña.
  - new: Quédate dentro de la Zona Tranquila turquesa hasta que acabe el ronquido. Caben todos, pero es pequeña.
- `raid.attack.twin-dream.summary` (68 → 70 characters)
  - today: Dos Soñadores ven la mitad de las runas cada uno. Avisad por turnos.
  - new: Dos Soñadores ven la mitad de las runas cada uno. Anuncien por turnos.
- `raid.attack.twin-dream.tip` (201 → 203 characters)
  - today: Dos Soñadores comparten un sueño: cada uno ve solo sus runas (las del otro salen como ?). Avisad por turnos y pisad las plataformas en orden. En solitario el sueño se borra tras un vistazo: recuérdalo.
  - new: Dos Soñadores comparten un sueño: cada uno ve solo sus runas (las del otro salen como ?). Anuncien por turnos y pisen las plataformas en orden. En solitario el sueño se borra tras un vistazo: recuérdalo.
- `raid.attack.bound-wicks.tip` (238 → 239 characters)
  - today: Una mecha encendida une los braseros: solo prenden mientras cada anillo unido tiene a alguien dentro. Encendedlos juntos antes de que se consuma la mecha o se rompe: sale una Contrallama de cada brasero unido y se apagan todas las llamas.
  - new: Una mecha encendida une los braseros: solo prenden mientras cada anillo unido tiene a alguien dentro. Enciéndanlos juntos antes de que se consuma la mecha o se rompe: sale una Contrallama de cada brasero unido y se apagan todas las llamas.
- `raid.attack.mirror-charge.tip` (243 → 247 characters)
  - today: Fizz lleva la carga + y Crackle la −, y cada jugador queda marcado + o −. Solo los golpes del signo contrario descargan a un gemelo (el mismo signo rebota). Descarga a los dos antes de que se acabe: separaos, o el gemelo cargado se sobrecarga.
  - new: Fizz lleva la carga + y Crackle la −, y cada jugador queda marcado + o −. Solo los golpes del signo contrario descargan a un gemelo (el mismo signo rebota). Sepárense y descarguen a los dos antes de que se acabe, o el gemelo cargado se sobrecarga.
- `raid.attack.short-circuit.summary` (67 → 69 characters)
  - today: Poneos juntos sobre el rayo sobrecargado para repartir la descarga.
  - new: Pónganse juntos sobre el rayo sobrecargado para repartir la descarga.
- `raid.attack.short-circuit.tip` (199 → 202 characters)
  - today: Los gemelos sobrecargan su enlace: un rayo grueso que no se puede saltar. Quienes estén encima cuando dispare reparten la descarga; si no hay nadie, el arco cruza toda la pista. Poneos encima juntos.
  - new: Los gemelos sobrecargan su enlace: un rayo grueso que no se puede saltar. Quienes estén encima cuando dispare reparten la descarga; si no hay nadie, el arco cruza toda la cancha. Pónganse encima juntos.
- `raid.info.tidewyrm.blurb` (197 → 190 characters)
  - today: Un ajolote travieso que se cree el señor de las mareas, con una perla en la frente. Atrae su zambullida a tierra, compartid las islas cuando suba la marea y sacad a vuestros amigos de las burbujas.
  - new: Un ajolote travieso que se cree el señor de las mareas, con una perla en la frente. Atrae su zambullida a tierra, comparte las islas cuando suba la marea y saca a tus amigos de las burbujas.
- `raid.info.gloomshade.blurb` (183 → 195 characters)
  - today: Un duende redondito de tinta viva con orejas de gato y cola de luna creciente. Mantén los faroles encendidos, encuentra al real entre sus copias y separaos cuando avance la maldición.
  - new: Un duende redondito de tinta viva con orejas de gato y cola de luna creciente. Mantén los faroles encendidos, encuentra al real entre sus copias y aléjate de los demás cuando avance la maldición.
- `raid.info.prismatail.blurb` (236 → 236 characters)
  - today: Un caracol presumido y brillante con caparazón en espiral de cristal prisma que parte la luz en arcoíris. Su corazón brilla en la espiral tras un escudo: pasad el rayo de sol de jugador en jugador hasta el corazón para romper el escudo.
  - new: Un caracol presumido y brillante con caparazón en espiral de cristal prisma que parte la luz en arcoíris. Su corazón brilla en la espiral tras un escudo: pasen el rayo de sol de jugador en jugador hasta el corazón para romper el escudo.
- `raid.info.storm-twins.blurb` (154 → 155 characters)
  - today: Dos medusas de trueno flotantes unidas por una cinta chisporroteante. Emparejaos con cargas opuestas y derribad a los dos antes de que uno reviva al otro.
  - new: Dos medusas de trueno flotantes unidas por una cinta chisporroteante. Emparéjense con cargas opuestas y derriben a los dos antes de que uno reviva al otro.
- `raid.chapter.grumblecrag.2.objective` (51 → 53 characters)
  - today: Rompe pilares. Juntaos para los golpes compartidos.
  - new: Rompan pilares. Júntense para los golpes compartidos.
- `raid.chapter.grumblecrag.2.detail` (141 → 142 characters)
  - today: Un segundo golpe sigue al primero, las erupciones persiguen a un jugador y un meteorito marca a otro: juntaos sobre él para repartir el daño.
  - new: Un segundo golpe sigue al primero, las erupciones persiguen a un jugador y un meteorito marca a otro: júntense sobre él para repartir el daño.
- `raid.chapter.tidewyrm.2.objective` (43 → 44 characters)
  - today: Compartid las islas. Sacad a los atrapados.
  - new: Compartan las islas. Saquen a los atrapados.
- `raid.chapter.gloomshade.2.objective` (47 → 50 characters)
  - today: Encuentra al real. Separaos de las maldiciones.
  - new: Encuentren al real. Sepárense por las maldiciones.
- `raid.chapter.somnara.3.detail` (193 → 195 characters)
  - today: Los ataques siguen mientras la secuencia está activa. Algunos sueños salen al revés: la flecha significa leer de derecha a izquierda. Separaos para las estrellas y juntaos en la Zona Tranquila.
  - new: Los ataques siguen mientras la secuencia está activa. Algunos sueños salen al revés: la flecha significa leer de derecha a izquierda. Sepárense para las estrellas y júntense en la Zona Tranquila.
- `raid.chapter.emberwing.2.detail` (365 → 366 characters)
  - today: Quédate 2 segundos en un brasero. En equipo las llamas duran 5 segundos; en solitario, 11. Cuando arden dos, Lumiwick lanza fuego sobre el último: enciéndelo por el lado despejado. Derribarlo expone a Lumiwick 5 segundos y encoge las zonas de fuego. El cuerpo a cuerpo no le da en el aire; el daño a distancia se reduce a la mitad. Separaos con las Marcas de Calor.
  - new: Quédate 2 segundos en un brasero. En equipo las llamas duran 5 segundos; en solitario, 11. Cuando arden dos, Lumiwick lanza fuego sobre el último: enciéndelo por el lado despejado. Derribarlo expone a Lumiwick 5 segundos y encoge las zonas de fuego. El cuerpo a cuerpo no le da en el aire; el daño a distancia se reduce a la mitad. Sepárense con las Marcas de Calor.
- `raid.chapter.storm-twins.1.objective` (65 → 69 characters)
  - today: Vigila las dos barras. Salta el enlace y separaos de las cadenas.
  - new: Vigilen las dos barras. Salten el enlace y sepárense por las cadenas.
- `raid.chapter.storm-twins.2.objective` (62 → 62 characters)
  - today: Juntad signos opuestos. Sigue el rayo por los postes de cobre.
  - new: Junten signos opuestos. Sigan el rayo por los postes de cobre.
- `raid.chapter.ascendant.somnara.1.objective` (72 → 73 characters)
  - today: Escucha el aviso cuando suba la Marea Onírica. Compartid el Sueño Doble.
  - new: Escuchen el aviso cuando suba la Marea Onírica. Compartan el Sueño Doble.
- `raid.chapter.ascendant.prismatail.3.detail` (195 → 194 characters)
  - today: Su ritmo se acelera. Los halos se cierran donde sueles esquivar, y quedarte quieto atacando te gana una lanza. Un Eclipse mueve los dos tragaluces: separaos y rehaced las dos rutas en 3 segundos.
  - new: Su ritmo se acelera. Los halos se cierran donde sueles esquivar, y quedarte quieto atacando atrae una lanza. Un Eclipse mueve los dos tragaluces: sepárense y rehagan las dos rutas en 3 segundos.
- `raid.chapter.ascendant.emberwing.1.objective` (78 → 80 characters)
  - today: Protege la llama cuando llegue el vendaval. Encended juntos las mechas unidas.
  - new: Protejan la llama cuando llegue el vendaval. Enciendan juntos las mechas unidas.
- `raid.chapter.ascendant.emberwing.2.detail` (310 → 319 characters)
  - today: Un picado puede convertirse a medias en un Vendaval Apagavelas: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Prended las mechas y Lumiwick sopla sobre una de las llamas nuevas: su guardián debe aguantar. Caen brasas sobre el guardián que aguantó. Va a por quien se agacha a reanimar.
  - new: Un picado puede convertirse a mitad de camino en un Vendaval Apagavelas: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Enciendan las mechas y Lumiwick sopla sobre una de las llamas nuevas: su guardián debe aguantar. Caen brasas sobre el guardián que aguantó. Va por quien se agacha a reanimar.
- `raid.chapter.ascendant.storm-twins.1.detail` (347 → 349 characters)
  - today: La Carga Espejo marca a Fizz con + y a Crackle con −, y a cada jugador con + o −: solo el signo contrario descarga a un gemelo (el mismo signo rebota), así que separaos y descargad a los dos antes de que se acabe el tiempo, o el cargado se sobrecarga. En solitario, tu signo cambia a mitad. Salta el Rayo Enlace y sal de los dos carriles de carga.
  - new: La Carga Espejo marca a Fizz con + y a Crackle con −, y a cada jugador con + o −: solo el signo contrario descarga a un gemelo (el mismo signo rebota), así que sepárense y descarguen a los dos antes de que se acabe el tiempo, o el cargado se sobrecarga. En solitario, tu signo cambia a mitad. Salta el Rayo Enlace y sal de los dos carriles de carga.
- `raid.chapter.ascendant.storm-twins.2.objective` (56 → 56 characters)
  - today: Compartid el Cortocircuito. Ojo con la carga que cambia.
  - new: Compartan el Cortocircuito. Ojo con la carga que cambia.
- `raid.chapter.ascendant.storm-twins.2.detail` (484 → 494 characters)
  - today: Un Cortocircuito sobrecarga el enlace: un rayo grueso que no se puede saltar. Poneos encima juntos para repartir la descarga o el arco cruzará toda la pista; el suelo donde la repartisteis se vuelve estático, así que salid. Con dos jugadores en pie, los ataques siguen durante una Carga Espejo; con tres, los dos gemelos lanzan cada cadena y trueno. Una Carga Gemela puede convertirse a medias en un Rayo Enlace: el nuevo aviso se muestra entero. Van a por quien se agacha a reanimar.
  - new: Un Cortocircuito sobrecarga el enlace: un rayo grueso que no se puede saltar. Pónganse encima juntos para repartir la descarga o el arco cruzará toda la cancha; el suelo donde la repartieron se vuelve estático, así que salgan. Con dos jugadores en pie, los ataques siguen durante una Carga Espejo; con tres, los dos gemelos lanzan cada cadena y trueno. Una Carga Gemela puede convertirse a mitad de camino en un Rayo Enlace: el nuevo aviso se muestra entero. Van por quien se agacha a reanimar.
- `raid.chapter.ascendant.storm-twins.3.detail` (255 → 252 characters)
  - today: Su ritmo se acelera. Los campos estáticos caen donde sueles esquivar, quedarte quieto atacando te gana una Carga Gemela, y si descargáis a los dos a tiempo responden con Polaridad del mismo signo: cruzad para emparejaros. Rematad a los dos gemelos juntos.
  - new: Su ritmo se acelera. Los campos estáticos caen donde sueles esquivar, quedarte quieto atacando atrae una Carga Gemela, y si descargan a los dos a tiempo responden con Polaridad del mismo signo: crucen para emparejarse. Rematen a los dos gemelos juntos.
- `raid.guide.rules.revive` (139 → 137 characters)
  - today: Solo: una autorreanimación y el jefe con algo menos de vida. En equipo os reanimáis entre vosotros. Las raids nunca cambian tu ranking PvP.
  - new: Solo: una autorreanimación y el jefe con algo menos de vida. En equipo se reaniman entre ustedes. Los raids nunca cambian tus puntos PvP.
- `raid.guide.rules.noRevive` (151 → 149 characters)
  - today: Solo: sin reanimar contra un jefe ★★★, y el jefe con algo menos de vida. En equipo os reanimáis entre vosotros. Las raids nunca cambian tu ranking PvP.
  - new: Solo: sin reanimar contra un jefe ★★★, y el jefe con algo menos de vida. En equipo se reaniman entre ustedes. Los raids nunca cambian tus puntos PvP.
- `raid.brief.meta.team` (86 → 86 characters)
  - today: Tres fases · una pelea compartida · Equipo · ponte junto a quien caiga para reanimarle
  - new: Tres fases · una pelea compartida · Equipo · ponte junto a quien caiga para reanimarlo
- `raid.how.grumblecrag.3.team` (20 → 21 characters)
  - today: Ayudaos a sobrevivir
  - new: Ayúdense a sobrevivir
- `raid.how.tidewyrm.3.action.team` (68 → 70 characters)
  - today: Subid a las islas cuando empiece la Marea Alta. Repartid el espacio.
  - new: Suban a las islas cuando empiece la Marea Alta. Repártanse el espacio.
- `raid.how.emberwing.2.action.team` (51 → 52 characters)
  - today: Separaos para que los tres braseros ardan a la vez.
  - new: Sepárense para que los tres braseros ardan a la vez.
- `raid.art.spread` (23 → 24 characters)
  - today: SEPARAOS ANTES DEL BOOM
  - new: SEPÁRENSE ANTES DEL BOOM
- `raid.ping.stack` (15 → 16 characters)
  - today: Juntaos conmigo
  - new: Júntense conmigo
- `raid.cue.chain` (40 → 41 characters)
  - today: ¡Rayo en Cadena: separaos, a {distance}!
  - new: ¡Rayo en Cadena: sepárense, a {distance}!
- `raid.cue.splitLight` (48 → 48 characters)
  - today: ¡Luz Dividida · {n}/2 rutas · juntadlas en {s}s!
  - new: ¡Luz Dividida · {n}/2 rutas · júntenlas en {s}s!
- `raid.cue.eruption` (52 → 50 characters)
  - today: ¡Las erupciones persiguen a {name}: dejadle espacio!
  - new: ¡Las erupciones persiguen a {name}: denle espacio!
- `raid.cue.meteor` (68 → 69 characters)
  - today: ¡Meteorito sobre {name}: juntaos para repartirlo! ({n} compartiendo)
  - new: ¡Meteorito sobre {name}: júntense para repartirlo! ({n} compartiendo)
- `raid.cue.highTideTeam` (47 → 48 characters)
  - today: ¡Marea Alta: quedaos en una isla, dos por isla!
  - new: ¡Marea Alta: quédense en una isla, dos por isla!
- `raid.cue.ripple` (56 → 54 characters)
  - today: La onda sigue a {name}: dejadle sitio cerca de una isla.
  - new: La onda sigue a {name}: denle lugar cerca de una isla.
- `raid.cue.curse` (41 → 40 characters)
  - today: ¡Una maldición va a por {name}: separaos!
  - new: ¡Una maldición va por {name}: sepárense!
- `raid.cue.short` (73 → 75 characters)
  - today: ¡Cortocircuito: poneos juntos en el rayo grueso! {on}/{all} encima · {n}s
  - new: ¡Cortocircuito: pónganse juntos en el rayo grueso! {on}/{all} encima · {n}s
- `raid.tip.emberwing` (179 → 182 characters)
  - today: Enciende los tres braseros a la vez para derribar a Lumiwick. En solitario las llamas duran más. Separaos con las Marcas de Calor y guarda las Definitivas para el corazón abierto.
  - new: Enciendan los tres braseros a la vez para derribar a Lumiwick. En solitario las llamas duran más. Sepárense con las Marcas de Calor y guarden las Definitivas para el corazón abierto.

### 55. Raids: attacks that draw an answer · UNNATURAL

- **File:** `apps/client/src/i18n/areas/raid/data-es.ts`
- **What is wrong:** "Quedarte quieto te gana un pisotón" ("earns you a stomp") is word for word from no Spanish; the Spire's own line says "atrae un pisotón". "A medias" means "half done"; halfway is "a mitad de camino".
- `raid.chapter.ascendant.grumblecrag.1.detail` (194 → 192 characters)
  - today: Te lee: las erupciones caen donde sueles esquivar, y quedarte quieto atacando te gana un pisotón. Una Carga Avalancha parte el suelo por su carril: no pises la línea brillante hasta que estalle.
  - new: Te lee: las erupciones caen donde sueles esquivar, y quedarte quieto atacando atrae un pisotón. Una Carga Avalancha parte el suelo por su carril: no pises la línea brillante hasta que estalle.
- `raid.chapter.ascendant.grumblecrag.2.detail` (202 → 209 characters)
  - today: Un golpe puede convertirse a medias en ráfaga o erupción: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Va a por quien se agacha a reanimar. Las ráfagas enlazan con erupciones.
  - new: Un golpe puede convertirse a mitad de camino en ráfaga o erupción: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Va por quien se agacha a reanimar. Las ráfagas enlazan con erupciones.
- `raid.chapter.ascendant.tidewyrm.1.detail` (230 → 228 characters)
  - today: El Muro de Olas no se puede saltar: ponte en un carril de agua tranquila o en una isla cuando pase. Los abanicos de burbujas y las zambullidas fallidas enlazan con géiseres, y quedarte quieto atacando te gana una Fila de Géiseres.
  - new: El Muro de Olas no se puede saltar: ponte en un carril de agua tranquila o en una isla cuando pase. Los abanicos de burbujas y las zambullidas fallidas enlazan con géiseres, y quedarte quieto atacando atrae una Fila de Géiseres.
- `raid.chapter.ascendant.gloomshade.3.detail` (264 → 271 characters)
  - today: Su ritmo se acelera. Una embestida puede hundirse en la oscuridad a medias y volverse un zarpazo: reacciona a lo que ves ahora. Si el real cae en la luz de un farol, proyecta sombra: golpéalo antes de que se desvanezca. Quedarte quieto atacando te gana un zarpazo.
  - new: Su ritmo se acelera. Una embestida puede hundirse en la oscuridad a mitad de camino y volverse un zarpazo: reacciona a lo que ves ahora. Si el real cae en la luz de un farol, proyecta sombra: golpéalo antes de que se desvanezca. Quedarte quieto atacando atrae un zarpazo.
- `raid.chapter.ascendant.somnara.2.detail` (298 → 308 characters)
  - today: Un Trompazo puede convertirse a medias en Lluvia de Estrellas: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Una Pesadilla tira estrellas sobre quien pisó mal, y una Marea Onírica que cae hace sonar nanas desde la plataforma despierta. Va a por quien se agacha a reanimar.
  - new: Un Trompazo puede convertirse a mitad de camino en Lluvia de Estrellas: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Una Pesadilla tira estrellas sobre quien pisó mal, y una Marea Onírica que cae hace sonar arrullos desde la plataforma despierta. Va por quien se agacha a reanimar.
- `raid.chapter.ascendant.prismatail.2.detail` (290 → 298 characters)
  - today: Una Lanza Prisma puede curvarse a medias en un Halo Aplastante: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Un Eclipse que cae manda lanzas a por quien estaba en la luz antigua. Pueden volar lanzas mientras se cierra un halo. Va a por quien se agacha a reanimar.
  - new: Una Lanza Prisma puede curvarse a mitad de camino en un Halo Aplastante: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Un Eclipse que cae manda lanzas contra quien estaba en la luz antigua. Pueden volar lanzas mientras se cierra un halo. Va por quien se agacha a reanimar.
- `raid.chapter.ascendant.emberwing.3.detail` (193 → 191 characters)
  - today: Su ritmo se acelera. Con tres jugadores en pie, la mecha une los tres braseros: todos en un anillo a la vez. Las brasas caen donde sueles esquivar, y quedarte quieto atacando te gana un picado.
  - new: Su ritmo se acelera. Con tres jugadores en pie, la mecha une los tres braseros: todos en un anillo a la vez. Las brasas caen donde sueles esquivar, y quedarte quieto atacando atrae un picado.

### 56. Raids: calling the runes · UNNATURAL

- **Files:** `battle/es.ts`, `raid/data-es.ts`, `raid/ui-es.ts`, `spire/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** Four verbs for one action: the buttons say "Anunciar" (`battle.dream.*`), the raid says "Avisa / Avísala / avisada", the Spire "canta", the server "pedir". "¡Luna avisada!" is not Spanish anyone says. One verb: "anunciar".
- `spire.zone.4.bossLead` (357 → 383 characters)
  - today: Snoozaku, evolucionado. Las reglas de su raid siguen igual (el Soñador canta las runas, pisa las placas en orden, salta los anillos de arrullo, despierta a quien se duerma), pero más intensas: dos Soñadores que ven la mitad de las runas cada uno, una Marea de Sueños que solo el Vidente puede leer (canta la única placa despierta), combos y menos aberturas.
  - new: Snoozaku, evolucionado. Las reglas de su raid siguen igual (el Soñador anuncia las runas, pisa las plataformas en orden, salta los anillos de arrullo, despierta a quien se duerma), pero más intensas: dos Soñadores que ven la mitad de las runas cada uno, una Marea Onírica que solo el Vidente puede leer (anuncia la única plataforma despierta), combos y menos oportunidades de atacar.
- `battle.dream.tide` (28 → 31 characters)
  - today: Casilla despierta: anúnciala
  - new: Plataforma despierta: anúnciala
- `raid.attack.dream-sequence.tip` (218 → 220 characters)
  - today: El Soñador ve las runas en privado. Avísalas con 1–4 o los botones de runa y pisa las plataformas en orden. Sal de una plataforma antes de volver a pisarla. Una flecha hacia atrás significa leer de derecha a izquierda.
  - new: El Soñador ve las runas en privado. Anúncialas con 1–4 o los botones de runa y pisa las plataformas en orden. Sal de una plataforma antes de volver a pisarla. Una flecha hacia atrás significa leer de derecha a izquierda.
- `raid.attack.dream-tide.tip` (161 → 163 characters)
  - today: El sueño inunda la cubierta. Solo una plataforma de runa sigue despierta y solo el jugador marcado sabe cuál: la avisa y todos corren a ella. No se puede saltar.
  - new: El sueño inunda la cubierta. Solo una plataforma de runa sigue despierta y solo el jugador marcado sabe cuál: la anuncia y todos corren a ella. No se puede saltar.
- `raid.chapter.somnara.1.detail` (301 → 306 characters)
  - today: Solo el Soñador ve la secuencia. Avisa Círculo, Estrella, Luna y Ola con 1–4 o los botones de runa y pisa las plataformas en orden para exponer a Snoozaku 6 segundos. Salta los Anillos de Nana y revienta las Burbujas de Sueño. Tres cargas de Modorra te duermen; tus aliados te despiertan con un toque.
  - new: Solo el Soñador ve la secuencia. Anuncia Círculo, Estrella, Luna y Ola con 1–4 o los botones de runa y pisa las plataformas en orden para exponer a Snoozaku 6 segundos. Salta los Anillos de Arrullo y revienta las Burbujas de Sueño. Tres cargas de Modorra te duermen; tus aliados te despiertan con un toque.
- `raid.chapter.ascendant.somnara.1.detail` (271 → 272 characters)
  - today: Una Marea Onírica inunda la cubierta: solo una plataforma sigue despierta y solo el jugador marcado sabe cuál. Él la avisa y todos corren allí. En un Sueño Doble, dos Soñadores ven media secuencia cada uno: avisad por turnos. Un Trompazo fallido te tira estrellas encima.
  - new: Una Marea Onírica inunda la cubierta: solo una plataforma sigue despierta y solo el jugador marcado sabe cuál. La anuncia y todos corren allí. En un Sueño Doble, dos Soñadores ven media secuencia cada uno: anuncien por turnos. Un Trompazo fallido te tira estrellas encima.
- `raid.cue.tideSeer` (77 → 79 characters)
  - today: Solo tú lo ves: la plataforma {rune} sigue despierta. Avísala (1–4) ¡y corre!
  - new: Solo tú lo ves: la plataforma {rune} sigue despierta. Anúnciala (1–4) ¡y corre!
- `raid.cue.tideCalled` (65 → 67 characters)
  - today: ¡{rune} avisada: sube a esa plataforma antes de la Marea Onírica!
  - new: ¡{rune} anunciada: sube a esa plataforma antes de la Marea Onírica!
- `raid.cue.dreamer` (68 → 70 characters)
  - today: Eres el Soñador. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Eres el Soñador. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.dreamerBackwards` (96 → 98 characters)
  - today: Eres el Soñador: lee DE DERECHA A IZQUIERDA. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Eres el Soñador: lee DE DERECHA A IZQUIERDA. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.dreamerFaded` (104 → 101 characters)
  - today: Eres el Soñador: el sueño se ha borrado, recuérdalo. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Eres el Soñador: el sueño se borró, recuérdalo. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.dreamerBackwardsFaded` (108 → 110 characters)
  - today: Eres el Soñador: lee DE DERECHA A IZQUIERDA, de memoria. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Eres el Soñador: lee DE DERECHA A IZQUIERDA, de memoria. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.revealed` (67 → 69 characters)
  - today: Sueño revelado. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Sueño revelado. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.revealedBackwards` (95 → 97 characters)
  - today: Sueño revelado: lee DE DERECHA A IZQUIERDA. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Sueño revelado: lee DE DERECHA A IZQUIERDA. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.revealedFaded` (94 → 91 characters)
  - today: Sueño revelado: se ha borrado, recuérdalo. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Sueño revelado: se borró, recuérdalo. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.revealedBackwardsFaded` (107 → 109 characters)
  - today: Sueño revelado: lee DE DERECHA A IZQUIERDA, de memoria. Avisa 1–4 y pisa las plataformas ({step}/{length}).
  - new: Sueño revelado: lee DE DERECHA A IZQUIERDA, de memoria. Anuncia 1–4 y pisa las plataformas ({step}/{length}).
- `raid.cue.runeCalled` (63 → 65 characters)
  - today: ¡{rune} avisada: pisa esa plataforma de runa ({step}/{length})!
  - new: ¡{rune} anunciada: pisa esa plataforma de runa ({step}/{length})!
- `raid.tip.somnara` (147 → 149 characters)
  - today: Avisa las runas y pisa sus plataformas en orden. Salta los anillos y revienta las Burbujas de Sueño antes de que tres cargas de Modorra te duerman.
  - new: Anuncia las runas y pisa sus plataformas en orden. Salta los anillos y revienta las Burbujas de Sueño antes de que tres cargas de Modorra te duerman.

### 57. Raids: other words only Spain uses · UNNATURAL

- **Files:** `raid/data-es.ts`, `raid/ui-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "A por ti", "reanimarle" (for "lo"), "Pulsa", "machaca ataque", "cuenta atrás", "pista" for the court, "cabezota", "Cabezadita", "Postureo", "Nana" (elsewhere a nanny or grandmother; the Spire says "arrullo"), "Toma de Tierra", "Plaza libre", "se ha desconectado". A Latin American player understands most of them but hears another country.
- `raid.start.partySeats` (46 → 47 characters)
  - today: {n} de {seats} plazas · tu grupo entra contigo
  - new: {n} de {seats} lugares · tu grupo entra contigo
- `raid.attack.light-relay.summary` (88 → 91 characters)
  - today: Conecta tragaluz → jugador → espejos → corazón. Pulsa Girar espejo para girar su flecha.
  - new: Conecta tragaluz → jugador → espejos → corazón. Presiona Girar espejo para girar su flecha.
- `raid.attack.charge.tip` (91 → 89 characters)
  - today: Cuando vaya a por ti, pon un pilar entre tú y el jefe, y apártate cuando se fije el carril.
  - new: Cuando vaya por ti, pon un pilar entre tú y el jefe, y apártate cuando se fije el carril.
- `raid.attack.breaker.tip` (149 → 150 characters)
  - today: Una ola gigante barre toda la pista: no se puede saltar. Ponte en un carril de agua tranquila (los huecos entre corchetes) o en una isla cuando pase.
  - new: Una ola gigante barre toda la cancha: no se puede saltar. Ponte en un carril de agua tranquila (los huecos entre corchetes) o en una isla cuando pase.
- `raid.attack.nightfall.tip` (180 → 179 characters)
  - today: La oscuridad se traga el patio: solo los faroles encendidos y los charcos de luz de luna son seguros. Entra en uno antes de que se cierre. No se puede saltar y añade una maldición.
  - new: La oscuridad se traga el patio: solo los faroles encendidos y los charcos de luz de luna son seguros. Entra en uno antes de que se cierre. No se puede saltar y suma una maldición.
- `raid.attack.prison.summary` (92 → 93 characters)
  - today: Una burbuja te atrapa y flota hacia el jefe. Machaca ataque (o que tus amigos la revienten).
  - new: Una burbuja te atrapa y flota hacia el jefe. Ataca sin parar (o que tus amigos la revienten).
- `raid.attack.prison.tip` (128 → 129 characters)
  - today: Tus compañeros revientan la burbuja con tres golpes. En solitario, machaca ataque para salir antes de llegar a la boca del jefe.
  - new: Tus compañeros revientan la burbuja con tres golpes. En solitario, ataca sin parar para salir antes de llegar a la boca del jefe.
- `raid.attack.hands.summary` (60 → 77 characters)
  - today: Las baldosas se oscurecen en damero. Ponte en una iluminada.
  - new: Las baldosas se oscurecen como un tablero de ajedrez. Ponte en una iluminada.
- `raid.attack.lullaby` (15 → 18 characters)
  - today: Anillos de Nana
  - new: Anillos de Arrullo
- `raid.attack.umbral-prism.tip` (252 → 252 characters)
  - today: Un prisma oscuro sobre un jugador bloquea la luz a través de él. Un compañero o un espejo debe iluminarle desde un paso de distancia (en solitario: ponte al alcance del tragaluz) antes de que acabe el tiempo, o se rompe y el relevo pierde lo acumulado.
  - new: Un prisma oscuro sobre un jugador bloquea la luz a través de él. Un compañero o un espejo debe iluminarlo desde un paso de distancia (en solitario: ponte al alcance del tragaluz) antes de que acabe el tiempo, o se rompe y el relevo pierde lo acumulado.
- `raid.info.grumblecrag.blurb` (209 → 206 characters)
  - today: Un carnero de montaña gruñón y cabezota con lana de piedra musgosa y cuernos rizados de cristal ámbar brillante. Lleva sus embestidas contra los pilares para marearlo y golpea el núcleo de cristal de su pecho.
  - new: Un carnero de montaña gruñón y terco con lana de piedra musgosa y cuernos rizados de cristal ámbar brillante. Lleva sus embestidas contra los pilares para marearlo y golpea el núcleo de cristal de su pecho.
- `raid.chapter.somnara.1` (10 → 10 characters)
  - today: Cabezadita
  - new: Siestecita
- `raid.chapter.storm-twins.3.objective` (55 → 59 characters)
  - today: Bájalos a los dos y derrótalos durante la cuenta atrás.
  - new: Bájalos a los dos y derrótalos durante la cuenta regresiva.
- `raid.chapter.ascendant.tidewyrm.2.detail` (247 → 245 characters)
  - today: La onda de una zambullida puede hundirse y convertirse en una Fila de Géiseres: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Tras un Muro de Olas, los géiseres estallan bajo tus pies. Va a por quien se agacha a reanimar.
  - new: La onda de una zambullida puede hundirse y convertirse en una Fila de Géiseres: el nuevo aviso se muestra entero, así que reacciona a lo que ves ahora. Tras un Muro de Olas, los géiseres estallan bajo tus pies. Va por quien se agacha a reanimar.
- `raid.chapter.ascendant.gloomshade.2.detail` (289 → 287 characters)
  - today: En cuanto cae el Anochecer, todos los cuerpos saltan, y la oscuridad de un farol apagado embiste a quien estaba en su luz. Con amigos cerca, un zarpazo puede traer Manos Atrapadoras: siempre hay una baldosa iluminada fuera de los círculos a tu alcance. Va a por quien se agacha a reanimar.
  - new: En cuanto cae el Anochecer, todos los cuerpos saltan, y la oscuridad de un farol apagado embiste a quien estaba en su luz. Con amigos cerca, un zarpazo puede traer Manos Atrapadoras: siempre hay una baldosa iluminada fuera de los círculos a tu alcance. Va por quien se agacha a reanimar.
- `raid.chapter.ascendant.gloomshade.3.objective` (50 → 51 characters)
  - today: Sobrevive a los combos. Pilla su sombra en la luz.
  - new: Sobrevive a los combos. Atrapa su sombra en la luz.
- `raid.chapter.ascendant.prismatail.1.detail` (299 → 299 characters)
  - today: Un Eclipse oscurece el tragaluz: la lluvia de sol lo golpea y la luz se abre en otra ventana, visible desde el principio. Un Prisma Umbrío bloquea la luz a través de su jugador: un compañero o un espejo debe iluminarle desde un paso para limpiarlo. Una lanza que falla cierra un halo a tu alrededor.
  - new: Un Eclipse oscurece el tragaluz: la lluvia de sol lo golpea y la luz se abre en otra ventana, visible desde el principio. Un Prisma Umbrío bloquea la luz a través de su jugador: un compañero o un espejo debe iluminarlo desde un paso para limpiarlo. Una lanza que falla cierra un halo a tu alrededor.
- `raid.reward.stained-glass` (14 → 12 characters)
  - today: Marco Vidriera
  - new: Marco Vitral
- `raid.reward.rainbow-fan.description` (62 → 64 characters)
  - today: Un abanico de esquirlas de cristal arcoíris florece tras de ti
  - new: Un abanico de esquirlas de cristal arcoíris florece detrás de ti
- `raid.reward.rockslide-flex` (17 → 17 characters)
  - today: Postureo Derrumbe
  - new: Pose del Derrumbe
- `raid.reward.splashdown.description` (58 → 60 characters)
  - today: Una ola sube y rompe en una explosión de espuma tras de ti
  - new: Una ola sube y rompe en una explosión de espuma detrás de ti
- `raid.reward.crescent-bow.description` (64 → 66 characters)
  - today: Una luna creciente sale tras de ti mientras haces una reverencia
  - new: Una luna creciente sale detrás de ti mientras haces una reverencia
- `raid.reward.lullaby-aura` (12 → 15 characters)
  - today: Aura de Nana
  - new: Aura de Arrullo
- `raid.reward.sweet-dreams.description` (55 → 57 characters)
  - today: Un baku soñador flota en una nube estrellada tras de ti
  - new: Un baku soñador flota en una nube estrellada detrás de ti
- `raid.rite.grounded` (14 → 8 characters)
  - today: Toma de Tierra
  - new: A Tierra
- `raid.seat.open` (11 → 11 characters)
  - today: Plaza libre
  - new: Lugar libre
- `raid.how.grumblecrag.3.action.team` (96 → 96 characters)
  - today: Ponte junto a un compañero caído para reanimarle. Provoca otro choque cuando vuelva la armadura.
  - new: Ponte junto a un compañero caído para reanimarlo. Provoca otro choque cuando vuelva la armadura.
- `raid.how.tidewyrm.goal` (60 → 60 characters)
  - today: Atrae su zambullida a una isla para atacarle fuera del agua.
  - new: Atrae su zambullida a una isla para atacarlo fuera del agua.
- `raid.how.tidewyrm.avoid.solo` (85 → 86 characters)
  - today: Salta las olas. ¿Atrapado en una burbuja? Pulsa ataque básico sin parar para escapar.
  - new: Salta las olas. ¿Te atrapó una burbuja? Presiona ataque básico sin parar para escapar.
- `raid.how.tidewyrm.avoid.team` (85 → 85 characters)
  - today: Salta las olas. Golpea tres veces la burbuja de un compañero atrapado para liberarle.
  - new: Salta las olas. Golpea tres veces la burbuja de un compañero atrapado para liberarlo.
- `raid.how.gloomshade.3.cue` (51 → 51 characters)
  - today: Tus iconos de maldición desaparecen al recuperarte.
  - new: Tus íconos de maldición desaparecen al recuperarte.
- `raid.how.storm-twins.3.action` (88 → 86 characters)
  - today: Cuando caiga uno, ve a por el otro y remátalo antes de que acabe la cuenta para revivir.
  - new: Cuando caiga uno, ve por el otro y remátalo antes de que acabe la cuenta para revivir.
- `raid.cue.relay` (80 → 83 characters)
  - today: Relevo tragaluz → jugador → espejos → corazón. Pulsa Girar espejo para girarlos.
  - new: Relevo tragaluz → jugador → espejos → corazón. Presiona Girar espejo para girarlos.
- `raid.cue.chargeTeach` (53 → 51 characters)
  - today: ¡Va a por {name}: lleva la embestida contra un pilar!
  - new: ¡Va por {name}: lleva la embestida contra un pilar!
- `raid.cue.charge` (37 → 35 characters)
  - today: ¡Va a por {name}: atrae la embestida!
  - new: ¡Va por {name}: atrae la embestida!
- `raid.cue.avalancheYou` (59 → 60 characters)
  - today: ¡Avalancha a por ti: sal del carril y no vuelvas a pisarlo!
  - new: ¡Avalancha contra ti: sal del carril y no vuelvas a pisarlo!
- `raid.cue.bubbleTeam` (72 → 71 characters)
  - today: ¡Atrapado en una burbuja: machaca ataque mientras tu equipo la revienta!
  - new: ¡Te atrapó una burbuja: ataca sin parar mientras tu equipo la revienta!
- `raid.cue.bubbleSolo` (52 → 51 characters)
  - today: ¡Atrapado en una burbuja: machaca ataque para salir!
  - new: ¡Te atrapó una burbuja: ataca sin parar para salir!
- `raid.cue.pounceYou` (62 → 62 characters)
  - today: ¡Salta a por ti: sal del círculo (el último salto es el real)!
  - new: ¡Salta sobre ti: sal del círculo (el último salto es el real)!
- `raid.cue.pounce` (53 → 54 characters)
  - today: ¡Zarpazo Sombrío a por {name}: fuera de los círculos!
  - new: ¡Zarpazo Sombrío contra {name}: fuera de los círculos!
- `raid.cue.lungeYou` (49 → 50 characters)
  - today: ¡Embestida Sombría a por ti: apártate del carril!
  - new: ¡Embestida Sombría contra ti: apártate del carril!
- `raid.cue.lunge` (50 → 51 characters)
  - today: ¡Embestida Sombría a por {name}: fuera del carril!
  - new: ¡Embestida Sombría contra {name}: fuera del carril!
- `raid.cue.curseYou` (47 → 45 characters)
  - today: ¡Una maldición va a por ti: busca luz de farol!
  - new: ¡Una maldición va por ti: busca luz de farol!
- `raid.cue.lullaby` (65 → 62 characters)
  - today: ¡Anillos de Nana: salta! Tres cargas de Modorra te dejan dormido.
  - new: ¡Anillos de Arrullo: salta! Tres cargas de Modorra te duermen.
- `raid.paused.title` (31 → 26 characters)
  - today: Un compañero se ha desconectado
  - new: Un compañero se desconectó
- `raid.tip.storm-twins` (126 → 130 characters)
  - today: Baja las dos barras antes de rematar a ninguno. Junta signos de Polaridad opuestos y remata a los dos durante la cuenta atrás.
  - new: Baja las dos barras antes de rematar a ninguno. Junta signos de Polaridad opuestos y remata a los dos durante la cuenta regresiva.
- `raid.tip.prismatail` (155 → 158 characters)
  - today: Ponte en el anillo del tragaluz, conecta con los postes espejo y pulsa Girar espejo para girar sus flechas. Guarda las Definitivas para el corazón abierto.
  - new: Ponte en el anillo del tragaluz, conecta con los postes espejo y presiona Girar espejo para girar sus flechas. Guarda las Definitivas para el corazón abierto.

### 58. Outside the raids: words only Spain uses · UNNATURAL

- **Files:** `front/es.ts`, `hub/es.ts`, `match/es.ts`, `misc/es.ts`, `results/es.ts`, `server/es.ts`, `shop/es.ts`, `spire/es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** docs/localization.md asks for "celular" and "agregar", never "móvil" and "añadir". "Pulsa", "sitio", "vestíbulo" (the game says "Lobby"), "cuenta atrás", "icono" (Settings writes "Ícono"), "a tope" and "subidón" go the same way.
- `front.clickHint` (36 → 39 characters)
  - today: Haz clic donde quieras o pulsa Enter
  - new: Haz clic donde quieras o presiona Enter
- `front.guest.keep.text` (118 → 119 characters)
  - today: Añade uno en tu tarjeta de jugador cuando quieras. Tus récords, partidas, monedas, títulos y amigos se vienen contigo.
  - new: Agrega uno en tu tarjeta de jugador cuando quieras. Tus récords, partidas, monedas, títulos y amigos se vienen contigo.
- `hub.seat.kick.seat` (8 → 8 characters)
  - today: Su sitio
  - new: Su lugar
- `match.phase.countdown` (12 → 16 characters)
  - today: CUENTA ATRÁS
  - new: CUENTA REGRESIVA
- `misc.pwa.noProblem` (69 → 70 characters)
  - today: Sin problema. Puedes añadirlo a tu pantalla de inicio cuando quieras.
  - new: Sin problema. Puedes agregarlo a tu pantalla de inicio cuando quieras.
- `misc.pwa.blocked` (90 → 91 characters)
  - today: Este navegador bloqueó la pantalla completa. Mejor añade el juego a tu pantalla de inicio.
  - new: Este navegador bloqueó la pantalla completa. Mejor agrega el juego a tu pantalla de inicio.
- `misc.pwa.accepted` (90 → 86 characters)
  - today: Actualización aceptada · se aplica al cerrar los menús y volver al vestíbulo o a la Plaza.
  - new: Actualización aceptada · se aplica al cerrar los menús y volver al Lobby o a la Plaza.
- `misc.pwa.ready` (95 → 91 characters)
  - today: Actualización lista · puedes instalarla al cerrar los menús y volver al vestíbulo o a la Plaza.
  - new: Actualización lista · puedes instalarla al cerrar los menús y volver al Lobby o a la Plaza.
- `misc.invite.askNote` (30 → 26 characters)
  - today: Estará contigo en el vestíbulo
  - new: Estará contigo en el Lobby
- `misc.fs.already.phone` (142 → 144 characters)
  - today: TussleTails se abre desde tu pantalla de inicio, así que no hay barras del navegador estorbando. Gira el móvil en horizontal para verlo mejor.
  - new: TussleTails se abre desde tu pantalla de inicio, así que no hay barras del navegador estorbando. Gira el celular en horizontal para verlo mejor.
- `misc.fs.openGame` (69 → 71 characters)
  - today: Abre {app} desde tu pantalla de inicio y gira el móvil en horizontal.
  - new: Abre {app} desde tu pantalla de inicio y gira el celular en horizontal.
- `misc.fs.addButton` (15 → 16 characters)
  - today: Añadir a inicio
  - new: Agregar a inicio
- `misc.fs.intro` (171 → 174 characters)
  - today: Añade TussleTails a tu pantalla de inicio. Se abrirá como una app, sin barra de direcciones ni botones del navegador ocupando sitio, y arrancará más rápido la próxima vez.
  - new: Agrega TussleTails a tu pantalla de inicio. Se abrirá como una app, sin barra de direcciones ni botones del navegador quitando espacio, y arrancará más rápido la próxima vez.
- `misc.fs.desktop.install` (85 → 85 characters)
  - today: En Chrome o Edge, haz clic en el icono {install} al final de la barra de direcciones.
  - new: En Chrome o Edge, haz clic en el ícono {install} al final de la barra de direcciones.
- `misc.fs.desktop.key` (74 → 77 characters)
  - today: O pulsa {key} ({mac} en Mac) para poner el navegador en pantalla completa.
  - new: O presiona {key} ({mac} en Mac) para poner el navegador en pantalla completa.
- `misc.share.failedHold` (68 → 71 characters)
  - today: Aquí no se abrió compartir. Mantén pulsada la imagen para guardarla.
  - new: Aquí no se abrió compartir. Mantén presionada la imagen para guardarla.
- `misc.share.holdPhotos` (42 → 45 characters)
  - today: Mantén pulsada la imagen y elige {photos}.
  - new: Mantén presionada la imagen y elige {photos}.
- `misc.share.holdDownload` (44 → 47 characters)
  - today: O mantén pulsada la imagen para descargarla.
  - new: O mantén presionada la imagen para descargarla.
- `misc.appIcon.failed` (39 → 39 characters)
  - today: El icono de la app no cambió: {reason}.
  - new: El ícono de la app no cambió: {reason}.
- `server.rooms.botsHost` (36 → 37 characters)
  - today: Solo el anfitrión puede añadir bots.
  - new: Solo el anfitrión puede agregar bots.
- `welcome.sent.note.signup` (106 → 108 characters)
  - today: Tócalo para confirmar tu cuenta y luego inicia sesión. En un móvil con la app, el enlace abre TussleTails.
  - new: Tócalo para confirmar tu cuenta y luego inicia sesión. En un celular con la app, el enlace abre TussleTails.
- `shop.arcade.ultimate-overload` (18 → 21 characters)
  - today: Definitivas a Tope
  - new: Definitivas al Máximo
- `spire.blessing.surge.name` (7 → 12 characters)
  - today: Subidón
  - new: Carga Rápida
- `results.rank.burst.newTier` (9 → 13 characters)
  - today: ¡Subidón!
  - new: ¡Nuevo rango!

### 59. Add to Home Screen: the phone's own buttons · UNNATURAL

- **File:** `apps/client/src/i18n/areas/misc/es.ts`
- **What is wrong:** These lines quote buttons the player must find on their phone. "Añadir" is what phones set to Spain's Spanish show. Apple's Latin American help writes "Agregar a pantalla de inicio", there for new apps (support.apple.com/es-lamr/108324), and Google's Mexican Chrome help "Agregar a la pantalla principal" (support.google.com/chrome/answer/9658361?hl=es-mx). Not checked: the exact words in Safari's share sheet; look at an iPhone set to Español (Latinoamérica) first.
- `misc.fs.ui.addHome` (27 → 28 characters)
  - today: Añadir a pantalla de inicio
  - new: Agregar a pantalla de inicio
- `misc.fs.ui.add` (6 → 7 characters)
  - today: Añadir
  - new: Agregar
- `misc.fs.ui.addHomeAndroid` (27 → 31 characters)
  - today: Añadir a pantalla de inicio
  - new: Agregar a la pantalla principal

### 60. "Ahorita" in messages · UNNATURAL

- **Files:** `players/es.ts`, `server/es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** In Puerto Rico and the Dominican Republic "ahorita" means "later", and both have many players in the US; in Argentina, Chile and Spain nobody says it. In the match history it stands for "just now", where even a Mexican reader hesitates. "Ahora" and "hace un momento" are clear to all.
- `players.history.ago.now` (7 → 15 characters)
  - today: ahorita
  - new: hace un momento
- `server.any.busy` (65 → 57 characters)
  - today: El servidor está ocupado ahorita. Intenta de nuevo en un momento.
  - new: El servidor está ocupado. Intenta de nuevo en un momento.
- `server.room.pickOff` (36 → 34 characters)
  - today: Ahorita no se puede elegir luchador.
  - new: Ahora no se puede elegir luchador.
- `server.room.streak` (36 → 28 characters)
  - today: Ahorita no se pudo revisar tu racha.
  - new: No se pudo revisar tu racha.
- `server.room.masteryCheck` (39 → 31 characters)
  - today: Ahorita no se pudo revisar la maestría.
  - new: No se pudo revisar la maestría.
- `server.plaza.cantAsk` (33 → 31 characters)
  - today: Ahorita no se le puede preguntar.
  - new: Ahora no se le puede preguntar.
- `server.plaza.giftsOff` (44 → 42 characters)
  - today: Ahorita no se pueden lanzar cajas de regalo.
  - new: Ahora no se pueden lanzar cajas de regalo.
- `server.plaza.bobaClosed` (31 → 33 characters)
  - today: Volt Boba está cerrado ahorita.
  - new: Volt Boba está cerrado por ahora.
- `welcome.auth.unavailable` (54 → 52 characters)
  - today: Ahorita no se puede iniciar sesión. Intenta más tarde.
  - new: Ahora no se puede iniciar sesión. Intenta más tarde.
- `welcome.records.failed` (42 → 34 characters)
  - today: Ahorita no se pudieron cargar tus récords.
  - new: No se pudieron cargar tus récords.

### 61. Words only Mexico uses · UNNATURAL

- **Files:** `hub/es.ts`, `players/es.ts`, `quips/es.ts`, `shop/es.ts`, `skills/es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "Tantito", "nomás", "botana", "paliacate", "aventar", "el truene", "entre más", "banca" (a bank or a bet elsewhere) and "pica" for a poke (elsewhere "it stings"). The house voice is neutral Latin American; each has a word everybody uses.
- `players.wait` (15 → 13 characters)
  - today: Espera tantito…
  - new: Un momentito…
- `players.rank.top` (23 → 25 characters)
  - today: Hasta arriba del camino
  - new: En lo más alto de la ruta
- `welcome.help.social.lead` (38 → 37 characters)
  - today: Jueguen juntos, o nomás pasen el rato.
  - new: Jueguen juntos, o solo pasen el rato.
- `quips.common.clutch` (39 → 39 characters)
  - today: Modo clutch: cargando. Botanas: listas.
  - new: Modo clutch: cargando. Papitas: listas.
- `quips.common.sayHi` (38 → 35 characters)
  - today: Saluda a la banda de mi parte. Fuerte.
  - new: Saluda a todos de mi parte. Fuerte.
- `quips.sunbara.bench` (41 → 45 characters)
  - today: Se me sientan pájaros y patos. Soy banca.
  - new: Se me sientan pájaros y patos. Soy un sillón.
- `hub.stage.poke` (18 → 27 characters)
  - today: Pica a tu luchador
  - new: Dale un toque a tu luchador
- `hub.stage.pokeHost` (26 → 35 characters)
  - today: Pica al luchador de {name}
  - new: Dale un toque al luchador de {name}
- `skills.text.aura-quill` (81 → 84 characters)
  - today: Una pluma rápida y de largo alcance: hasta 50% más de daño entre más lejos vuela.
  - new: Una pluma rápida y de largo alcance: hasta 50% más de daño mientras más lejos vuela.
- `skills.text.seedling` (132 → 135 characters)
  - today: Planta una semilla donde apuntas (hasta 3). El primer enemigo que la pise recibe daño y queda Enraizado, más entre más haya crecido.
  - new: Planta una semilla donde apuntas (hasta 3). El primer enemigo que la pise recibe daño y queda Enraizado, más mientras más haya crecido.
- `skills.text.kraken-grasp` (130 → 128 characters)
  - today: Agarra al enemigo de enfrente y aviéntalo hacia donde apuntas. Más daño contra una pared; los enemigos donde cae reciben la mitad.
  - new: Agarra al enemigo de enfrente y lánzalo hacia donde apuntas. Más daño contra una pared; los enemigos donde cae reciben la mitad.
- `skills.rite.tidefin-whitewater.text` (105 → 103 characters)
  - today: Impulso Fluvial avienta a un lado a los enemigos que atraviesa (un empuje fuerte) y hace 26 en vez de 20.
  - new: Impulso Fluvial lanza a un lado a los enemigos que atraviesa (un empuje fuerte) y hace 26 en vez de 20.
- `shop.pet.pet-sproutling-lavender.text` (32 → 35 characters)
  - today: Huele tantito a campo en verano.
  - new: Huele un poquito a campo en verano.
- `shop.pet.pet-quillpup-bandit.text` (47 → 45 characters)
  - today: Recorre las dunas con un paliacate polvoriento.
  - new: Recorre las dunas con un pañuelo polvoriento.
- `shop.pet.pet-quillpup-snowball.text` (46 → 50 characters)
  - today: Desaparece en invierno. Reaparece por botanas.
  - new: Desaparece en invierno. Reaparece por la merienda.
- `shop.look.festival-entrance.text` (32 → 34 characters)
  - today: Llega con el truene de un cohete
  - new: Llega con un estallido de petardos

### 62. Boss attacks: the Spire and the raid disagree · UNNATURAL

- **Files:** `battle/es.ts`, `spire/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** Same boss, same attack, two names: "Muro Rompeolas / Muro de Olas", "Línea / Fila de Géiseres", "Aplastahalo / Halo Aplastante", "Embestida Doble / Carga Gemela" and five more. The raid's name is the one the fight shows, so the Spire's lines change. "Aberturas" (holes) also becomes "oportunidades de atacar".
- `spire.floor.10.description` (44 → 44 characters)
  - today: Ataques nuevos: Carga Avalancha, Doble Golpe
  - new: Ataques nuevos: Carga Avalancha, Golpe Doble
- `spire.floor.20.description` (49 → 46 characters)
  - today: Ataques nuevos: Muro Rompeolas, Línea de Géiseres
  - new: Ataques nuevos: Muro de Olas, Fila de Géiseres
- `spire.floor.40.description` (45 → 42 characters)
  - today: Ataques nuevos: Sueño Gemelo, Marea de Sueños
  - new: Ataques nuevos: Sueño Doble, Marea Onírica
- `spire.floor.60.description` (48 → 50 characters)
  - today: Ataques nuevos: Ráfaga Apagavelas, Mechas Unidas
  - new: Ataques nuevos: Vendaval Apagavelas, Mechas Unidas
- `spire.zone.2.bossReads` (210 → 213 characters)
  - today: Los géiseres brotan donde sueles esquivar, quedarte quieto para atacar atrae una Línea de Géiseres, un clavado puede hundirse y volverse géiseres (se ve completo), y persigue a quien se arrodilla para reanimar.
  - new: Los géiseres brotan donde sueles esquivar, quedarte quieto para atacar atrae una Fila de Géiseres, una zambullida puede hundirse y volverse géiseres (se ve completo), y persigue a quien se arrodilla para reanimar.
- `spire.zone.4.bossReads` (196 → 198 characters)
  - today: Las estrellas caen donde sueles esquivar, quedarte quieto para atacar atrae estrellas, un Trompazo puede volverse Estrellas Fugaces (se ve completo), y persigue a quien se arrodilla para reanimar.
  - new: Las estrellas caen donde sueles esquivar, quedarte quieto para atacar atrae estrellas, un Trompazo puede volverse Lluvia de Estrellas (se ve completo), y persigue a quien se arrodilla para reanimar.
- `spire.zone.5.bossReads` (232 → 230 characters)
  - today: Los halos se cierran sobre el lugar al que sueles esquivar, quedarte quieto para atacar atrae una Lanza de Prisma, una Lanza de Prisma puede curvarse en un Aplastahalo (se ve completo), y persigue a quien se arrodilla para reanimar.
  - new: Los halos se cierran sobre el lugar al que sueles esquivar, quedarte quieto para atacar atrae una Lanza Prisma, una Lanza Prisma puede curvarse en un Halo Aplastante (se ve completo), y persigue a quien se arrodilla para reanimar.
- `spire.zone.6.bossReads` (195 → 196 characters)
  - today: Las brasas caen donde sueles esquivar, quedarte quieto para atacar atrae un picado, un picado puede volverse una Ráfaga Apagavelas (se ve completo), y persigue a quien se arrodilla para reanimar.
  - new: Las brasas caen donde sueles esquivar, quedarte quieto para atacar atrae un picado, un picado puede volverse un Vendaval Apagavelas (se ve completo), y persigue a quien se arrodilla para reanimar.
- `spire.zone.7.bossReads` (208 → 205 characters)
  - today: Los rayos en cadena caen donde sueles esquivar, quedarte quieto para atacar atrae un Trueno, una Embestida Doble puede volverse un Rayo Enlace (se ve completo), y persiguen a quien se arrodilla para reanimar.
  - new: Los rayos en cadena caen donde sueles esquivar, quedarte quieto para atacar atrae un Trueno, una Carga Gemela puede volverse un Rayo Enlace (se ve completo), y persiguen a quien se arrodilla para reanimar.
- `spire.zone.1.bossLead` (190 → 204 characters)
  - today: Cragmuff, evolucionado. Las reglas de su raid siguen igual (haz que embista contra los pilares, golpea el núcleo cuando se abra), pero más intensas: ataques nuevos, combos y menos aberturas.
  - new: Cragmuff, evolucionado. Las reglas de su raid siguen igual (haz que embista contra los pilares, golpea el núcleo cuando se abra), pero más intensas: ataques nuevos, combos y menos oportunidades de atacar.
- `spire.zone.2.bossLead` (215 → 232 characters)
  - today: Tidelotl, evolucionado. Las reglas de su raid siguen igual (atrae su clavado a una isla, compartan las islas cuando sube la marea, revienta las burbujas), pero más intensas: ataques nuevos, combos y menos aberturas.
  - new: Tidelotl, evolucionado. Las reglas de su raid siguen igual (atrae su zambullida a una isla, compartan las islas cuando sube la marea, revienta las burbujas), pero más intensas: ataques nuevos, combos y menos oportunidades de atacar.
- `spire.zone.3.bossLead` (240 → 254 characters)
  - today: Inkpurr, evolucionado. Las reglas de su raid siguen igual (encuentra al real por su sombra bajo la luz de los faroles, mantén los faroles encendidos, nunca le pegues a una copia), pero más intensas: ataques nuevos, combos y menos aberturas.
  - new: Inkpurr, evolucionado. Las reglas de su raid siguen igual (encuentra al real por su sombra bajo la luz de los faroles, mantén los faroles encendidos, nunca le pegues a una copia), pero más intensas: ataques nuevos, combos y menos oportunidades de atacar.
- `spire.zone.5.bossLead` (420 → 434 characters)
  - today: Prismell, evolucionado. Las reglas de su raid siguen igual (pásense el rayo de sol de uno a otro, gira los espejos con Girar espejo, lleva la luz a su corazón para romper el escudo, aparta la vista de su Destello), pero más intensas: un Eclipse mueve el tragaluz (el relevo vuelve a empezar desde la nueva ventana), un Prisma Umbrío que solo se limpia con luz pasada por un compañero a un paso, combos y menos aberturas.
  - new: Prismell, evolucionado. Las reglas de su raid siguen igual (pásense el rayo de sol de uno a otro, gira los espejos con Girar espejo, lleva la luz a su corazón para romper el escudo, aparta la vista de su Destello), pero más intensas: un Eclipse mueve el tragaluz (el relevo vuelve a empezar desde la nueva ventana), un Prisma Umbrío que solo se limpia con luz pasada por un compañero a un paso, combos y menos oportunidades de atacar.
- `spire.zone.6.bossLead` (429 → 444 characters)
  - today: Lumiwick, evolucionado. Las reglas de su raid siguen igual (enciendan los tres braseros a la vez para derribarlo, golpea su corazón expuesto, salta sus anillos de fuego, no pises el suelo en llamas), pero más intensas: una Ráfaga Apagavelas apaga un brasero si nadie está en su anillo, las Mechas Unidas atan braseros que solo prenden si cada anillo atado está ocupado, vuelve a volar tras cada derribo, combos y menos aberturas.
  - new: Lumiwick, evolucionado. Las reglas de su raid siguen igual (enciendan los tres braseros a la vez para derribarlo, golpea su corazón expuesto, salta sus anillos de fuego, no pises el suelo en llamas), pero más intensas: un Vendaval Apagavelas apaga un brasero si nadie está en su anillo, las Mechas Unidas atan braseros que solo prenden si cada anillo atado está ocupado, vuelve a volar tras cada derribo, combos y menos oportunidades de atacar.
- `spire.zone.7.bossLead` (423 → 437 characters)
  - today: Fizz y Crackle, evolucionados. Las reglas de su raid siguen igual (mantén sus dos barras de vida parejas y acábalos juntos, salta el Rayo Enlace, junta signos opuestos cuando la Polaridad te marque), pero más intensas: una Carga Espejo que solo el signo contrario puede descargar, así que el grupo se divide entre los gemelos, un Cortocircuito que el grupo comparte parándose juntos sobre el rayo, combos y menos aberturas.
  - new: Fizz y Crackle, evolucionados. Las reglas de su raid siguen igual (mantén sus dos barras de vida parejas y acábalos juntos, salta el Rayo Enlace, junta signos opuestos cuando la Polaridad te marque), pero más intensas: una Carga Espejo que solo el signo contrario puede descargar, así que el grupo se divide entre los gemelos, un Cortocircuito que el grupo comparte parándose juntos sobre el rayo, combos y menos oportunidades de atacar.
- `spire.mechanic.polarity.hint` (118 → 123 characters)
  - today: a todos les toca + o −: ponte junto a un signo contrario (si vas solo, pisa la placa contraria) antes de que descargue
  - new: a todos les toca + o −: ponte junto a un signo contrario (si vas solo, pisa la plataforma contraria) antes de que descargue
- `battle.prism.away.title` (69 → 68 characters)
  - today: Mantén presionado para apuntar lejos de Prismell durante el Deslumbre
  - new: Mantén presionado para apuntar lejos de Prismell durante el Destello

### 63. Raids: "Apertura" · UNNATURAL

- **File:** `apps/client/src/i18n/areas/raid/ui-es.ts`
- **What is wrong:** "Apertura" is a chess opening or a shop opening its doors. The big sign in the fight must say "now".
- `raid.art.opening` (17 → 14 characters)
  - today: APERTURA: ¡ATACA!
  - new: ¡AHORA: ATACA!
- `raid.how.somnara.3` (20 → 28 characters)
  - today: Ataca en la apertura
  - new: Ataca mientras está expuesto

### 64. "La Spire" and "la Torre" · UNNATURAL

- **Files:** `fighters/es.ts`, `progress/es.ts`, `server/es.ts`, `shop/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** 14 lines call the Spire "la Torre", while its own screens say "la Spire". A player looks for a mode called "Torre" and there is none. The seven titles are the zone rewards.
- `fighters.skin.howShards` (86 → 86 characters)
  - today: Junta {n} Fragmentos del Vacío con {name}: raids, la Torre y partidas contra jugadores
  - new: Junta {n} Fragmentos del Vacío con {name}: raids, la Spire y partidas contra jugadores
- `fighters.guide.spire` (22 → 22 characters)
  - today: Piso nuevo de la Torre
  - new: Piso nuevo de la Spire
- `fighters.toast.playing` (104 → 104 characters)
  - today: Juegas con {name}. Los raids, la Torre y las partidas con este luchador juntan sus Fragmentos del Vacío.
  - new: Juegas con {name}. Los raids, la Spire y las partidas con este luchador juntan sus Fragmentos del Vacío.
- `fighters.pet.note` (128 → 128 characters)
  - today: El tiempo que queda se suma. Los poderes sirven contra bots, jefes y la Torre; contra personas tu mascota solo te hace compañía.
  - new: El tiempo que queda se suma. Los poderes sirven contra bots, jefes y la Spire; contra personas tu mascota solo te hace compañía.
- `progress.pets.fair` (243 → 240 characters)
  - today: Los poderes funcionan contra bots, jefes y la Torre, y los bots traen una mascota de la misma especie. Contra personas, tu mascota solo te hace compañía. Tu mascota sigue siendo tuya cuando su poder duerme; los aspectos son tuyos para siempre.
  - new: Los poderes funcionan contra bots, jefes y la Spire, y los bots traen una mascota de la misma especie. Contra personas, tu mascota solo te hace compañía. Tu mascota sigue siendo tuya cuando su poder duerme; las skins son tuyas para siempre.
- `server.account.spireSave` (41 → 41 characters)
  - today: No se pudo guardar tu avance en la Torre.
  - new: No se pudo guardar tu avance en la Spire.
- `server.account.spireOff` (41 → 41 characters)
  - today: Tu avance en la Torre no está disponible.
  - new: Tu avance en la Spire no está disponible.
- `shop.title.earthshaker-of-the-spire` (24 → 24 characters)
  - today: Sacudetierra de la Torre
  - new: Sacudetierra de la Spire
- `shop.title.tidecaller-of-the-spire` (23 → 23 characters)
  - today: Llamamareas de la Torre
  - new: Llamamareas de la Spire
- `shop.title.lanternbane-of-the-spire` (24 → 24 characters)
  - today: Apagafaroles de la Torre
  - new: Apagafaroles de la Spire
- `shop.title.dreambreaker-of-the-spire` (23 → 23 characters)
  - today: Rompesueños de la Torre
  - new: Rompesueños de la Spire
- `shop.title.sunbreaker-of-the-spire` (22 → 22 characters)
  - today: Rompesoles de la Torre
  - new: Rompesoles de la Spire
- `shop.title.flamebreaker-of-the-spire` (23 → 23 characters)
  - today: Rompellamas de la Torre
  - new: Rompellamas de la Spire
- `shop.title.stormbreaker-of-the-spire` (26 → 26 characters)
  - today: Rompetormentas de la Torre
  - new: Rompetormentas de la Spire

### 65. "Golden Hour" and "Void Shards" left in English · UNNATURAL

- **Files:** `fighters/es.ts`, `hub/es.ts`, `players/es.ts`, `shop/es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The Lobby's chip says "Hora Dorada" and the fighter's page "Fragmentos del Vacío", but the Cup, the streak and the reward toasts use the English names, so they look like other things. "Copa de Finde" in the same lines needs its article: "del Finde", as in the title "Campeón del Finde".
- `players.cup.next` (29 → 29 characters)
  - today: Próxima Golden Hour en {time}
  - new: Próxima Hora Dorada en {time}
- `players.cup.when` (75 → 75 characters)
  - today: Vie–Dom, 6–9 PM Pacífico (Golden Hour): cada partida contra jugadores suma.
  - new: Vie–Dom, 6–9 PM Pacífico (Hora Dorada): cada partida contra jugadores suma.
- `players.cup.you.none` (73 → 73 characters)
  - today: Aún sin puntos: juega contra gente en la Golden Hour y entras a la tabla.
  - new: Aún sin puntos: juega contra gente en la Hora Dorada y entras a la tabla.
- `players.cup.preview.howText` (119 → 122 characters)
  - today: Acaba #1 en la tabla del finde: juega contra jugadores en Golden Hour (vie–dom, 6–9 PM Pacífico), {min} partidas o más.
  - new: Acaba #1 en la tabla del finde: juega contra jugadores en la Hora Dorada (vie–dom, 6–9 PM Pacífico), {min} partidas o más.
- `hub.golden.title` (134 → 143 characters)
  - today: Hora Dorada: de viernes a domingo, de 6 a 9 PM hora del Pacífico. Las partidas contra jugadores dan el doble de monedas y Void Shards.
  - new: Hora Dorada: de viernes a domingo, de 6 a 9 PM hora del Pacífico. Las partidas contra jugadores dan el doble de monedas y Fragmentos del Vacío.
- `hub.streak.bounty` (122 → 131 characters)
  - today: {n} victorias seguidas contra jugadores. Hay recompensa por ti: {coins} monedas y {shards} Void Shards para quien te gane.
  - new: {n} victorias seguidas contra jugadores. Hay recompensa por ti: {coins} monedas y {shards} Fragmentos del Vacío para quien te gane.
- `welcome.shards.gained` (44 → 53 characters)
  - today: +{got} Void Shards · {fighter} {have}/{need}
  - new: +{got} Fragmentos del Vacío · {fighter} {have}/{need}
- `welcome.shards.ready` (75 → 84 characters)
  - today: +{got} Void Shards · {fighter} {have}/{need}: Mítico listo para desbloquear
  - new: +{got} Fragmentos del Vacío · {fighter} {have}/{need}: Mítico listo para desbloquear
- `welcome.cup.prize` (42 → 43 characters)
  - today: Copa de Finde: #{place} · +{coins} monedas
  - new: Copa del Finde: #{place} · +{coins} monedas
- `welcome.cup.prizeShards` (65 → 75 characters)
  - today: Copa de Finde: #{place} · +{coins} monedas, +{shards} Void Shards
  - new: Copa del Finde: #{place} · +{coins} monedas, +{shards} Fragmentos del Vacío
- `welcome.cup.prizeChampion` (99 → 106 characters)
  - today: ¡Campeón de la Copa de Finde! +{coins} monedas, +{shards} Void Shards y el marco de la Copa es tuyo
  - new: ¡Ganaste la Copa del Finde! +{coins} monedas, +{shards} Fragmentos del Vacío y el marco de la Copa es tuyo
- `players.cup.title` (13 → 14 characters)
  - today: Copa de Finde
  - new: Copa del Finde
- `players.cup.table` (25 → 26 characters)
  - today: Tabla de la Copa de Finde
  - new: Tabla de la Copa del Finde
- `players.cup.champ.line` (48 → 49 characters)
  - today: El marco de la Copa de Finde + el título {title}
  - new: El marco de la Copa del Finde + el título {title}
- `players.cup.preview.kicker` (27 → 28 characters)
  - today: Copa de Finde · 1.er puesto
  - new: Copa del Finde · 1.er puesto
- `fighters.item.cupReward` (40 → 41 characters)
  - today: Premio de la Copa de Finde · 1.er puesto
  - new: Premio de la Copa del Finde · 1.er puesto
- `shop.reward.weekend-cup-frame` (25 → 26 characters)
  - today: Marco de la Copa de Finde
  - new: Marco de la Copa del Finde
- `shop.reward.weekend-cup-frame.text` (71 → 72 characters)
  - today: Laureles dorados, un lazo rojo y la Copa arriba: gana una Copa de Finde
  - new: Laureles dorados, un lazo rojo y la Copa arriba: gana una Copa del Finde

### 66. Rating: puntos, puntuación, rating · UNNATURAL

- **Files:** `hub/es.ts`, `match/es.ts`, `progress/es.ts`, `results/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The Ranks screen and the glossary say "puntos". The results screen says "Puntuación", which reads as the score of the match just played; rooms and the arcade say "rating".
- `results.rank.bar` (35 → 31 characters)
  - today: Puntuación {rating}, {next} en {at}
  - new: {rating} puntos, {next} en {at}
- `results.rank.barTop` (19 → 15 characters)
  - today: Puntuación {rating}
  - new: {rating} puntos
- `results.records.rating` (19 → 15 characters)
  - today: Puntuación {rating}
  - new: {rating} puntos
- `hub.room.arcadeRules` (56 → 58 characters)
  - today: Las reglas semanales son fijas. El rating PvP va aparte.
  - new: Las reglas semanales son fijas. Los puntos PvP van aparte.
- `hub.room.note.rating` (21 → 24 characters)
  - today: Aparte del rating PvP
  - new: Aparte de los puntos PvP
- `match.brief.arcade` (28 → 28 characters)
  - today: {tip} · Sin cambio de rating
  - new: {tip} · No cambia tus puntos
- `match.result.arcade` (69 → 71 characters)
  - today: Arcade semanal · XP y progreso de misiones · El rating PvP va aparte.
  - new: Arcade semanal · XP y progreso de misiones · Los puntos PvP van aparte.
- `progress.journey.arcade.wayText` (154 → 152 characters)
  - today: Reta a la IA, comparte un código 1v1 privado o trae a tres amigos para un 2v2. El arcade da XP y progreso de metas semanales. Tu puntuación PvP va aparte.
  - new: Reta a la IA, comparte un código 1v1 privado o trae a tres amigos para un 2v2. El arcade da XP y progreso de metas semanales. Tus puntos PvP van aparte.

### 67. Rank tier called "nivel" · UNNATURAL

- **Files:** `misc/es.ts`, `players/es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** "Nivel" is the player's level (Nv 12). "¡Nuevo nivel: Flare!" after a match reads as a level up. The glossary says "rango", and placement matches are "de clasificación".
- `misc.rank.newTier` (54 → 54 characters)
  - today: ¡Nuevo nivel: {tier}! Su título y un escudo son tuyos.
  - new: ¡Nuevo rango: {tier}! Su título y un escudo son tuyos.
- `misc.rank.newTierCoins` (71 → 71 characters)
  - today: ¡Nuevo nivel: {tier}! Su título, {coins} monedas y un escudo son tuyos.
  - new: ¡Nuevo rango: {tier}! Su título, {coins} monedas y un escudo son tuyos.
- `players.ranks.preview.reach` (92 → 92 characters)
  - today: Llega a {rating} puntos en partidas contra personas. Un nivel que alcanzas se queda contigo.
  - new: Llega a {rating} puntos en partidas contra personas. Un rango que alcanzas se queda contigo.
- `players.ranks.preview.earnedYours` (21 → 21 characters)
  - today: Conseguido · tu nivel
  - new: Conseguido · tu rango
- `welcome.help.ranks.text` (129 → 126 characters)
  - today: Las partidas contra otros jugadores cambian tu puntuación. Sube de Sprout a Legend: el título de cada nivel es tuyo para siempre.
  - new: Las partidas contra otros jugadores cambian tus puntos. Sube de Sprout a Legend: el título de cada rango es tuyo para siempre.
- `misc.rank.placing` (23 → 22 characters)
  - today: Clasificatoria {n}/{of}
  - new: Clasificación {n}/{of}
- `misc.rank.placingLabel` (45 → 46 characters)
  - today: Partidas clasificatorias: {n} de {of} jugadas
  - new: Partidas de clasificación: {n} de {of} jugadas

### 68. Dash: "Dash" and "Impulso" · UNNATURAL

- **Files:** `progress/es.ts`, `raid/data-es.ts`, `results/es.ts`, `server/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The keys list, the Plaza's button and the skills say "Impulso", so the first-match coach's "Toca Dash" names a button that isn't there. The raids also say "haz dash". The Boba boost, meanwhile, is "turbo" in the Plaza and "impulso" from the server.
- `results.coach.key.dash` (4 → 7 characters)
  - today: DASH
  - new: IMPULSO
- `results.coach.dash.touch` (33 → 36 characters)
  - today: Toca Dash para esquivar un ataque
  - new: Toca Impulso para esquivar un ataque
- `progress.journey.arcade.ultimate-overload.tip` (75 → 78 characters)
  - today: Espera definitivas de ambos lados. Guarda tu dash para los ataques grandes.
  - new: Espera definitivas de ambos lados. Guarda tu impulso para los ataques grandes.
- `server.plaza.bobaOn` (32 → 30 characters)
  - today: Tu impulso de boba sigue activo.
  - new: Tu turbo de boba sigue activo.
- `raid.attack.halo-crush.tip` (89 → 89 characters)
  - today: El anillo se cierra sobre el punto marcado. Pasa por el hueco turquesa o sal con un dash.
  - new: El anillo se cierra sobre el punto marcado. Pasa por el hueco turquesa o sal con Impulso.
- `raid.attack.wing-gust.summary` (65 → 65 characters)
  - today: El cono te empuja lejos. Haz un dash hacia el jefe cuando llegue.
  - new: El cono te empuja lejos. Usa Impulso hacia el jefe cuando llegue.
- `raid.attack.wing-gust.tip` (106 → 106 characters)
  - today: Sal del cono de flechas o haz un dash contra la ráfaga para aguantar el empujón. Que no te lance al fuego.
  - new: Sal del cono de flechas o usa Impulso contra la ráfaga para aguantar el empujón. Que no te lance al fuego.
- `raid.attack.undertow.summary` (70 → 73 characters)
  - today: Un remolino arrastra a todos al centro. Camina y haz dash hacia fuera.
  - new: Un remolino arrastra a todos al centro. Camina y usa Impulso hacia fuera.
- `raid.attack.undertow.tip` (81 → 92 characters)
  - today: Haz dash lejos del remolino y sigue caminando hacia fuera. Tocar el centro duele.
  - new: Usa Impulso para alejarte del remolino y sigue caminando hacia fuera. Tocar el centro duele.
- `raid.chapter.emberwing.1.detail` (213 → 212 characters)
  - today: Lumiwick flota bajo sobre la terraza mientras aprendes sus ataques. Evita el carril de picado fijado y su estela de fuego, ponte entre las brasas que caen y haz dash hacia el jefe para aguantar la Ráfaga Ardiente.
  - new: Lumiwick flota bajo sobre la terraza mientras aprendes sus ataques. Evita el carril de picado fijado y su estela de fuego, ponte entre las brasas que caen y lánzate hacia el jefe para aguantar la Ráfaga Ardiente.
- `raid.perk.emberwing.tidefin` (69 → 74 characters)
  - today: Apaga las zonas de fuego y las estelas de picado a lo largo del dash.
  - new: Apaga las zonas de fuego y las estelas de picado a lo largo de tu impulso.
- `raid.rite.shelter.text` (93 → 95 characters)
  - today: Hacer dash deja una protección. Los aliados cercanos reciben un 25% menos de daño 3 segundos.
  - new: Usar Impulso deja una protección. Los aliados cercanos reciben un 25% menos de daño 3 segundos.

### 69. "El raid" and "la raid" · UNNATURAL

- **Files:** `players/es.ts`, `raid/ui-es.ts`, `spire/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** Both genders are in the game: missions, Fighters, help and the server say "el raid"; the raid screens, the Profile and the Spire guides "la raid". Either is said by players; the masculine needs the fewest changes.
- `players.tile.raidClears` (15 → 15 characters)
  - today: Raids superadas
  - new: Raids superados
- `raid.start.notLeader` (38 → 38 characters)
  - today: Quien lidera el grupo empieza la raid.
  - new: Quien lidera el grupo empieza el raid.
- `raid.play.label` (18 → 18 characters)
  - today: Cómo jugar la raid
  - new: Cómo jugar el raid
- `raid.next.open` (36 → 36 characters)
  - today: Abre las Raids para ver tu progreso.
  - new: Abre los Raids para ver tu progreso.
- `raid.brief.instructions` (24 → 22 characters)
  - today: Instrucciones de la raid
  - new: Instrucciones del raid
- `raid.brief.readyLabel` (22 → 22 characters)
  - today: Listo: empezar la raid
  - new: Listo: empezar el raid
- `raid.paused.text` (38 → 38 characters)
  - today: La raid está en pausa mientras vuelve.
  - new: El raid está en pausa mientras vuelve.
- `raid.result.details` (19 → 17 characters)
  - today: Detalles de la raid
  - new: Detalles del raid
- `raid.down.wait` (33 → 31 characters)
  - today: Esperando el resultado de la raid
  - new: Esperando el resultado del raid
- `raid.hall.problem` (172 → 172 characters)
  - today: {problem} Las raids se pueden jugar igual; guardar premios necesita la actualización de la base de datos (migraciones 007–009) y el almacenamiento del servidor configurado.
  - new: {problem} Los raids se pueden jugar igual; guardar premios necesita la actualización de la base de datos (migraciones 007–009) y el almacenamiento del servidor configurado.
- `spire.zone.1.guide` (32 → 32 characters)
  - today: La raid de Cragmuff, paso a paso
  - new: El raid de Cragmuff, paso a paso
- `spire.zone.2.guide` (32 → 32 characters)
  - today: La raid de Tidelotl, paso a paso
  - new: El raid de Tidelotl, paso a paso
- `spire.zone.3.guide` (31 → 31 characters)
  - today: La raid de Inkpurr, paso a paso
  - new: El raid de Inkpurr, paso a paso
- `spire.zone.4.guide` (32 → 32 characters)
  - today: La raid de Snoozaku, paso a paso
  - new: El raid de Snoozaku, paso a paso
- `spire.zone.5.guide` (32 → 32 characters)
  - today: La raid de Prismell, paso a paso
  - new: El raid de Prismell, paso a paso
- `spire.zone.6.guide` (32 → 32 characters)
  - today: La raid de Lumiwick, paso a paso
  - new: El raid de Lumiwick, paso a paso
- `spire.zone.7.guide` (39 → 39 characters)
  - today: La raid de los Storm Twins, paso a paso
  - new: El raid de los Storm Twins, paso a paso

### 70. Revive: reanimar, revivir, rescates · UNNATURAL

- **Files:** `progress/es.ts`, `raid/ui-es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The glossary says "reanimar", and so does the fight. The help and the missions say "revivir / auto-revivir", and the raid's score line "Rescates" for the same count the result calls "Reanimaciones".
- `raid.score.revives` (8 → 13 characters)
  - today: Rescates
  - new: Reanimaciones
- `progress.mission.revives-3` (36 → 37 characters)
  - today: Ayuda a revivir a 3 aliados en raids
  - new: Ayuda a reanimar a 3 aliados en raids
- `progress.missionHelp.revives` (227 → 229 characters)
  - today: Juega un raid con aliados. Quédate cerca de un aliado caído para llenar su barra de reanimación. Cada reanimación completada en la que ayudaste cuenta, aunque otro aliado también ayude. Revivirte tú solo en solitario no cuenta.
  - new: Juega un raid con aliados. Quédate cerca de un aliado caído para llenar su barra de reanimación. Cada reanimación completada en la que ayudaste cuenta, aunque otro aliado también ayude. Tu autorreanimación en solitario no cuenta.
- `progress.missionHelp.raid-flawless` (176 → 177 characters)
  - today: Derrota a un jefe de raid sin que nadie del grupo caiga en toda la partida. Puedes hacerlo en solitario. Recibir daño está bien; que te revivan no recupera la partida perfecta.
  - new: Derrota a un jefe de raid sin que nadie del grupo caiga en toda la partida. Puedes hacerlo en solitario. Recibir daño está bien; que te reanimen no recupera la partida perfecta.
- `welcome.guide.raid.hint` (57 → 75 characters)
  - today: Tu primer jefe. Solito está bien: tienes un auto-revivir.
  - new: Tu primer jefe. En solitario también se puede: tienes una autorreanimación.
- `welcome.help.raids.text` (223 → 229 characters)
  - today: Únete en equipo (1–4 jugadores) contra un jefe gigante. Antes de pelear, cada uno elige {picks} de {offer} ritos. Quédate junto a un aliado caído para revivirlo. Los jefes más fáciles le dan un auto-revivir a quien va solo.
  - new: Únete en equipo (1–4 jugadores) contra un jefe gigante. Antes de pelear, cada uno elige {picks} de {offer} ritos. Quédate junto a un aliado caído para reanimarlo. Los jefes más fáciles le dan una autorreanimación a quien va solo.

### 71. Wardrobe, Journey, Photo Spot, shuffle, avatars, Solo test · UNNATURAL

- **Files:** `fighters/es.ts`, `players/es.ts`, `progress/es.ts`, `results/es.ts`, `server/es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** Each line names a place or button that has another name on its own screen: "Vestidor", "Travesía", "Rincón de fotos", "Mezclar", "galería", "Práctica solo", "camino de temporada".
- `welcome.guide.wear.hint` (49 → 51 characters)
  - today: Cragmuff te da una entrada. Póntela en el Clóset.
  - new: Cragmuff te da una entrada. Póntela en el Vestidor.
- `welcome.help.shop.title` (15 → 17 characters)
  - today: Tienda y Clóset
  - new: Tienda y Vestidor
- `welcome.help.shop.text` (93 → 97 characters)
  - today: Gasta monedas en skins y looks. Ponte lo que tengas, premios de raid incluidos, en el Clóset.
  - new: Gasta monedas en skins y estilos. Ponte lo que tengas, premios de raid incluidos, en el Vestidor.
- `fighters.item.journeyReward` (16 → 21 characters)
  - today: Premio del Viaje
  - new: Premio de la Travesía
- `server.plaza.photoSpot` (36 → 37 characters)
  - today: Primero párate en el Punto de Fotos.
  - new: Primero párate en el Rincón de fotos.
- `server.room.shuffleLobby` (49 → 47 characters)
  - today: Los equipos solo se revuelven en un lobby de 2v2.
  - new: Los equipos solo se mezclan en un lobby de 2v2.
- `server.room.shuffleHost` (45 → 44 characters)
  - today: Solo el anfitrión puede revolver los equipos.
  - new: Solo el anfitrión puede mezclar los equipos.
- `welcome.avatar.pick` (33 → 30 characters)
  - today: Elige un avatar de la biblioteca.
  - new: Elige un avatar de la galería.
- `progress.missions.saveNote` (96 → 82 characters)
  - today: Termina la partida o el raid para guardar tu progreso. El modo de prueba en solitario no cuenta.
  - new: Termina la partida o el raid para guardar tu progreso. La Práctica solo no cuenta.
- `players.journey.note` (30 → 32 characters)
  - today: Niveles y la ruta de temporada
  - new: Niveles y el camino de temporada
- `results.xp.from.spark` (9 → 10 characters)
  - today: Spark {n}
  - new: Chispa {n}

### 72. PLAY in the fighters' lines · UNNATURAL

- **File:** `apps/client/src/i18n/areas/quips/es.ts`
- **What is wrong:** The button says JUGAR.
- `quips.common.letsGo` (38 → 39 characters)
  - today: ¡Vamos! Bueno, tú dale a PLAY primero.
  - new: ¡Vamos! Bueno, tú dale a JUGAR primero.
- `quips.poked.notButton` (37 → 38 characters)
  - today: ¡Soy luchador, no botón! Dale a PLAY.
  - new: ¡Soy luchador, no botón! Dale a JUGAR.

### 73. Same name for two things, two names for one · UNNATURAL

- **Files:** `plaza/es.ts`, `raid/data-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The raid's aura "Luciérnaga" and the Shop's "Aura de Luciérnagas" are different auras. The fishing title is "As de la Pesca" in the Plaza and "Maestro Pescador" in the profile.
- `raid.reward.nightmote` (15 → 18 characters)
  - today: Aura Luciérnaga
  - new: Aura Mota Nocturna
- `plaza.fish.title` (14 → 16 characters)
  - today: As de la Pesca
  - new: Maestro Pescador

### 74. Raids: fighters called "campeones", players "raiders" · UNNATURAL

- **Files:** `match/es.ts`, `raid/ui-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The game says "luchador" and "jugador"; "campeón" is the Cup's winner, and "raiders" is not Spanish.
- `raid.brief.tricks` (19 → 20 characters)
  - today: Trucos de campeones
  - new: Trucos de luchadores
- `raid.next.allText` (61 → 62 characters)
  - today: Prueba con otro campeón, otro jefe o una victoria más rápida.
  - new: Prueba con otro luchador, otro jefe o una victoria más rápida.
- `raid.result.soloAgain` (41 → 42 characters)
  - today: Mismo campeón y reto · elige ritos nuevos
  - new: Mismo luchador y reto · elige ritos nuevos
- `raid.result.changeLabel` (28 → 29 characters)
  - today: Cambiar de campeón o de reto
  - new: Cambiar de luchador o de reto
- `raid.playHow.party.title` (22 → 24 characters)
  - today: {n} de {seats} raiders
  - new: {n} de {seats} jugadores
- `raid.playHow.party.health` (39 → 40 characters)
  - today: La vida del jefe crece con cada raider.
  - new: La vida del jefe crece con cada jugador.
- `match.watch.raidReady` (31 → 37 characters)
  - today: Los raiders se están preparando
  - new: El equipo del raid se está preparando
- `match.watch.raidRites` (24 → 39 characters)
  - today: Los raiders eligen ritos
  - new: El equipo del raid está eligiendo ritos

### 75. GG: honor and aplauso · UNNATURAL

- **File:** `apps/client/src/i18n/areas/hub/es.ts`
- **What is wrong:** The toast gives "+1 honor", the profile counts "aplausos". "Aplauso" fits the 👏.
- `hub.honor` (32 → 34 characters)
  - today: 👏 {from} dijo GG: +1 honor ({n})
  - new: 👏 {from} dijo GG: +1 aplauso ({n})
- `hub.honor.next` (66 → 68 characters)
  - today: 👏 {from} dijo GG: +1 honor ({n}) · {left} más para {coins} monedas
  - new: 👏 {from} dijo GG: +1 aplauso ({n}) · {left} más para {coins} monedas

### 76. Fighters filter: Melee / Distancia · UNNATURAL

- **File:** `apps/client/src/i18n/areas/fighters/es.ts`
- **What is wrong:** The pick screen says "Cuerpo a cuerpo / A distancia". "Melee" is English.
- `fighters.range.close` (5 → 15 characters)
  - today: Melee
  - new: Cuerpo a cuerpo
- `fighters.range.long` (9 → 11 characters)
  - today: Distancia
  - new: A distancia

### 77. Shop tab "Packs" · UNNATURAL

- **File:** `apps/client/src/i18n/areas/fighters/es.ts`
- **What is wrong:** The tab is "Packs", what it holds is "Colección", and the thing you buy with money is the "Pack Fundador".
- `fighters.section.collections` (5 → 11 characters)
  - today: Packs
  - new: Colecciones
- `fighters.noSkins.text` (83 → 89 characters)
  - today: {name} aún no tiene skins en la Tienda. Los efectos de los Packs le quedan a todos.
  - new: {name} aún no tiene skins en la Tienda. Los efectos de las Colecciones le quedan a todos.

### 78. Skin: skins, aspectos, estilos, looks · UNNATURAL

- **Files:** `lobby/es.ts`, `plaza/es.ts`, `progress/es.ts`, `raid/ui-es.ts`, `server/es.ts`, `shop/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** Four words for two things. 34 lines say "skin(s)", 11 "aspecto(s)" (the glossary's word), and what English calls "look" is "estilo" in Fighters and "look" in the Shop. Spanish-speaking players say "skin". The cheapest way to one name is to change the glossary and the few "aspecto" lines; the owner's glossary, so their call. (`progress.pets.fair` and `welcome.help.shop.text` are above.)
- `lobby.unlock.shop.text` (60 → 57 characters)
  - today: Gasta tus monedas en aspectos y estilos para tus luchadores.
  - new: Gasta tus monedas en skins y estilos para tus luchadores.
- `plaza.place.runway.blurb` (36 → 33 characters)
  - today: Presume tu aspecto y junta ovaciones
  - new: Presume tu skin y junta ovaciones
- `progress.pets.skins` (17 → 14 characters)
  - today: Aspectos de {pet}
  - new: Skins de {pet}
- `progress.pets.skinForGood` (36 → 33 characters)
  - today: Aspecto de {pet} · tuyo para siempre
  - new: Skin de {pet} · tuya para siempre
- `progress.pets.takeInto` (43 → 40 characters)
  - today: Lleva a {pet} a la batalla con este aspecto
  - new: Lleva a {pet} a la batalla con esta skin
- `raid.rewards.soon` (85 → 82 characters)
  - today: Cada jefe trae sus propios títulos, aspecto, aura, entrada, marco y pose de victoria.
  - new: Cada jefe trae sus propios títulos, skin, aura, entrada, marco y pose de victoria.
- `server.db.skinNotForSale` (30 → 27 characters)
  - today: Ese aspecto no está a la venta
  - new: Esa skin no está a la venta
- `server.db.skinOther` (31 → 28 characters)
  - today: Ese aspecto es de otro luchador
  - new: Esa skin es de otro luchador
- `server.db.skinNotOwned` (21 → 18 characters)
  - today: No tienes ese aspecto
  - new: No tienes esa skin
- `server.db.petSkin` (39 → 36 characters)
  - today: No tienes ese aspecto para esta mascota
  - new: No tienes esa skin para esta mascota
- `progress.pets.state.itsLook` (7 → 9 characters)
  - today: Su look
  - new: Su estilo
- `shop.preview.newLook` (29 → 31 characters)
  - today: Un look nuevo para {champion}
  - new: Un estilo nuevo para {champion}
- `shop.preview.showSelected` (16 → 18 characters)
  - today: Ver look elegido
  - new: Ver estilo elegido
- `shop.preview.original` (27 → 29 characters)
  - today: {name} con su look original
  - new: {name} con su estilo original

### 79. Decimals in the raids · UNNATURAL

- **Files:** `raid/data-es.ts`, `raid/ui-es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** The raids write "1,5 segundos"; every skill writes "2.5 segundos". The US and Mexico use the point.
- `raid.attack.glare.summary` (90 → 78 characters)
  - today: Aparta la vista antes de que brille el emblema blanco para no quedarte ciego 1,5 segundos.
  - new: Aparta la vista antes de que brille el emblema blanco o te ciega 1.5 segundos.
- `raid.attack.light-relay.tip` (323 → 326 characters)
  - today: Ponte entre el tragaluz y un espejo. Junto a uno, pulsa Girar espejo para girarlo 45°. Lleva la luz hasta el corazón. Mantén la cadena 1,2 segundos (1 en solitario, 2 en la fase final); en la fase final los equipos necesitan las dos rutas en 3 segundos. Los espejos que llevaron la luz parpadean y giran tras cada apertura.
  - new: Ponte entre el tragaluz y un espejo. Junto a uno, presiona Girar espejo para girarlo 45°. Lleva la luz hasta el corazón. Mantén la cadena 1.2 segundos (1 en solitario, 2 en la fase final); en la fase final los equipos necesitan las dos rutas en 3 segundos. Los espejos que llevaron la luz parpadean y giran tras cada apertura.
- `raid.attack.polarity.tip` (220 → 220 characters)
  - today: Ponte a menos de 2,5 m de un signo contrario antes de que acaben los 4 segundos. Signos iguales juntos reciben el doble de daño. Solo: pisa tu plataforma de signo contrario. Al Caparazón de Terradon bloquea la explosión.
  - new: Ponte a menos de 2.5 m de un signo contrario antes de que acaben los 4 segundos. Signos iguales juntos reciben el doble de daño. Solo: pisa tu plataforma de signo contrario. Al Caparazón de Terradon bloquea la explosión.
- `raid.chapter.emberwing.3.detail` (334 → 334 characters)
  - today: En equipo los braseros arden 3,5 segundos (4,5 en pareja); en solitario se mantiene el tiempo largo. Los picados giran y vuelven. El fuego se extiende más rápido. Derriba a Lumiwick tres veces en este capítulo y se queda en el suelo, expuesto, 20 segundos. Ignífugo reduce a la mitad el encendido y un 50% el daño del fuego del suelo.
  - new: En equipo los braseros arden 3.5 segundos (4.5 en pareja); en solitario se mantiene el tiempo largo. Los picados giran y vuelven. El fuego se extiende más rápido. Derriba a Lumiwick tres veces en este capítulo y se queda en el suelo, expuesto, 20 segundos. Ignífugo reduce a la mitad el encendido y un 50% el daño del fuego del suelo.
- `raid.trait.dazzling.text` (53 → 53 characters)
  - today: Más Destellos, pero el alcance de relevo crece 1,2 m.
  - new: Más Destellos, pero el alcance de relevo crece 1.2 m.
- `raid.rite.polished.text` (68 → 68 characters)
  - today: Lleva la luz del sol sin quemarte. Tu alcance de relevo crece 1,2 m.
  - new: Lleva la luz del sol sin quemarte. Tu alcance de relevo crece 1.2 m.
- `raid.art.standInside` (22 → 22 characters)
  - today: QUÉDATE DENTRO · 1,5 s
  - new: QUÉDATE DENTRO · 1.5 s

### 80. Lines that assume the player is a man · UNNATURAL

- **Files:** `hub/es.ts`, `match/es.ts`, `misc/es.ts`, `players/es.ts`, `progress/es.ts`, `raid/data-es.ts`, `raid/ui-es.ts`, `spire/es.ts`, `welcome/es.ts` in `apps/client/src/i18n/areas/`
- **What is wrong:** Said to the player, whoever they are. Each has a short way out with no gender, and the story already avoids it. ("Listo" alone on a button works as "OK" and can stay; "solo" for the mode too.)
- `match.brief.ready` (11 → 7 characters)
  - today: Estoy listo
  - new: ¡Listo!
- `spire.brief.ready` (11 → 7 characters)
  - today: Estoy listo
  - new: ¡Listo!
- `spire.brief.readyBoss` (36 → 29 characters)
  - today: Estoy listo — a pelear contra {boss}
  - new: Listo: a pelear contra {boss}
- `spire.brief.readyClimb` (33 → 26 characters)
  - today: Estoy listo — empezar la escalada
  - new: Listo: empezar la escalada
- `misc.invite.readyAsk` (41 → 36 characters)
  - today: {name} pregunta si estás listo para jugar
  - new: {name} pregunta: ¿empezamos a jugar?
- `progress.mission.raid-solo-1` (24 → 27 characters)
  - today: Supera un raid tú solito
  - new: Supera un raid en solitario
- `progress.mission.raid-p3` (24 → 27 characters)
  - today: Supera 2 raids tú solito
  - new: Supera 2 raids en solitario
- `progress.missions.together` (87 → 93 characters)
  - today: Una misión marcada En equipo necesita amigos: cámbiala por una que puedas hacer solito.
  - new: Una misión marcada En equipo necesita amigos: cámbiala por una que puedas hacer en solitario.
- `hub.play.leaderStarts` (60 → 67 characters)
  - today: Tu líder inicia la partida. Sal del grupo para jugar solito.
  - new: Tu líder inicia la partida. Sal del grupo para jugar por tu cuenta.
- `hub.modes.raid.solo` (22 → 22 characters)
  - today: Tú solo contra un jefe
  - new: Solo tú contra un jefe
- `raid.playHow.solo.title` (21 → 21 characters)
  - today: Tú solo contra {boss}
  - new: Solo tú contra {boss}
- `spire.how.solo.title` (20 → 20 characters)
  - today: Tú solo, piso a piso
  - new: Solo tú, piso a piso
- `welcome.guide.complete` (39 → 35 characters)
  - today: Primeros pasos completos. ¡Estás listo!
  - new: Primeros pasos completos. ¡A jugar!
- `players.friends.wantsYou` (19 → 16 characters)
  - today: Quiere ser tu amigo
  - new: Quiere agregarte
- `welcome.friends.incoming.one` (55 → 52 characters)
  - today: {name} quiere ser tu amigo. Abre Amigos para responder.
  - new: {name} quiere agregarte. Abre Amigos para responder.
- `match.arena.neon-rooftop.tip` (131 → 123 characters)
  - today: Dos rieles eléctricos dan descargas por turnos cada 4 segundos (brillan antes). Salta o apártate, o te quedas paralizado un ratito.
  - new: Dos rieles eléctricos dan descargas por turnos cada 4 segundos (brillan antes). Salta o apártate, o te paralizan un ratito.
- `raid.attack.bubbles.tip` (105 → 96 characters)
  - today: Pasa entre las burbujas lentas o reviéntalas con tus ataques. Si te da una, te quedas clavado un momento.
  - new: Pasa entre las burbujas lentas o reviéntalas con tus ataques. Si te da una, te clava un momento.
- `raid.how.gloomshade.avoid` (90 → 83 characters)
  - today: Sal de las rutas de zarpazo y de las manos de sombra. Tres maldiciones te dejan Embrujado.
  - new: Sal de las rutas de zarpazo y de las manos de sombra. Tres maldiciones te embrujan.
- `raid.cue.haunted` (51 → 55 characters)
  - today: ¡Embrujado: ve a la luz de un farol para limpiarte!
  - new: ¡Te embrujaron: ve a la luz de un farol para limpiarte!

### 81. Settings, guest · UNNATURAL

- **File:** `apps/client/src/i18n/areas/settings/es.ts`
- **What is wrong:** "Guardar tu progreso en un email" = save it inside an email.
- `settings.profile.guestNote` (82 → 83 characters)
  - today: Juegas como invitado: tu tarjeta de jugador puede guardar tu progreso en un email.
  - new: Juegas sin cuenta: en tu tarjeta de jugador puedes vincular tu progreso a tu email.

### 82. Spire, record to beat · UNNATURAL

- **File:** `apps/client/src/i18n/areas/spire/es.ts`
- **What is wrong:** "A 3 pisos · récord 24" leaves out of what. The English is "3 floors to go".
- `spire.nudge.toGo.one` (26 → 30 characters)
  - today: A {n} piso · récord {best}
  - new: Falta {n} piso · récord {best}
- `spire.nudge.toGo.other` (27 → 32 characters)
  - today: A {n} pisos · récord {best}
  - new: Faltan {n} pisos · récord {best}

### 83. Spire, blessing at a checkpoint (screen reader) · UNNATURAL

- **File:** `apps/client/src/i18n/areas/spire/es.ts`
- **What is wrong:** "Bendición de control" = control blessing. The checkpoint is "punto de control".
- `spire.pick.labelCatchUp` (70 → 80 characters)
  - today: {heading}, bendición de control {round} de {of}, sigue el piso {floor}
  - new: {heading}, bendición del punto de control {round} de {of}, sigue el piso {floor}

### 84. Spire, briefing · UNNATURAL

- **File:** `apps/client/src/i18n/areas/spire/es.ts`
- **What is wrong:** "Briefing" is office English; the match says "PREPARACIÓN" for the same moment.
- `spire.brief.floorLabel` (17 → 20 characters)
  - today: Briefing del piso
  - new: Preparación del piso
- `spire.brief.bossLabel` (25 → 28 characters)
  - today: Briefing del piso de jefe
  - new: Preparación del piso de jefe

### 85. Results, damage recap · UNNATURAL

- **File:** `apps/client/src/i18n/areas/results/es.ts`
- **What is wrong:** "Dado / Sufrido" is dealt and suffered word for word. The tooltips under them say "Daño hecho / Daño recibido".
- `results.recap.dealt` (4 → 5 characters)
  - today: Dado
  - new: Hecho
- `results.recap.taken` (7 → 8 characters)
  - today: Sufrido
  - new: Recibido

### 86. Results, new season tier · UNNATURAL

- **File:** `apps/client/src/i18n/areas/results/es.ts`
- **What is wrong:** "¡Subes!" doesn't say what goes up.
- `results.season.burst` (7 → 12 characters)
  - today: ¡Subes!
  - new: ¡Nuevo tier!

### 87. Results, raid rewards · UNNATURAL

- **File:** `apps/client/src/i18n/areas/results/es.ts`
- **What is wrong:** The mode is "Raids de jefe" everywhere else.
- `results.reveal.bossRaids` (14 → 13 characters)
  - today: Raids de jefes
  - new: Raids de jefe

### 88. Party, who can join · UNNATURAL

- **File:** `apps/client/src/i18n/areas/lobby/es.ts`
- **What is wrong:** "Preguntar" as a choice between open and closed says nothing. It means people must request.
- `lobby.party.ask` (9 → 13 characters)
  - today: Preguntar
  - new: Con solicitud

### 89. Free-for-all tile · UNNATURAL

- **File:** `apps/client/src/i18n/areas/hub/es.ts`
- **What is wrong:** The line repeats the title above it word for word.
- `hub.modes.ffa.line` (29 → 31 characters)
  - today: Todos contra todos · con bots
  - new: Cada quien a lo suyo · con bots

### 90. Watching a room · UNNATURAL

- **File:** `apps/client/src/i18n/areas/hub/es.ts`
- **What is wrong:** The set phrase is "asiento en primera fila".
- `hub.room.watch.title` (23 → 23 characters)
  - today: Asiento de primera fila
  - new: Asiento en primera fila

### 91. Block a player · UNNATURAL

- **File:** `apps/client/src/i18n/areas/welcome/es.ts`
- **What is wrong:** "Se elimina, con sus solicitudes": it isn't clear what is deleted, the friendship or the person.
- `welcome.block.friendsWhat` (31 → 45 characters)
  - today: Se elimina, con sus solicitudes
  - new: Sale de tu lista, y se borran sus solicitudes

### 92. Getting started, first line · UNNATURAL

- **File:** `apps/client/src/i18n/areas/welcome/es.ts`
- **What is wrong:** "Que quieras… que quieras" twice in one breath, and the first half has no verb.
- `welcome.guide.lead` (93 → 98 characters)
  - today: Unos minutos para ver lo que trae el juego. En el orden que quieras; sáltate los que quieras.
  - new: Unos minutos para ver lo que trae el juego. Ve en el orden que prefieras y sáltate lo que quieras.

### 93. Court name, Sandstorm Canyon · UNNATURAL

- **File:** `apps/client/src/i18n/areas/match/es.ts`
- **What is wrong:** "Cañón Tormenta" reads as a cannon called Storm, and the sand is gone.
- `match.arena.sandstorm-canyon.name` (14 → 14 characters)
  - today: Cañón Tormenta
  - new: Cañón de Arena

### 94. Puffer fish · UNNATURAL

- **File:** `apps/client/src/i18n/areas/plaza/es.ts`
- **What is wrong:** "Globo Burbuja" and "Globo Espina" are balloons. The fish is "pez globo".
- `plaza.fish.name.bubble-puffer` (13 → 17 characters)
  - today: Globo Burbuja
  - new: Pez Globo Burbuja
- `plaza.fish.name.thorn-puffer` (12 → 16 characters)
  - today: Globo Espina
  - new: Pez Globo Espina

### 95. Fighters' lines · UNNATURAL

- **File:** `apps/client/src/i18n/areas/quips/es.ts`
- **What is wrong:** "Compartir es querer" misses the set phrase "compartir es vivir" (the story has the same slip). "Mayor alcance" needs "El". "La otra" without "que sigue" is unclear. "En rato" is missing "un". "Wombat" has no accent on Wombolder's own page.
- `quips.tidefin.siphon` (44 → 46 characters)
  - today: ¡Sifón Branquial! Compartir es querer. A mí.
  - new: ¡Sifón Branquial! Compartir es vivir. Conmigo.
- `quips.halcyra.reach` (42 → 45 characters)
  - today: Mayor alcance de la arena. Icónico, lo sé.
  - new: El mayor alcance de la arena. Icónico, lo sé.
- `quips.mossloth.wakeMe` (39 → 44 characters)
  - today: Despiértame para la partida… o la otra.
  - new: Despiértame para la partida… o la que sigue.
- `quips.mossloth.poke` (38 → 42 characters)
  - today: Toque… detectado… reacciono… en… rato…
  - new: Toque… detectado… reacciono… en… un… rato…
- `quips.wombolder.cantJump` (37 → 37 characters)
  - today: Eso fue un salto. Para un wómbat, sí.
  - new: Eso fue un salto. Para un wombat, sí.

### 96. Raids, names · UNNATURAL

- **File:** `apps/client/src/i18n/areas/raid/data-es.ts`
- **What is wrong:** "Luces fuera" is word for word from English, and "Hora Bruja" lacks its article: people say "la hora de las brujas".
- `raid.info.gloomshade.epithet` (11 → 19 characters)
  - today: Luces fuera
  - new: Se apagan las luces
- `raid.chapter.gloomshade.3` (10 → 21 characters)
  - today: Hora Bruja
  - new: La Hora de las Brujas

### 97. Shop, Astrabun's mochi skin · UNNATURAL

- **File:** `apps/client/src/i18n/areas/shop/es.ts`
- **What is wrong:** "Mochero" doesn't say "mochi" to anyone; in Peru it is a person from the town of Moche.
- `shop.skin.astrabun-mochi-maker` (7 → 13 characters)
  - today: Mochero
  - new: Maestro Mochi

### 98. iPhone app notice · UNNATURAL

- **File:** `apps/client/src/i18n/areas/misc/es.ts`
- **What is wrong:** "Está gratis" sounds like a promotion that ends. A free app "es gratis".
- `misc.iphoneApp.text` (154 → 152 characters)
  - today: TussleTails para iPhone y iPad está gratis en la App Store. Entra con tu cuenta y tu progreso va contigo. ¿Juegas como invitado? Guarda tu cuenta primero.
  - new: TussleTails para iPhone y iPad es gratis en la App Store. Entra con tu cuenta y tu progreso va contigo. ¿Juegas como invitado? Guarda tu cuenta primero.

## Part 3: the website

Read on `main` at 636c1d02: all 241 lines of `apps/site/i18n/es.json`, plus
the words the Spanish page takes from the game (`site-lines` in
`apps/site/es/index.html`, `apps/site/es/data/champions.json`). 16 findings
kept after a second look, over 38 lines, and 2 lines to add. The second look
dropped "Pega al suelo" (Grounds): it is the game's own name for the effect.

**What holds up well.** The page reads as if written in Spanish, in "tú",
with the fun in the right places ("hay recompensa por tu cabeza"). Places,
courts, dens and skins have the game's names.

**Legal and store texts.** There is nothing in Spanish to read: the privacy,
account and iPhone pages, the footer's legal lines and the store listing
in the repo are in English, as the owner decided. "Descárgalo en el App
Store" matches the site's own badge file for Spanish and is not a finding,
though the other lines say "la App Store".

### 99. A champion's reach ("Close / Mid / Long") · WRONG MEANING

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** On the Spanish page a close-range champion's reach reads "Alcance: Cerrar", the verb for closing a window. "Close" is not in `es.json`, so the page (`apps/site/es/index.html`, `site-lines`) took the game's first line that is "Close" in English, a button. **Add `"Close": "Corto"` to `es.json`.** "Alcance" is masculine, so the other two change as well. The Vietnamese, Japanese, Korean and Chinese pages have the same slip (Đóng, 閉じる, 닫기, 关闭).
- `Mid` (5 → 5 characters)
  - today: Media
  - new: Medio
- `Long` (5 → 5 characters)
  - today: Larga
  - new: Largo

### 100. Sunbara's role · WRONG MEANING

- **File:** `apps/site/es/data/champions.json`
- **What is wrong:** "Soporte" is the help desk: the same slip took the game's Support link. The game calls this role "Apoyo". The file is generated: **add `"Support": "Apoyo"` to `es.json`** and build again. In Korean and Chinese the role reads "customer service" (고객지원, 客服).
- `9.role` (7 → 5 characters)
  - today: Soporte
  - new: Apoyo

### 101. Pets, Sproutling · WRONG MEANING

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Te tararea de vuelta a la vida" = hums you back to life, word for word, and promises a revive. The power heals a little.
- `A seedling sprite that hums you back to health. Power: Mend.` (62 → 50 characters)
  - today: Un brotecito que te tararea de vuelta a la vida. Poder: Sanar.
  - new: Un brotecito que te cura tarareando. Poder: Sanar.

### 102. Pets, Quillpup · WRONG MEANING

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Muerde por ti" = bites in your place. The power sends a blow back.
- `A prickly pup that bites back for you. Power: Thorns.` (54 → 67 characters)
  - today: Un cachorrito espinoso que muerde por ti. Poder: Púas.
  - new: Un cachorrito espinoso que devuelve los golpes por ti. Poder: Púas.

### 103. Skins, last line of the list · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Velas todas" is spelled right but is read as "candles", all the more after a list of things for sale.
- `Showing {shown} of {total} skins · see them all in the Shop` (61 → 63 characters)
  - today: Mostrando {shown} de {total} skins · velas todas en la Tienda
  - new: Mostrando {shown} de {total} skins · míralas todas en la Tienda

### 104. Plaza text · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Toca a cualquiera" = touch anybody. With a public of children, name what is tapped.
- `Between matches, the Plaza is where everyone hangs: dash around, wave, dance, high-five your friends, and tap anyone to add them or invite them to your party. Day and night follow your own clock.` (198 → 215 characters)
  - today: Entre partidas, todos se juntan en la Plaza: corre, saluda, baila, choca los cinco con tus amigos y toca a cualquiera para agregarlo o invitarlo a tu grupo. El día y la noche siguen tu propio reloj.
  - new: Entre partidas, todos se juntan en la Plaza: corre, saluda, baila, choca los cinco con tus amigos y toca el personaje de quien quieras para agregarlo o invitarlo a tu grupo. El día y la noche siguen tu propio reloj.

### 105. First screen, badge · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Gratis para jugar" is "free to play" word for word.
- `Free to play` (17 → 12 characters)
  - today: Gratis para jugar
  - new: Juega gratis

### 106. Second paragraph, where it is free · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "En tu navegador en todo lo demás" has to be read twice: everything else what?
- `Free on the App Store for iPhone and iPad, free in your browser on everything else. New stuff drops all the time, and your progress stays yours through every update.` (169 → 175 characters)
  - today: Gratis en la App Store para iPhone y iPad, y gratis en tu navegador en todo lo demás. Siempre llegan cosas nuevas, y tu progreso sigue siendo tuyo en cada actualización.
  - new: Gratis en la App Store para iPhone y iPad, y en tu navegador en cualquier otro dispositivo. Siempre llegan cosas nuevas, y tu progreso sigue siendo tuyo en cada actualización.

### 107. The app is out · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Está gratis" sounds like a promotion that ends. A free app "es gratis".
- `Made for phones held sideways, with controls made for thumbs. TussleTails for iPhone and iPad is free on the App Store: same account, same progress. On Android, install it straight from Chrome: no store, no wait.` (237 → 235 characters)
  - today: Hecho para celulares en horizontal, con controles pensados para tus pulgares. TussleTails para iPhone y iPad está gratis en la App Store: misma cuenta, mismo progreso. En Android, instálalo directo desde Chrome: sin tienda y sin esperas.
  - new: Hecho para celulares en horizontal, con controles pensados para tus pulgares. TussleTails para iPhone y iPad es gratis en la App Store: misma cuenta, mismo progreso. En Android, instálalo directo desde Chrome: sin tienda y sin esperas.

### 108. "Tu banda" · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Banda" for a group of friends is Mexican; elsewhere it is a gang or a music group.
- `It all starts from PLAY: go Solo and bots jump in when the queue's quiet, or flip to Party and bring your crew.` (117 → 119 characters)
  - today: Todo empieza en JUGAR: entra en Solo y llegan bots cuando la fila está tranquila, o cambia a Grupo y trae a tu banda.
  - new: Todo empieza en JUGAR: entra en Solo y llegan bots cuando la fila está tranquila, o cambia a Grupo y trae a tus amigos.
- `<span data-count="7">7</span> zones, 10 floors each, with an elite halfway up and a boss at the top. Climb solo or bring your crew, up to 4.` (140 → 151 characters)
  - today: <span data-count="7">7</span> zonas de 10 pisos cada una, con un élite a la mitad y un jefe en la cima. Escala solo o con tu banda, hasta 4.
  - new: <span data-count="7">7</span> zonas de 10 pisos cada una, con un élite a la mitad y un jefe en la cima. Escala por tu cuenta o con tus amigos, hasta 4.

### 109. Make it yours · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Una guarida que llamar hogar" copies "a den to call home" without the "a la".
- `Skins with their own entrance and victory, a pet sidekick and a den to call home. Try anything on in the fitting room first: every piece is a glow-up, never extra power.` (187 → 192 characters)
  - today: Skins con su propia entrada y victoria, una mascota compañera y una guarida que llamar hogar. Pruébate lo que quieras primero en el probador: cada pieza es puro estilo, nunca poder extra.
  - new: Skins con su propia entrada y victoria, una mascota compañera y una guarida a la que llamar hogar. Pruébate lo que quieras primero en el probador: cada pieza es puro estilo, nunca poder extra.

### 110. Heritage sets · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Sets de tradición" is not said, and the cards below it say "Herencia vietnamita", "Herencia japonesa"…
- `Heritage sets` (17 → 16 characters)
  - today: Sets de tradición
  - new: Sets de herencia

### 111. Looks: "look" · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Look" for what the Shop calls "skin" (pets) and Fighters "estilo" (the fighter's own). See the skin finding in part 2.
- `A tiny sidekick follows your champion into battle and around the Plaza, joins your emotes and dances when your side takes a round. 3 kinds, 63 looks to dress them in, and a free day to try each one. A Mythical look brings its own entrance, aura and signature move.` (264 → 266 characters)
  - today: Una compañerita sigue a tu campeón a la batalla y por la Plaza, se une a tus emotes y baila cuando tu equipo gana una ronda. 3 especies, 63 looks para vestirla y un día gratis para probar cada uno. Un look Mítico trae su propia entrada, aura y movimiento estrella.
  - new: Una compañerita sigue a tu luchador a la batalla y por la Plaza, se une a tus emotes y baila cuando tu equipo gana una ronda. 3 especies, 63 skins para vestirla y un día gratis para probar cada una. Una skin Mítica trae su propia entrada, aura y movimiento estrella.
- `{name}, the Classic look, playing its entrance and then its victory` (64 → 77 characters)
  - today: {name}, el look Clásico, haciendo su entrada y luego su victoria
  - new: {name}, el estilo Clásico, haciendo su entrada y luego celebrando su victoria

### 112. Descriptions of the skin clips (screen reader) · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** "Haciendo su victoria" ("doing its victory") is not Spanish. The last line is the piece the page puts into "{name} con {skin}, {plays}".
- `Cinder Medic in the game's fitting room, playing its victory` (60 → 62 characters)
  - today: Médico Ceniza en el probador del juego, haciendo su victoria
  - new: Médico Ceniza en el probador del juego, celebrando su victoria
- `Storm Corsair in the game's fitting room, playing its victory` (64 → 66 characters)
  - today: Corsario Tormenta en el probador del juego, haciendo su victoria
  - new: Corsario Tormenta en el probador del juego, celebrando su victoria
- `Sun Sovereign in the game's fitting room, playing its victory` (61 → 63 characters)
  - today: Soberano Solar en el probador del juego, haciendo su victoria
  - new: Soberano Solar en el probador del juego, celebrando su victoria
- `Chim Lạc Đông Sơn in the game's fitting room, playing its victory` (64 → 66 characters)
  - today: Chim Lạc Đông Sơn en el probador del juego, haciendo su victoria
  - new: Chim Lạc Đông Sơn en el probador del juego, celebrando su victoria
- `Maneki Neko in the game's fitting room, playing its victory` (58 → 60 characters)
  - today: Maneki Neko en el probador del juego, haciendo su victoria
  - new: Maneki Neko en el probador del juego, celebrando su victoria
- `Seonbi in the game's fitting room, playing its victory` (53 → 55 characters)
  - today: Seonbi en el probador del juego, haciendo su victoria
  - new: Seonbi en el probador del juego, celebrando su victoria
- `Wu Long in the game's fitting room, playing its victory` (54 → 56 characters)
  - today: Wu Long en el probador del juego, haciendo su victoria
  - new: Wu Long en el probador del juego, celebrando su victoria
- `Luchador in the game's fitting room, playing its victory` (55 → 57 characters)
  - today: Luchador en el probador del juego, haciendo su victoria
  - new: Luchador en el probador del juego, celebrando su victoria
- `playing its victory` (20 → 22 characters)
  - today: haciendo su victoria
  - new: celebrando su victoria

### 113. Weekend Cup · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** Needs the article, as in the title next to it, "Campeón del Finde" (see part 2).
- `Weekend Cup frame: Gold laurels, a red ribbon and the Cup on top: win a Weekend Cup` (100 → 102 characters)
  - today: Marco de la Copa de Finde: laureles dorados, una cinta roja y la Copa arriba: gana una Copa de Finde
  - new: Marco de la Copa del Finde: laureles dorados, una cinta roja y la Copa arriba: gana una Copa del Finde
- `Every match against real players in Golden Hour (Fri, Sat and Sun, 6 to 9 PM Pacific) counts for the weekend table: 3 points for a win, 1 for a loss. Play 3 to get on the board, the top 10 show in Ranks, and #1 takes the title Weekend Champion plus the Weekend Cup frame: gold laurels, a red ribbon and the Cup on top. Only the Cup gives it, so it's lowkey iconic.` (410 → 411 characters)
  - today: Cada partida contra jugadores reales en la Hora Dorada (vie, sáb y dom, de 6 a 9 PM hora del Pacífico) cuenta para la tabla del finde: 3 puntos por victoria, 1 por derrota. Juega 3 para entrar a la tabla, el top 10 sale en Rangos y el #1 se lleva el título Campeón del Finde más el marco de la Copa de Finde: laureles dorados, una cinta roja y la Copa arriba. Solo la Copa lo da, así que, en serio, es icónico.
  - new: Cada partida contra jugadores reales en la Hora Dorada (vie, sáb y dom, de 6 a 9 PM hora del Pacífico) cuenta para la tabla del finde: 3 puntos por victoria, 1 por derrota. Juega 3 para entrar a la tabla, el top 10 sale en Rangos y el #1 se lleva el título Campeón del Finde más el marco de la Copa del Finde: laureles dorados, una cinta roja y la Copa arriba. Solo la Copa lo da, así que, en serio, es icónico.

### 114. "Campeones" and "luchadores" · UNNATURAL

- **File:** `apps/site/i18n/es.json`
- **What is wrong:** The site calls the fighters "campeones", the game "luchadores", and so does the site itself in "un luchador al azar" and "Victoria para cada luchador". In Spanish "campeón" is who won, and the Cup on this very page has one. The English has the same two words; the owner may prefer to keep both.
- `Champions` (9 → 10 characters)
  - today: Campeones
  - new: Luchadores
- `The roster` (13 → 14 characters)
  - today: Los campeones
  - new: Los luchadores
- `2 champions for every element` (24 → 25 characters)
  - today: 2 campeones por elemento
  - new: 2 luchadores por elemento
- `Pick a champion` (16 → 17 characters)
  - today: Elige un campeón
  - new: Elige un luchador
- `Previous champion` (16 → 17 characters)
  - today: Campeón anterior
  - new: Luchador anterior
- `Next champion` (17 → 18 characters)
  - today: Siguiente campeón
  - new: Siguiente luchador
- `Vietnamese heritage, made with love: 18 figures, 1 for every champion, each with its own story.` (102 → 103 characters)
  - today: Herencia vietnamita, hecha con amor: 18 figuras, 1 para cada campeón, cada una con su propia historia.
  - new: Herencia vietnamita, hecha con amor: 18 figuras, 1 para cada luchador, cada una con su propia historia.
- `Japanese heritage, made with love: 18 figures, 1 for every champion, each with its own story.` (100 → 101 characters)
  - today: Herencia japonesa, hecha con amor: 18 figuras, 1 para cada campeón, cada una con su propia historia.
  - new: Herencia japonesa, hecha con amor: 18 figuras, 1 para cada luchador, cada una con su propia historia.
- `Korean heritage, made with love: 18 figures, 1 for every champion, each with its own story.` (99 → 100 characters)
  - today: Herencia coreana, hecha con amor: 18 figuras, 1 para cada campeón, cada una con su propia historia.
  - new: Herencia coreana, hecha con amor: 18 figuras, 1 para cada luchador, cada una con su propia historia.
- `Chinese heritage, made with love: 18 figures, 1 for every champion, each with its own story.` (97 → 98 characters)
  - today: Herencia china, hecha con amor: 18 figuras, 1 para cada campeón, cada una con su propia historia.
  - new: Herencia china, hecha con amor: 18 figuras, 1 para cada luchador, cada una con su propia historia.
- `Mexican heritage, made with love: 18 figures, 1 for every champion, each with its own story.` (100 → 101 characters)
  - today: Herencia mexicana, hecha con amor: 18 figuras, 1 para cada campeón, cada una con su propia historia.
  - new: Herencia mexicana, hecha con amor: 18 figuras, 1 para cada luchador, cada una con su propia historia.
