// Snoozaku's dream: what its clouds and lamps are made of.
import { DREAM as COLORS } from "../../../apps/client/src/boss-skills/snoozaku/palette";
import { color, outline } from "./color";

export const LINE = outline(COLORS.line, 0.92);

export const DREAM = /* glsl */ `
const float TURN=6.28318;
const vec3 LOW=${color(COLORS.cloud[0])},MID=${color(COLORS.cloud[1])},HIGH=${color(COLORS.cloud[2])},WHITE=${color(COLORS.cloud[3])},SUN=${color(COLORS.sun)},
 DEEP=${color(COLORS.night[0])},NIGHT=${color(COLORS.night[1])},DUSK=${color(COLORS.night[2])},CREAM=${color(COLORS.cream)},
 GOLD0=${color(COLORS.gold[0])},GOLD1=${color(COLORS.gold[1])},GOLD2=${color(COLORS.gold[2])},GOLD3=${color(COLORS.gold[3])},
 ASH0=${color(COLORS.ash[0])},ASH1=${color(COLORS.ash[1])},ROSE=${color(COLORS.rose)};
/** Cotton: white where the light is, a warm edge to it, violet underneath. */
vec3 cotton(vec3 n,vec3 p){
 float l=clamp(dot(n,LIGHT)*.52+.5+(noise(p*.09)-.5)*.16,0.,.999),s=steps(l,4.)*3.;
 vec3 c=s<1.?mix(LOW,MID,s):s<2.?mix(MID,HIGH,s-1.):mix(HIGH,WHITE,s-2.);
 return mix(c,SUN,smoothstep(.5,.62,l)*smoothstep(.8,.66,l)*.55);}
/** A curl on the face of a round cloud about C, as it is seen: 1 on its line. */
float curl(vec3 p,vec3 C,float r){vec2 q=vec2(p.x-C.x,(p.y-C.y)-(p.z-C.z)*.86)/r;
 float far=length(q),a=atan(q.y,q.x)/TURN,k=far*2.1-a;
 return smoothstep(.12,.06,abs(fract(k)-.5))*smoothstep(.78,.7,far)*smoothstep(.1,.16,far);}
float ball(vec3 p,vec3 c,vec3 r){vec3 q=(p-c)/r;return (length(q)-1.)*min(r.x,min(r.y,r.z));}
float rod(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 g=p-a,e=b-a;float k=clamp(dot(g,e)/dot(e,e),0.,1.);return length(g-e*k)-mix(ra,rb,k);}
/** A puffed five-pointed star in the plane of q.xy, R from its middle to a tip. */
float puffStar(vec3 q,float R,float thick){
 float a=atan(q.x,-q.y),k=TURN/5.;a=mod(a+k*.5,k)-k*.5;float r=length(q.xy);
 vec2 s=vec2(cos(a),abs(sin(a)))*r,tip=vec2(R,0.),dent=vec2(cos(k*.5),sin(k*.5))*R*.54,e=dent-tip,g=s-tip;
 float side=(g.x*e.y-g.y*e.x)/length(e),flat_=length(g-e*clamp(dot(g,e)/dot(e,e),0.,1.))*(side>0.?1.:-1.);
 float deep=clamp(-flat_/(R*.42),0.,1.);
 return max(flat_-2.,(abs(q.z)-thick*(.25+.75*sqrt(deep)))*.75);}
/** A lamp's glass: gold and lit from within, or gone out. */
vec3 lamp(vec3 n,vec3 v,vec3 p,float lit){
 float l=steps(clamp(dot(n,LIGHT)*.5+.52,0.,.999),4.)*3.;
 vec3 on=l<1.?mix(GOLD0,GOLD1,l):l<2.?mix(GOLD1,GOLD2,l-1.):mix(GOLD2,GOLD3,l-2.);
 vec3 off=mix(ASH0,ASH1,l/3.);
 float spec=smoothstep(.35,.5,pow(max(dot(reflect(v,n),LIGHT),0.),24.));
 return mix(mix(off,on,lit),mix(HIGH,WHITE,lit),spec*mix(.35,.95,lit));}
`;
