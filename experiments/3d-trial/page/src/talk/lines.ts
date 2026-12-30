import type { MoodName } from "../hero/moods";

export interface Line {
  words: string;
  /** null: he keeps the face the fight gives him. */
  mood: MoodName | null;
}

/** The game's own quips for Voltkit, and four new ones for moods they lack. */
export const LINES = {
  hello: { words: "Battery at 100%. Fully charged. Let's go!", mood: "excited" },
  storm: { words: "Thunderstorm! Four bolts, zero chill.", mood: null },
} satisfies Record<string, Line>;

/** What he says when asked for a chat, in turn. */
export const CHAT: Line[] = [
  { words: "Sugar glider, sugar rush. Same energy.", mood: "excited" },
  { words: "Fastest in the arena. Probably. Don't check.", mood: "cheeky" },
  { words: "I'm a night animal. This is my morning.", mood: "sleepy" },
  { words: "Whoa. Did you see that spark?!", mood: "surprised" },
  { words: "Need a phone charge? Hold my paw.", mood: "sweet" },
  { words: "Hey! Who ate my sugar cube?", mood: "cross" },
  { words: "Leaving already? But we just met.", mood: "sad" },
  { words: "Static hair day. I'm 80% fluff now.", mood: "cheering" },
];
