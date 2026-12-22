# Victories: 26 pieces

Sheets: [phone size](victories-1.webp) ([2](victories-2.webp), [3](victories-3.webp)),
[enlarged](victories-close-1.webp) ([2](victories-close-2.webp), [3](victories-close-3.webp)).
Voltkit, Bamboo Dojo, High graphics, at 0.2, 0.6, 1.0, 1.7 and 2.5 s. The
break's words and dark veil are hidden in the sheets; [what a player really
sees](victory-in-a-match.webp) shows them.

**The most important thing found here: a victory has about 1.1 s.**
Today the break's veil and words, or the results sheet, come up on the
knockout's first frame: at a round's end the victory plays darkened under
"YOUR TEAM TAKES THE ROUND", and at the match's end the results sheet hides it
completely. PR #1558 (owner approved, not merged) leaves the court clear for
1.1 s after a knockout. So a victory's best moment must come before about
1.0 s, and from about 0.6 s the name plate and health bar stand about 65 to 105 units over
the feet again. The Lobby, Wardrobe and Shop do show all 3 s.

**How it is built.** Each is drawn behind the fighter every frame for 3 s,
fading from 2.4 s. On top: Epic and up scatter the same random stars;
Legendary adds the same pulse ring and 8 turning rays; Mythical the same crown
of coloured sparkles (`tier-fx.ts`). *Best moment*: from the code's own times.

| Piece | Tier, how you get it | What it shows today | Best moment | Looks like | Verdict |
| --- | --- | --- | --- | --- | --- |
| Meteor finale `meteor-finale` | Epic, level 35 | Three thin slanted lines with a star at the tip; small ovals on the floor | 0.7 to 1.2 s | the four season finales: **the same drawing** | Redo |
| Tidal Voyage finale `season-tide-victory` | Epic, season tier 30 | the same, in teal | the same | the same | Redo |
| Ember Festival finale `season-ember-victory` | Epic, season tier 30 | the same, in orange | the same | the same | Redo |
| Aurora Trails finale `season-aurora-victory` | Epic, season tier 30 | the same, in violet | the same | the same | Redo |
| Astral Carnival finale `season-astral-victory` | Epic, season tier 30 | the same, in pink | the same | the same | Redo |
| Fireworks `festival-victory` | Epic, 2,880 coins | One thin ring of dots at a time, every 0.45 s, often behind the health bar | none: the same burst six times | the fireworks of Wa no Kokoro and Stars & Stripes skins | Redo |
| Flower-shower `garden-victory` | Epic, 1,800 | A few pink specks drift down. Barely seen | none | the shared random stars | Redo |
| Meteor `meteor-victory` | Mythical, 4,500 | A see-through grey disc, small streaks; a burst overhead | **1.3 s: too late** | Supernova (disc behind), Meteor finale (streaks) | Redo |
| Supernova `galaxy-victory` | Mythical, 4,500 | Flat violet discs inside each other, a small star, a ring | 0.3 s, then still | Meteor, Sunset, Eclipse (a disc behind) | Redo |
| Eclipse finale `eclipse-finale` | Mythical, level 85 | A dark moon slides over a sun behind you, a corona flares | **1.3 s: too late** | none | Keep the idea, bring it forward |
| Sunset `seaside-victory` | Epic, 1,800 | A sun with rays behind, waves at the feet | 0.5 s | Clock-tower at a glance (yellow disc behind) | Keep |
| Clock-tower `steamworks-victory` | Epic, 2,880 | A brass clock behind; its hands meet at twelve | **1.1 s: just too late** | Sunset at a glance | Keep the idea, strike by 0.8 s |
| Cake `candy-victory` | Epic, 1,800 | A three-tier cake with candles pops up, confetti bursts | 0.5 s | none | **Keep** |
| Trophy `trophy-victory` | Epic, 1,800 | A gold cup rises over the head: straight behind the health bar, so only its foot shows | 0.6 s | none | Keep the idea, move it clear |
| Level Up `retro-victory` | Epic, 1,800 | "LEVEL UP!" in pixels, blinking hard between two colours 3 times a second | 0.25 s | none | Redraw: small, thin, hard blink |
| Balloon `balloon-victory` | Epic, 1,800 | Balloons rise one by one | from 1 s: three are up by then | none | Keep the idea, start faster |
| Disco `disco-victory` | Epic, 2,880 | A mirror ball comes down and hides behind the health bar; faint lights on the floor | 0.6 s | none | Keep the idea, move it clear |
| Snow-globe `winter-victory` | Epic, 2,880 | A globe round the fighter; it does not shake, and it appears at once, with no fade in | none | none | Redraw: "shakes around you" |
| Sky-curtain `borealis-victory` | Mythical, 4,500 | Curtains of light, short and faint, half of them behind the health bar | 0.6 s | none | Keep the idea, far grander |
| Rainbow Fan `rainbow-fan` | Legendary, Prismell's feat | Nine crystals fan out on coloured stems; the middle three end up behind the health bar | 0.7 s | none | **Keep** |
| Rockslide Flex `rockslide-flex` | Legendary, Cragmuff's feat | You stand on a pile of stones; amber spikes at both sides | 0.6 s | Mountainborn entrance (the same spikes) | Keep the pile, redraw the spikes |
| Twin Spark `twin-spark` | Legendary, Storm Twins' feat | Two jellies meet over your head | 1.0 to 1.35 s: too late | Lightning-strike entrance (same boss) | Keep, bring it forward |
| Feather Fall `feather-fall` | Legendary, Lumiwick's feat | Lanterns float up; the feathers come after 1.2 s, thin as splinters | **too late** | none | Redraw |
| Splashdown `splashdown` | Legendary, Tidelotl's feat | The same flat wave as the Riptide entrance, mirrored, then it falls | 0.55 s, crash 0.8 to 1.2 s | Riptide entrance | Redraw both |
| Crescent Bow `crescent-bow` | Legendary, Inkpurr's feat | A small crescent beside you, an ink pool, tiny lanterns | 0.9 s | Shadowstep entrance (same boss) | Redraw: the moon is far too small |
| Sweet Dreams `sweet-dreams` | Legendary, Snoozaku's feat | A little sleeping baku floats beside you; the starry cloud of its words is only specks | from 0.3 s | none | **Keep** |

## Look-alike groups

1. **One drawing in five colours:** Meteor finale and the four season finales. The worst group.
2. **A see-through disc behind you:** Supernova, Meteor (the two dearest), and at a glance Sunset and Clock-tower.
3. **Only specks:** Fireworks, Flower-shower.
4. **An entrance and a victory of the same boss, same drawing:** Riptide and Splashdown, Mountainborn and Rockslide Flex.

## In numbers

- 26 of 26 scatter the same stars; the 7 Legendary and 4 Mythical share one ring and one set of rays, the 4 Mythical one crown of sparkles as well.
- 5 reach their best moment at about 1.1 s or later (Meteor, Eclipse finale, Clock-tower, Twin Spark, Feather Fall), and 3 build to none (Fireworks, Flower-shower, Snow-globe).
- Keep as they are: 4 (Cake, Sunset, Rainbow Fan, Sweet Dreams). Keep the idea and redraw or retime: 13. New: 9.
