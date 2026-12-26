# Fire in skills, 2.0: every fire, and two looks

Pictures from the real match on High, 844×390. TODAY is `claude/game-2-0` with #1795 merged in.
[All four attacks in one picture](all-four.png). The clips play three times over.

| Attack | Stills | Clip |
| --- | --- | --- |
| Cindrake, Sunfire Pillar | [png](sunfire-pillar.png) | [mp4](sunfire-pillar.mp4) |
| Pyranda, Chestnut Storm | [png](chestnut-storm.png) | [mp4](chestnut-storm.mp4) |
| Cindrake, Crest Flare | [png](crest-flare.png) | [mp4](crest-flare.mp4) |
| Lumiwick, Flame Ring | [png](flame-ring.png) | [mp4](flame-ring.mp4) |

- **A, Living fire** (my pick): torn from climbing noise, soft tones inside, licks that split and burn out.
- **B, Curled fire**: hooked tongues in flat tones, red drops let go above them.

## Every fire in a fight

"Seen" is how it was judged: on film, or from the code only.

| Fire | Where | Seen | Verdict |
| --- | --- | --- | --- |
| Sunfire Pillar: column, rim, cast flame | `ultimate-fx/sunfire-pillar.ts`, `fire-column.ts` | film | Repaint: candy cane, claws at even gaps |
| Its drake and lava floor | `fire-drake.ts`, `lava-floor.ts` | film | Leave: scales and crust, not flames |
| Its burnt path | `burnt-path.ts` | code | Check in step 2 |
| Chestnut Storm: tail, blast, husks, falling burr | `ultimate-fx/chestnut-storm.ts` | film | Repaint: teardrops round flat discs; leave the burr and the husks |
| Crest Flare | `skill-fx/cindrake/crest-flare.ts` | film | Repaint: loose darts, not a breath |
| Cinder Snap | `skill-fx/cindrake/cinder-snap.ts` | film | Repaint its flames; leave the coal fangs |
| Heat Cracks' spits | `skill-fx/cindrake/heat-cracks.ts` | film | Repaint the spits; leave the cracks |
| Magma Leap | `skill-fx/cindrake/magma-leap.ts` | code | Repaint: same teardrop |
| Ember Curtain, Noren | `skill-fx/pyranda/ember-curtain.ts`, `noren.ts` | film | Repaint: teardrops in a row |
| Chestnut Mortar, launch, Hot Coals | `skill-fx/pyranda/` | film (mortar), code | Repaint the flames; leave nuts and coals |
| Ember Lob | `skill-fx/pyranda/ember-lob.ts` | film | Repaint its tail; its break is good |
| Catching fire when hit | `skill-fx/scorched.ts` | code | Repaint: same teardrop |
| Other fire hits | `skill-fx-fire.ts` | code | Leave unless film says otherwise: soft particles, no outline |
| Duskveil's cold flame, on the ghosts and the lantern | `skill-fx/duskveil/cold-flame.ts`, `ghostfire.ts`, `haunted-lantern.ts` | film (small; lantern's fire not seen) | Repaint the flame in cold tones; leave the ghosts |
| Lumiwick, Flame Ring | `boss-skills/lumiwick/ring.ts`, `ring-show.ts` | film | Repaint: one candle, repeated at even gaps |
| Lumiwick, Heat Mark's rim | `boss-skills/lumiwick/seal.ts` | film | Repaint the rim; leave the seal and its candle |
| Lumiwick, brazier flare | `boss-skills/lumiwick/wicks.ts` | code | Repaint the flare; leave the wick's two small flames |
| Lumiwick, burning wax (Dive, Scorched Earth), Ember Rain | `paint/burning-wax.ts`, `wax.ts` | film | Leave: the mark of richness |
| Lumiwick, ribbons' ends, sparks round it | `gust.ts`, `moments.ts` | code | Leave: single candle flames, as they should be |
| Cragmuff, meteor and eruption | `boss-skills/cragmuff/meteor.ts`, `eruption.ts` | film | Leave: painted already, rock and glow |
| Lumoth's lantern, Halcyra's Focus Shot | `kindle.ts`, `focus-shot.ts` | code | Leave: light, not fire |

I found no ring of fire of Cragmuff's in the 2.0 skills: its slam throws up rock.
