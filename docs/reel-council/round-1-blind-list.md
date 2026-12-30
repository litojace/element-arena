# Merged list for blind judging (32 raw ideas, 21 after merging). Names of authors removed.

All use real bot matches (or the Plaza where said), normal speed, 22 to 30 s, tiny logo over the opening action, end card.

1. HOW DID THE SLOTH WIN? (format "How did ___ win?") | Opens on the knockout: sloth on a sliver of health, big bully drops. Quick rewind. The sloth is being flattened, plants a seed (arrow: "Remember this one."), hardly moves, is cornered; Lazy Swap: they trade places, the bully stands on the grown seed, rooted; knockout, now understood. Last: sloth unbothered. 1v1, Mossloth. Share: your lazy friend who still wins.
2. LET ME LEAVE | A creature runs, a lemur's tail yanks it back. Counter "Goodbyes: 1, 2, 3". Each escape is dragged back. Low on health it stops running, turns round and wins (variant: the lemur is the one leashed at the end). Last: alone, "Finally. Space." 1v1, Coilemur v Tidefin/Voltkit/Halcyra. Share: your clingiest friend.
3. LEAST EFFORT WINS | "Watch the sloth. Barely moves." Three others brawl; four distance bars grow, the sloth's hardly; the other three fall; the sloth is the one left. 4-player free-for-all. Share: tag your laziest friend.
4. YOU'RE THE REF (format) | Two slivers of health, both shots flying. Freeze: "Who falls first?" Back 15 s, the lead flips twice, same freeze, "Final call, ref.", play on, one falls, exact health left. 1v1. Share: does your friend call it right?
5. NOBODY WON THIS | Two fighters nose to nose, "Neither will say sorry." An argument in captions; both fall in the same tick; the game's own "Round drawn"; "Good talk." 1v1. Share: whoever you argue with.
6. WHO GOT HIM? (format) | A rabbit is knocked out, freeze: "Who got him?" Three suspects tagged OWL, PANDA, GHOST. Back 10 s, wide: owl misses, panda lands short, then the ghost's shot comes from behind a wall. Last: "It's always the quiet one." Free-for-all, Crystal Hollow. Share: they'll guess wrong too.
7. WRONG WAY | "His controls are backwards": a confused rabbit with no health walks at the owl; arrows "wants" / "goes"; the stumble makes the finishing beam miss; it ends up beside the owl and wins. 1v1.
8. THAT ONE FRIEND (format) | "That friend who never waits." Rabbit dives in alone, the capybara healer saves it: "Saved: 1", 2, 3. Then the healer is cornered and the reckless one comes back and wins it. Last: "Send this to yours." 2v2. Later: the one who hides, the one who is always late.
9. WHICH DOT IS THE SLOTH? (format) | Dots chase each other on a dark map; "Lock it in."; the same seconds open as the real fight in sync; the lazy dot was setting traps and wins. Free-for-all (4). Share: bet you get this wrong.
10. TOP CAN'T SEE BOTTOM | Two stacked screens of one duel, one per player: above, the panda looks around at nothing; below, a see-through octopus creeps up. Ambushes; then the coals reveal it on both; divider slides away; knockout. 1v1, Shadopus v Pyranda.
11. THE SHRINKING CIRCLE | Four animals in a closing ring, camera pushing in as fast as it closes, "4 LEFT … 1 LEFT", one unbroken shot. Free-for-all.
12. DR. CAPYBARA (format) | "Doctor, I am NOT pushy." Therapy by the Plaza fountain (capybara and wombat, a duck), cut against real clips that contradict each line ("I gave them room": shove into a wall). Then doctor v patient, a real duel; the healer wins. "Same time next week?" Next patients: the clingy lemur, the octopus nobody sees. Share: this is you in therapy.
13. THE PACT | "Besties. They made a pact." In a free-for-all two friends never hit each other; rivals fall; only the two are left. "Oh." They go for each other at once. "There was no Rule 2." Plaza: still besties. Share: the friend who would do this.
14. WRONG SIDE OF THE RING | Sloth outside the closing ring, losing; swaps places; now the rival is outside. 1v1.
15. STOP SHOOTING | "One more hit wins it." A sugar-glider pours bolts at a lynx whose guard is up; the bounce knocks out the shooter. Short replay, arrow: "That was yours." 1v1, Voltkit/Halcyra v Auralynx, Crystal Hollow. Share: the friend who never stops shooting.
16. YOUR MOVE (format) | The ground quakes round an axolotl on a sliver of health. Freeze: DASH / RUN / STAND STILL. How they got here. Dash = stunned, run = hit. Play on: it stands still, shoots, wins. 1v1, Tidefin v Terradon. Share: what does your friend pick?
17. TWO SECONDS AGO | A kingfisher keeps jumping back to where she was 2 s ago; the last time she jumps back into a frost trap set on her past. 1v1, Halcyra v Glacelle.
18. JUST ONE MORE GAME (format) | "Just one more game." The last 4 s of each round of one real 3-2 match: 0-2 down ("OK, last one."), 1-2 ("Wait."), 2-2, the decider, comeback. "Rematch?" 1v1.
19. REAL ANIMAL, REAL MOVE (format) | A wombat's rump sends a rival flying: "Wombats fight with their butts." "Not a joke. Real wombats do." One real round, behind, then the rump wins it. "Science." Next: axolotls regrow, pangolins wear armor. One checked fact a film. Share: a fact for people who don't play.
20. HIS LANTERN ISN'T OUT | 2v2. Ghost hangs a lantern: "Remember this lantern." It is knocked out: "He's out." The lantern keeps shooting: "His lantern isn't." It gets the last enemy. Share: still helping after you're gone.
21. THE FLOOR WINS (format) | "Don't look at the fighters." Two brawl on a kitchen floor; burners flare in turn; the one about to win is knocked out by the stove. "Stove 1, Fighters 0." 1v1, Sweet Kitchen.

## Checked facts (code of version 1.2)

- The ring starts 120 s into a round; rounds last 14 to 50 s: it almost never appears (11, 14).
- A bounced shot does hurt and can knock out the shooter, but as instant damage: NO bolt is seen flying back, and the knockout pause is plainer (15, 5).
- Bots swap onto their own seedlings on purpose; never plan burners or the ring (1, 14). Expert bots dodge most shots and jump over seeds; "human-like" bots don't, needs a small change to the caster.
- Same-tick double knockouts exist ("Round drawn"), rare. Seedlings, lanterns and coals outlive their fighter (20). A burner knockout is uncommon and nobody is credited (21).
- No emotes in fights. Halcyon Rewind heals at most 18.
- Tools today: 1v1 has 2, 2v2 and free-for-all exactly 4 fighters; the caster scores close finishes, comebacks, lead changes, ultimates, orbs, clutches: any other event (swap, pull, bounce, distance) needs a small detector. The Reel cutter has no free captions, arrows, counters, freezes or jumps: one shared overlay build (medium) serves all of these ideas, then small. Two players' views need two recordings and new compositing. Nothing here has been cast yet, so how often each happens is unknown.
- On a tall Reel the sideways game is a strip about 1000 px wide: fighters are small in a wide shot.
