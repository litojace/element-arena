#!/bin/bash
# Lay the prototype over a chapter's worktree.
S=$(dirname "$(readlink -f "$0")"); W=$S/wt$1; C=$W/apps/client/src/story/comic
mkdir -p $C/balloons; cp $S/balloons/*.ts $C/balloons/; cp $S/balloons/balloons.css $W/apps/client/src/themes/poster/zz-balloons.css
grep -q drawBalloons $C/comic-bubbles.ts || python3 - "$C/comic-bubbles.ts" "$W/apps/client/src/themes/poster/theme.css" <<'P'
import sys
f=sys.argv[1]; t=open(f).read()
t='import { drawBalloons } from "./balloons/draw-balloons";\nimport { VOICES } from "./balloons/voices";\n'+t
a='export function fitBubbles(root: ParentNode) {\n'
assert a in t
t=t.replace(a,a+'''  const look = (window as { __balloon?: "a" | "b" }).__balloon;
  if (look && root instanceof HTMLElement) {
    root.querySelectorAll<HTMLElement>(".sc-bubble").forEach((b) => {
      const voice = VOICES[b.dataset.line ?? ""];
      if (voice) b.dataset.voice = voice;
    });
    fitLettering(root);
    drawBalloons(root, look);
    return;
  }
''')
open(f,'w').write(t)
f=sys.argv[2]; t=open(f).read()
assert '@import "./story.css";' in t
t=t.replace('@import "./story.css";','@import "./story.css";\n@import "./zz-balloons.css";')
open(f,'w').write(t)
P
cp $S/balloon-shots.spec.ts $W/tests/visual/zz-balloons.spec.ts
