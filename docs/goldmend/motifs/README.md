# Goldmend ornament: three directions (proposal, 15 Dec)

The owner, after the cracks came off: "bỏ vết nứt thì áo quần của tướng nhìn
đơn giản quá. thiết kế thêm họa tiết bù lại mất mát đi". Three directions, on
Sunbara, Voltkit, Terradon and Duskveil, front, side and back at Stages I and
III: whole figures at about 3×, the torso at 6×. None is drawn in the game
until the owner picks one (`setGoldmendMotif` in
`apps/client/src/skins/goldmend-motifs.ts`).

Every motif is laid inside the champion's own garment cut for each view,
placed by that outline inset, so it follows the same edge in front, side and
back. Nothing in them is jagged: no line reads as a crack.

| Sheet | Direction | Stage I | Stage III adds |
| --- | --- | --- | --- |
| [filigree.webp](filigree.webp) | Gold only | embossed gilt line and a row of gilt dots inside the edge, volutes by the seal, a gilt quatrefoil mid-chest with an element-light bead, a palmette at the hem | denser dots, a beaded ring round the seal, volutes up the sides, glints |
| [painted.webp](painted.webp) | Blue-and-white porcelain, painted in the element's colour | two fine painted lines and a wave-scroll band at the hem, a lotus mid-chest | lotus washed and lined in gilt, gilt dots over the waves, clouds at the shoulders, a glint |
| [cloisonne.webp](cloisonne.webp) | Gold wire and enamel | a petal collar of gold wire round the neck, cells enamelled in the element's light, a scalloped gilt hem | a second row of petals, gilt beads at their tips, glints |

Redraw: `MOTIF=<direction> SKINS=sunbara-goldmend,... STAGES=1,3 SECONDS=0.05 ZOOM=6 OUT=<dir> npx playwright test --config scripts/mythic-fx-video/playwright.config.ts scripts/mythic-fx-video/mythic-views.spec.ts`.
