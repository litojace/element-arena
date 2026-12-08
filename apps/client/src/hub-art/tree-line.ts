/**
 * The pen the Plaza's trees and bushes are drawn with (owner, 6 Dec: "0.6
 * nha, làm cho mấy bụi cây luôn"; shown 1.0, 0.8, 0.6 and 0.5 side by side
 * in #1007). Every tree canopy's and bush's dark rim, a pine's outline and
 * a trunk's outline are drawn at this share of the width they were drawn
 * at before: the same pen as the Lobby dens (lobby-dens/kit.ts INK_LINE).
 * The grey boulders on the grass (GFX.rock) take it too (owner, 6 Dec:
 * "viền đá luôn"). The path cobbles and the pond's bank stones have no dark
 * outline, only a slightly darker shaded side, so nothing changes there.
 * The pond's ducks take it too (owner, 8 Dec: "nét to quá"): every
 * outline of their baked art (hub-art/gfx-animals.ts), and the neck and
 * head outlined as one shape.
 *
 * Only these: the Plaza's other lines (the dock, lamps, benches, houses)
 * keep their widths, as thinning them made no visible difference (owner,
 * 6 Dec: "nếu không có khác biệt thì đừng sửa gì"). Leaf highlights, the
 * scallops inside a canopy and bark marks keep theirs too.
 *
 * The rims are filled discs a little bigger than each leaf ball, not
 * strokes, so a stroke multiplier alone never reached them; `rim()` scales
 * how far they show past the ball.
 */
export const TREE_LINE = 0.6;

/** The drawn width of a tree or bush line named `w` wide. */
export const rim = (w: number) => Math.round(w * TREE_LINE * 100) / 100;
