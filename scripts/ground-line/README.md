# Ground line

Where a champion's tail and soles are against the floor it stands on, measured
on the game's own rig from the painted outlines. Rig units: a champion is
about 80 tall.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
run="npx playwright test --config scripts/ground-line/playwright.config.ts --trace off"
OUT=ground-line $run -g heights          # the 18's own looks (SKINS=1: every skin, 25 min)
OUT=ground-line $run pets                # every pet look, which the story's friends wear
$run undersides                          # writes animation/tail-undersides.data.ts and tail-undersides.inputs.json
OUT=ground-line LOOKS=cindrake,voltkit~voltkit-stormcrown WAYS=left,up AT=1.2,2.5 $run -g stills
OUT=ground-line COURT=cloud-deck HEROES=pyranda,cindrake GRAPHICS=high $run court.spec  # close up in a real fight: stands, walks, attacks
```

`heights.json` holds, for each look and way, every frame at 60 fps: how low
`tail`, `near` and `far` reach under where it stands (+ is down), and the
order they are drawn in.

`pets.json` holds the lowest and highest reach of a pet's tail and feet in its
art's units (a picture is 100 tall), against the ground.
