/**
 * Who lives where in the seven rooms still to come, and what each does there
 * by its nature: the plan the owner looks at before a room is built
 * (docs/den-keepers.md, "The room map"). In the game each screen picks the
 * exact spot, clear of its own controls and fighters; these are the spots a
 * lone player on a phone would see. `room-maps.mts` draws them, and stops at
 * a place that can't hold its Keeper.
 */
import type { DenId } from "../../packages/shared/src/lobby-dens";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";

/** A surface of the room, and where on it: along it, and how high in air or on a wall. */
export type Spot = readonly [surface: string, x: number, y?: number];

export interface Living {
  home: Spot;
  /** Where else it goes, now and then. */
  visits?: readonly Spot[];
  does: string;
}

export type RoomPlan = Record<BodyId, Living>;

export const ROOM_PLANS: Partial<Record<DenId, RoomPlan>> = {
  beach: {
    somnara: {
      home: ["lane", 400],
      does: "Sleeps on its cloud on the sand under the window, in the sun.",
    },
    prismatail: {
      home: ["lane", 540],
      does: "Glides along the sand; its shell glistens where the sun comes in. Stops by the big shells to look.",
    },
    tidewyrm: {
      home: ["lane", 1070],
      does: "In its tub on the sand; bounces over in its bubble to look out at the sea, and home.",
    },
    grumblecrag: {
      home: ["lane", 1230],
      does: "Stands with its hooves in the sand, stamps, and stares down the surfboards.",
    },
    gloomshade: {
      home: ["counter-top", 536],
      visits: [["wall-mid", 880, 320]],
      does: "Lies whole among the shells on the window shelf, in the sun. Melts, runs down the cane and back.",
    },
    emberwing: {
      home: ["air-mid", 880, 330],
      does: "Hangs in the sea wind by the window, its flame leaning.",
    },
    fizz: {
      home: ["air-right", 1345, 280],
      does: "Zips between the surfboards and the chimes.",
    },
    crackle: {
      home: ["air-right", 1440, 380],
      does: "Keeps out of the wind, sighs, looks at the sea from afar.",
    },
  },
  cabin: {
    grumblecrag: {
      home: ["hearth-top", 215],
      does: "Stands on the warm hearth stone beside the fire, never before it. Snorts when a log sparks.",
    },
    somnara: {
      home: ["lane", 630],
      does: "Sleeps on its cloud just off the hearth, where it is warm.",
    },
    prismatail: {
      home: ["lane", 1110],
      does: "Glides along the planks under the window; the snow's light in its shell.",
    },
    tidewyrm: {
      home: ["lane", 1240],
      does: "In its tub by the window: a hot bath while it snows. Gives the snow a royal order.",
    },
    gloomshade: {
      home: ["lane", 1380],
      visits: [
        ["glass", 1184, 228],
        ["behind-curtain-r", 1309, 330],
      ],
      does: "Sits by the side table and watches the cat asleep in the armchair, never on it. Pours up over the cold pane; looks out past the curtain.",
    },
    emberwing: {
      home: ["air-mid", 690, 330],
      does: "Hovers near the fire, its cousin; puffs up when the fire flares.",
    },
    fizz: {
      home: ["air-mid", 850, 300],
      does: "Twirls under the string of mittens.",
    },
    crackle: {
      home: ["air-mid", 960, 390],
      does: "Hangs low, away from the heat, and grumbles.",
    },
  },
  dojo: {
    somnara: {
      home: ["lane", 400],
      visits: [["alcove-floor", 646]],
      does: "Sleeps on its cloud on the tatami under a red lantern. Now and then the cloud takes it up into the alcove, if Cragmuff isn't there.",
    },
    grumblecrag: {
      home: ["lane", 530],
      visits: [["alcove-floor", 636]],
      does: "Lowers its horns and stamps like a wrestler. Now and then steps up into the alcove, the place of honour.",
    },
    tidewyrm: {
      home: ["lane", 1100],
      does: "In its tub on the tatami, sitting very straight: the master.",
    },
    prismatail: {
      home: ["lane", 1230],
      does: "Glides past the open door to the garden and stops there to look out.",
    },
    gloomshade: {
      home: ["lane", 1370],
      visits: [
        ["paper", 210, 240],
        ["suit", 62],
      ],
      does: "Sits in the paper lamp's light. Soaks into the paper door as an ink stain, a brush stroke with eyes; with friends in view, curls up on the folded suit.",
    },
    emberwing: {
      home: ["air-alcove", 640, 330],
      does: "Hovers before the alcove's bare plaster, a flame well clear of the paper doors and the scroll. Flies out past the red lanterns and back.",
    },
    fizz: {
      home: ["air-alcove", 528, 300],
      does: "Bounces beside the red lantern.",
    },
    crackle: {
      home: ["air-left", 230, 330],
      does: "Practises its calm by the chest. It doesn't last.",
    },
  },
  locker: {
    somnara: {
      home: ["lane", 400],
      does: "Sleeps on its cloud in front of the lockers: half-time.",
    },
    grumblecrag: {
      home: ["lane", 540],
      does: "Stamps, then butts the air at the locker doors. On the floor: the lockers' top is far too high for hooves.",
    },
    prismatail: {
      home: ["lane", 1040],
      does: "Glides along the row of doors and admires itself in the metal.",
    },
    tidewyrm: {
      home: ["lane", 1250],
      does: "In its tub near the water cooler, its favourite thing here. Splashes at the puddle in its bubble.",
    },
    gloomshade: {
      home: ["doors", 780, 300],
      visits: [["wall-right", 1390, 340]],
      does: "Runs over the flat locker doors as a stain, round the handles, and over the brick by the cooler.",
    },
    emberwing: {
      home: ["air-doors", 590, 330],
      does: "Hovers between the two hanging lamps' light, one lamp among others.",
    },
    fizz: {
      home: ["air-right", 1348, 360],
      does: "Zips by the cooler, warming up for a match.",
    },
    crackle: {
      home: ["air-right", 1432, 430],
      does: "Hangs by the cooler and stretches, slowly.",
    },
  },
  roof: {
    somnara: {
      home: ["cap", 320],
      does: "Its cloud lifts it onto the low wall's wide stone cap, and it sleeps there, the city's lights behind the rail.",
    },
    prismatail: {
      home: ["lane", 432],
      does: "Glides along the decking; the city's lights run over its shell.",
    },
    grumblecrag: {
      home: ["lane", 560],
      does: "Stands guard on the deck, below the wall: too heavy to climb it. Snorts at the city.",
    },
    tidewyrm: {
      home: ["lane", 1040],
      does: "In its tub under the stars: a rooftop pool.",
    },
    gloomshade: {
      home: ["cap", 1180],
      does: "Sits whole on the stone cap and watches the city, tail hanging. Flows along the cap, round the pizza box, and down to the deck.",
    },
    emberwing: {
      home: ["air-right", 960, 290],
      does: "Floats under the string of bulbs, over the city's lights.",
    },
    fizz: {
      home: ["air-left", 470, 270],
      does: "Zips against the night sky.",
    },
    crackle: {
      home: ["air-left", 585, 330],
      does: "Looks out over the city and sighs.",
    },
  },
  space: {
    somnara: {
      home: ["lane", 330],
      does: "Sleeps on its cloud under the porthole, the Earth above it.",
    },
    grumblecrag: {
      home: ["lane", 530],
      does: "Stands firm on the deck plates and doesn't trust them. Stamps to check.",
    },
    prismatail: {
      home: ["lane", 1110],
      does: "Glides along the deck, the planet's light in its shell.",
    },
    tidewyrm: {
      home: ["lane", 1240],
      does: "In its tub under the ringed planet; crosses the deck in its bubble, a small astronaut.",
    },
    gloomshade: {
      home: ["console-top", 445],
      visits: [["glass-2", 1180, 262]],
      does: "Sits whole on the console among the lights. Slides over the round glass as a stain, before the planet.",
    },
    emberwing: {
      home: ["air-mid", 720, 360],
      does: "Drifts under the winged star.",
    },
    fizz: {
      home: ["air-mid", 880, 340],
      does: "Bounces in the middle of the room, near the loose cable.",
    },
    crackle: {
      home: ["air-right", 1015, 330],
      does: "Hangs by the second porthole and stares out.",
    },
  },
  tree: {
    somnara: {
      home: ["lane", 400],
      visits: [["cushion-top", -57]],
      does: "Sleeps on its cloud under the round window. With three or four friends on a long phone, on the floor cushion: the best bed of all.",
    },
    grumblecrag: {
      home: ["lane", 540],
      does: "Stands on the planks and looks at the crate of apples from afar.",
    },
    tidewyrm: {
      home: ["lane", 1030],
      does: "In its tub near the shelf of fireflies.",
    },
    prismatail: {
      home: ["lane", 1144],
      does: "Glides up to the roots and back; the fireflies' light in its shell.",
    },
    gloomshade: {
      home: ["glass", 430, 300],
      visits: [["bark", 1426, 398]],
      does: "Spreads over the round pane, eyes on the leaves outside. Runs up the bark as a stain and stops below the owl, who was here first.",
    },
    emberwing: {
      home: ["air-mid", 970, 350],
      does: "Hovers by the jars of fireflies and glows with them.",
    },
    fizz: {
      home: ["air-left", 612, 280],
      does: "Bounces under the string of bulbs.",
    },
    crackle: {
      home: ["air-left", 696, 380],
      does: "Hangs lower, out of the bulbs' light.",
    },
  },
};
