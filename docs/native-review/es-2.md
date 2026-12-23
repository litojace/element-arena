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
