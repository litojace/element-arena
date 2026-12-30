import { CUT_SHOTS } from "../plan/cut";
import { wordsOn } from "./words";
for (const shot of CUT_SHOTS) for (const w of wordsOn(shot)) if ((w.pieces?.length ?? 0) > 1) console.log(shot.name, w.from.toFixed(2), w.to.toFixed(2), JSON.stringify(w.pieces!.map((p) => [p.text, +p.from.toFixed(2)])));
