# Chapter 7's backdrops in Blender

Coilworks and the Conductor Ring: a wet works town under a split storm. Made the same way as
[chapter 1](CHAPTER-1.md) to [chapter 3](CHAPTER-3.md). Each picture keeps its
name, size, box and foot lines, so it drops in as it is.

Percent (foot) is up from the panel's bottom; across and rows are the
picture's units, 3600 by 900. The eye line is row 504 unless said.

| Place               | Folder in `scripts/comic-blender/`               | What stands where                                                                                                       | State   |
| ------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------- |
| The town from above | `coil_wide/`, `coil_sky/`                        | The storm line down the middle; the Ring past the last roofs.                                                           | painted |
| Its street          | `coil_street/`, `coil_basket/`, `coil_rooftops/` | Wall 23; railing 470–940/22; laundry 2500–3090/26.                                                                      | painted |
| The tram stop       | `coil_stop/`, `coil_rail/`                       | Wall 28; shelter 390–990/24; lamps 1165–1215, 2935–2985/24.                                                             | painted |
| The tram's roof     | `coil_roof/`                                     | Wall 27; vents 920–1105, 1380–1560, 2620–2810/25; pole 2075–2305/20.                                                    | painted |
| Inside the works    | `coil_works/`                                    | Wall 30; drums 230–370, 3160–3300/16; stage 980–2620/24; crates 3375–3490/23.                                           | painted |
| Neon roof           | `coil_neon/`                                     | Wall 27; water tank 195–405/28; skylight 505–810/24.                                                                    | painted |
| Magnet yard         | `coil_magnets/`                                  | By night and in the evening; the bucket is a picture of its own.                                                        | painted |
| Switchyard          | `coil_switch/`                                   | One yard, whole and soft.                                                                                               | painted |
| The Ring's stair    | `ring_climb/`                                    | Dark, then a flight at a time as its lights come on; the yard's far gate.                                               | painted |
| The Ring's decks    | `ring_deck/`                                     | The lower deck; the top, still and live; lever, coil and cap stand close.                                               | painted |
| The south side      | `ring_south/`                                    | The stair's treads must carry unit 2506 at row 748, 2664 at row 812 and 65.6 % at row 684 (Pyranda, Cindrake, Voltkit). | painted |

**Flames, rain and lightning move** (owner, 1 Jan: "Duyệt sóng thật"): none is
painted into a backdrop. Each of the storm's forks is a see-through picture of
its own, to flare by turns (`coil_sky/bolts.py`, `bolts_near.py`): over the far
storm `coilworks-fork-west` and `-east`, over the town's storm
`coilworks-sky-fork-west` and `-east`; their boxes in the frame are `CUT` in
`coil_sky/pictures.py`. `backdrops/split-storm.ts` is the one place that puts
a storm's sky and its two forks together, each a piece of its own, with soft
copies for close-ups; every storm place takes its `far` from there. Where the
forks strike is each place's own: clear of its signs, magnets and towers, and
inside what a small phone shows (`tests/unit/comic-split-storm.test.ts`). The
blue one's color is `BURNING` in `coil_sky/pictures.py`. Each grows out of a cloud and ends on the hills' ridge
or the far roofs. The coils' small still sparks stay in the pictures. Rain is
two falling layers of the comic's own.

What is only light (lightning, live wires, the tram roof's power) stays the
game's own, and so does the storm twins' shape in the clouds.

**The tram is part of the street, not of the cast.** Its picture stands in the
middle layer (`TRAM` in `chapter-7-tram.ts`), and the platform, with its lamps
and its shelter, is drawn in front of it (`front` in `backdrops/coilworks.ts`).
Its size comes from the wire: the wheels on the track's row, the pole's end on
the wire's (`coil_stop/tram.py`, `RAIL` and `WIRE`). Move either and it follows.

**Two faces in one plane render as a flat black patch**, and a rod bent into a
ring shows a notch where its ends meet: let the sides of a box butt instead of
overlap, and close a ring with `hoop` (`trail-blender/coilworks/town.py`), whose
ends taper inside each other. Look for both at 3x.

**The world trail shares these models** (`scripts/trail-blender/coilworks/`),
and its pictures are of them as they are. What only a close look needs (seamless
rings, dark lamps, polished coils) is an option there that is off by default:
`closed`, `live`, `polished`, `core`. The lever seen close is the comic's own
(`coil_town/switch_lever.py`).
