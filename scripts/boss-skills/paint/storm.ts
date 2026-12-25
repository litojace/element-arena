// What the Storm Twins' sculptures are made of: current with body to it, and
// the metals and rubber it runs through.
import { STORM as COLORS } from "../../../apps/client/src/boss-skills/storm-twins/palette";
import { color, outline } from "./color";
import { FACING, ramp, ROD, SHADES } from "./forms";

export const LINE = outline(COLORS.line, 0.92);

export const STORM = /* glsl */ `
const float TURN=6.28318;
${ramp("GOLD", COLORS.gold)}
${ramp("BLUE", COLORS.blue)}
${ramp("BRASS", COLORS.brass)}
${ramp("COPPER", COLORS.copper)}
${ramp("IRON", COLORS.iron)}
${ramp("RUBBER", COLORS.rubber)}
const vec3 CREAM=${color(COLORS.cream)},SPARK=${color(COLORS.spark)},NIGHT=${color(COLORS.line)};
${FACING}${ROD}${SHADES}
/** A twin's own color, lit: gold (0) or blue (1). */
vec3 own(float l,float blue){return blue>.5?shaded(l,BLUE0,BLUE1,BLUE2,BLUE3):shaded(l,GOLD0,GOLD1,GOLD2,GOLD3);}
/** Current with body to it: its color round the edge, white at its heart. */
vec3 current(vec3 n,vec3 v,float blue){
 float heart=smoothstep(.8,.95,dot(n,-v));
 return mix(own(lightOn(n),blue),SPARK,heart*.85);}
/** A sign cut in cream, s px each way from q: + or − (1 on it, with a dark edge: 2). */
float signOn(vec2 q,float s,float thick,float plus){
 vec2 a=abs(q);float d=max(a.x-s,a.y-thick);if(plus>.5)d=min(d,max(a.y-s,a.x-thick));
 return d<0.?1.:d<1.9?2.:0.;}
`;
