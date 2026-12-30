/**
 * What is to be seen in each shot, in a few words, for the sound script
 * (sound-script.mts). One for every cut, at the cut's own second of the film.
 */
import type { Shot } from "../../sound/script-table";
import { NINE } from "./nine";

export const SHOTS: readonly Shot[] = [
  { at: 0, shows: "Voltkit, an ear on the lid; the box jumps and throws him" },
  { at: 3.8, shows: "The name is stamped on dark wood" },
  { at: 4.9, shows: "Black: “Earlier that night”" },
  { at: 6.9, shows: "Night, rain, one lamp: Voltkit paces the table" },
  { at: 11.2, shows: "Pyranda, one paw up" },
  { at: 15, shows: "Voltkit turns to look at him" },
  { at: 18.1, shows: "The two of them; Pyranda goes down behind the bag" },
  { at: 19.1, shows: "A paw offers one chestnut from behind it" },
  { at: 21.8, shows: "The door, and a knock on it" },
  { at: 23.1, shows: "Nobody breathes; the lamp dips" },
  { at: 25.3, shows: "The loose latch slips up" },
  { at: 27.4, shows: "The door swings open: a box, nobody" },
  { at: 31.9, shows: "Voltkit springs up behind the box" },
  { at: 34.4, shows: "Pyranda reads the label" },
  { at: 37.1, shows: "The tag, close" },
  { at: 38, shows: "Voltkit reads it, very sure" },
  { at: 41.6, shows: "Pyranda points at the number" },
  { at: 44.8, shows: "Voltkit and the box: he has no answer" },
  { at: 46.2, shows: "Mossloth has arrived, last as always" },
  {
    at: 48.3,
    shows: "All three: Voltkit tips the box up, Pyranda lends a paw",
  },
  { at: 51.6, shows: "The window, rain on it; down to the three at the table" },
  { at: 59.1, shows: "Mossloth and Voltkit, close", quiet: "Nobody moves" },
  { at: 61.7, shows: "All three; the box jumps; the dark, and eyes in it" },
  { at: 66.5, shows: "Voltkit under the ceiling" },
  { at: 68.9, shows: "Mossloth raps on the box, and is answered" },
  { at: 75.7, shows: "By the light of a tail: a chestnut slides to the box" },
  {
    at: 80.8,
    shows:
      "All three: Voltkit, an ear on the lid; Pyranda comes out of his tail to say it; only Voltkit's eyes move",
  },
  { at: 90.4, shows: "First light: a drop falls into a puddle" },
  { at: 93, shows: "In its ring, morning: they leave the treehouse" },
  { at: 95.8, shows: "Mossloth takes one step" },
  { at: 98.4, shows: "Voltkit glides past, the box on his head" },
  { at: 101, shows: "Backwards, a root, a fall; the box flies off" },
  {
    at: 109.4,
    shows:
      "Mossloth catches it in slow time without a look; the two come back, Pyranda asks after the box, it knocks, and Voltkit is proud",
  },
  { at: 125.2, shows: "Evening: one slow foot on a bridge, then all three" },
  { at: 128.8, shows: "Night: they sleep; in to the box, to black" },
  { at: 132.8, shows: "Morning: the same box, and another number" },
  { at: 133.6, shows: "Pyranda has seen it; Voltkit wakes" },
  { at: 140.4, shows: "The number, close" },
  { at: 141.5, shows: "Voltkit's paws are clean; Pyranda's too" },
  { at: 144.9, shows: "Mossloth's too, in his own time" },
  {
    at: 146.8,
    shows: "All three; slowly nearer",
    quiet: `Nobody says a word for ${(NINE.whispers - NINE.silence).toFixed(1)} s`,
  },
  {
    at: 150.4,
    shows: "The three from further and further away; ink, and an eye",
  },
  { at: 159.6, shows: "What it looks at: the box and its number" },
  { at: 160.8, shows: "The same wide picture; the eye looks on; it stops" },
];
