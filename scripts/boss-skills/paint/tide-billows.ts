// The front of Snoozaku's Dream Tide, a billow a picture: a flat dome of
// cloud with a line round it, lit on the side that faces the sun. Painted
// upright; the fight turns each to its side of the court, so each side has
// its own, with the light where it will be.
import {
  FACES,
  HIGH,
  LENGTHS,
  turnTo,
} from "../../../apps/client/src/boss-skills/snoozaku/billow-form";
import { DREAM as COLORS } from "../../../apps/client/src/boss-skills/snoozaku/palette";
import { color } from "./color";
import { DREAM, LINE } from "./dream";
import type { Sculpture } from "./sculptor";

/** Room round it, its line's width, and how far its foot fades over the sheet (px). */
const ROOM = 4,
  LINE_WIDTH = 3.5,
  FOOT = 2.5,
  /** How deep its shaded rim is (px). */
  RIM = 17;
/** Where the sun is: up and to the left. */
const SUN = { x: -0.55, y: -0.83 };

/** The sun as the upright picture has it, for a billow that will face (x, y). */
function sunFor({ x, y }: { x: number; y: number }) {
  const a = -turnTo(x, y),
    cos = Math.cos(a),
    sin = Math.sin(a);
  return `vec2(${(SUN.x * cos - SUN.y * sin).toFixed(4)},${(SUN.x * sin + SUN.y * cos).toFixed(4)})`;
}
export const tideBillows = LENGTHS.map((length, size): Sculpture => {
  const high = length * HIGH,
    rim = Math.min(RIM, high * 0.5);
  return {
    name: `billow${size}`,
    width: length + ROOM * 2,
    height: Math.ceil(high) + ROOM * 2 + Math.ceil(FOOT),
    ax: length / 2 + ROOM,
    ay: Math.ceil(high) + ROOM,
    ink: LINE,
    inkWidth: 0,
    frames: FACES.map((_, i) => ({ t: i, seed: size })),
    form: `${DREAM}
const vec2 SUNS[4]=vec2[4](${FACES.map(sunFor).join(",")});
const vec2 R=vec2(${(length / 2).toFixed(2)},${high.toFixed(2)});
float map(vec3 p){gId=1.;return p.z;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // How far in from the dome's edge, and the way that edge faces.
 vec2 q=p.xy/R,g=q/R;float e=max(length(q),1e-4),in_=(1.-e)*e/max(length(g),1e-4);
 vec2 face=normalize(g+vec2(0.,-1e-5));
 if(p.y>0.)return vec4(HIGH,step(abs(p.x),R.x-1.)*clamp(1.-p.y/${FOOT.toFixed(1)},0.,1.));
 float l=.5+.5*dot(face,SUNS[int(uT+.5)]);
 vec3 c=l>.5?mix(HIGH,WHITE,smoothstep(0.,1.,l*2.-1.)):mix(MID,HIGH,smoothstep(0.,1.,l*2.));
 // The rim is deepest in the middle and runs out where it goes under the next.
 float deep=${rim.toFixed(2)}*pow(clamp(-q.y/e,0.,1.),.6);
 c=mix(c,HIGH,smoothstep(deep-1.5,deep+1.5,in_));
 c=mix(${color(COLORS.line)},c,smoothstep(${(LINE_WIDTH / 2 - 0.4).toFixed(2)},${(LINE_WIDTH / 2 + 0.4).toFixed(2)},in_));
 return vec4(c,smoothstep(${(-LINE_WIDTH / 2 - 0.4).toFixed(2)},${(-LINE_WIDTH / 2 + 0.4).toFixed(2)},in_));}`,
  };
});
