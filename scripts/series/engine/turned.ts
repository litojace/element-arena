/**
 * How far a picture is turned, by where its own level edge goes. (Phaser's
 * `matrix.rotation` takes the size of the turn from that edge and its side
 * from the upright one. In a body that leans and is squashed those two differ,
 * and what is laid on a part would jump to its other side near level.)
 */
export const turnOf = ({ a, b }: { a: number; b: number }) => Math.atan2(b, a);
