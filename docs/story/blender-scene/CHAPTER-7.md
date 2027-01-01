# Chapter 7's backdrops in Blender: the plan

Coilworks and the Conductor Ring: a wet works town under a split storm. Made the same way as
[chapter 1](CHAPTER-1.md) to [chapter 3](CHAPTER-3.md). Each picture keeps its
name, size, box and foot lines, so it drops in as it is. Nothing goes into the
game until the owner has seen the whole chapter and said yes.

Percent (foot) is up from the panel's bottom; across and rows are the
picture's units, 3600 by 900. The eye line is row 504 unless said.

| Place               | Folder in `scripts/comic-blender/`               | What stands where                                                                                                       | State   |
| ------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------- |
| The town from above | `coil_wide/`, `coil_sky/`                        | The storm line down the middle; the Ring past the last roofs.                                                           | drafted |
| Its street          | `coil_street/`, `coil_basket/`, `coil_rooftops/` | Wall 23; railing 470–940/22; laundry 2500–3090/26.                                                                      | drafted |
| The tram stop       | `coil_stop/`, `coil_rail/`                       | Wall 28; shelter 390–990/24; lamps 1165–1215, 2935–2985/24.                                                             | drafted |
| The tram's roof     | `coil_roof/`                                     | Wall 27; vents 920–1105, 1380–1560, 2620–2810/25; pole 2075–2305/20.                                                    | drafted |
| Inside the works    | `coil_works/`                                    | Wall 30; drums 230–370, 3160–3300/16; stage 980–2620/24; crates 3375–3490/23.                                           | drafted |
| Neon roof           | `coil_neon/`                                     | Wall 27; water tank 195–405/28; skylight 505–810/24.                                                                    | drafted |
| Magnet yard         | `coil_magnets/`                                  | By night and in the evening; the bucket is a picture of its own.                                                        | drafted |
| Switchyard          | `coil_switch/`                                   | One yard, whole and soft.                                                                                               | drafted |
| The Ring's stair    | `ring_climb/`                                    | Dark, then a flight at a time as its lights come on; the yard's far gate.                                               | drafted |
| The Ring's decks    | `ring_deck/`                                     | The lower deck; the top, still and live; lever, coil and cap stand close.                                               | drafted |
| The south side      | `ring_south/`                                    | The stair's treads must carry unit 2506 at row 748, 2664 at row 812 and 65.6 % at row 684 (Pyranda, Cindrake, Voltkit). | drafted |

**Flames, rain and lightning move** (owner, 1 Jan: "Duyệt sóng thật"): none is
painted into a backdrop. Each of the storm's forks is a see-through picture of
its own, to flare by turns (`coil_sky/bolts.py`, `bolts_near.py`): over the far
storm `coilworks-fork-west` and `-east`, over the town's storm
`coilworks-sky-fork-west` and `-east`; their boxes in the frame are `CUT` in
`coil_sky/pictures.py`. Each grows out of a cloud and ends on the hills' ridge
or the far roofs. The coils' small still sparks stay in the pictures. Rain is
two falling layers of the comic's own.

What is only light (lightning, live wires, the tram roof's power) stays the
game's own, and so does the storm twins' shape in the clouds.

**The tram is part of the street, not of the cast.** Its picture stands in the
middle layer (`TRAM` in `chapter-7-tram.ts`), and the platform, with its lamps
and its shelter, is drawn in front of it (`front` in `backdrops/coilworks.ts`).
Its size comes from the wire: the wheels on the track's row, the pole's end on
the wire's (`coil_stop/tram.py`, `RAIL` and `WIRE`). Move either and it follows.
