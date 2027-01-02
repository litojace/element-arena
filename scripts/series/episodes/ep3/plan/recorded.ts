/** The recorded lines, in the script's order (episode-3/order-final.json). One of
 *  them is said over a cut with more quiet in its middle than it was recorded
 *  with: its take is cut there in two, and nothing of it is left out. */
import order from "../../../../../docs/art/story-voices/film-elevenlabs/episode-3/order-final.json";

export interface Recorded {
  /** Its file's name, without folder and ending. */
  id: string;
  who: string;
  text: string;
  seconds: number;
}
type Part = Pick<Recorded, "id" | "text" | "seconds">;
const IN_PARTS: Readonly<Record<string, readonly Part[]>> = {
  "ep3-02-pyranda": [
    { id: "ep3-02-pyranda-forty", text: "Forty...", seconds: 2.63 },
    { id: "ep3-02-pyranda-floors", text: "...floors...", seconds: 2.05 },
  ],
};
export const RECORDED: readonly Recorded[] = order.flatMap(
  ({ file, who, text, seconds }) => {
    const id = file.replace(/^.*\//, "").replace(/\.mp3$/, ""),
      whole = { id, who, text, seconds };
    return IN_PARTS[id]?.map((part) => ({ ...whole, ...part })) ?? [whole];
  },
);
