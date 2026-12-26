import { pieces } from "./pieces";
import { best } from "./still";
console.log(JSON.stringify(pieces().map((p) => ({ ...p, best: best(p), title: (p.from === "skin" ? `${p.id.replace("voltkit-", "")} ${p.slot === "entrance" ? "landing" : "victory"}` : p.name) }))));
