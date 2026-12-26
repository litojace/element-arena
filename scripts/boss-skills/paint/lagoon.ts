// Tidelotl's other water: a geyser, the whirlpool's arms, and the foam that
// lies on the lagoon.
import type { Sculpture } from "./sculptor";
import { INK, WATER } from "./water";

/**
 * A fountain: jets of water that shoot up out of one mouth, arc over and
 * come down round it. The foot is as wide as what hits (85).
 */
export const geyser: Sculpture = {
  name: "geyser",
  width: 270,
  height: 350,
  ax: 140,
  ay: 258,
  ink: INK,
  inkWidth: 1.1,
  frames: [0.1, 0.19, 0.32, 0.48, 0.66, 0.84].map((t) => ({ t, seed: 2 })),
  form: `${WATER}
/** Where jet i's water is, \`s\` of the way along its arc. */
vec3 arc(float i,float s){float w=h31(vec3(i,7.,2.)),b=(i+.55*w)*2.39996+.4;
 float far=i<.5?8.:34.+46.*fract(i*.618+.2),high=i<.5?250.:mix(250.,120.,(far-34.)/46.)*(.8+.3*w);
 return vec3(vec2(cos(b),sin(b))*far*s,high*4.*(s*.62)*(1.-s*.62)+4.);}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x)+3.14159,late=smoothstep(.42,1.,uT);
 vec3 c=vec3(cos(a),sin(a),0.);
 // The mouth: a mound of water they all come out of.
 float d=length(vec3(p.xy,p.z*.55))-(27.+3.*sin(a*6.+uT*9.))*(1.-.75*late);gId=1.;
 // Each jet: from where its tail has got to, to its tip.
 float tip=min(1.45,uT*3.1),tail=max(0.,(uT-.4)*2.3);
 for(int i=0;i<10;i++){float fi=float(i),w=h31(vec3(fi,1.,5.));
  float s1=tip*(.86+.14*w),s0=min(s1-.02,tail*(.8+.5*w));if(s0>1.5)continue;
  float away=1e3;vec3 A=arc(fi,s0);
  for(int k=1;k<=6;k++){float u=float(k)/6.;vec3 B=arc(fi,mix(s0,s1,u)),e=B-A,g=p-A;
   float m=clamp(dot(g,e)/max(dot(e,e),.01),0.,1.),f=mix(s0,s1,u-(1.-m)/6.);
   // Thick at the mouth, thin along the arc, a heavy drop at the tip.
   float run=u-(1.-m)/6.,wide=mix(11.,4.4,smoothstep(0.,.75,f))*(.8+.4*w)*(1.-.45*late)*(1.-.8*smoothstep(.45,1.,run))+1.2*sin(f*26.-uT*30.+fi)*(1.-run);
   away=min(away,length(g-e*m)-wide);A=B;}
  d=smin(d,away*.8,mix(7.,.6,smoothstep(8.,60.,p.z)));}
 // Spray off the tips.
 for(int i=0;i<16;i++){float fi=float(i),w=h31(vec3(fi,3.,9.));
  vec3 q=p-arc(mod(fi,10.),max(0.,tip*(.8+.3*w)-.12*w))-vec3(vec2(cos(fi*2.4),sin(fi*2.4))*(5.+22.*w)*(.3+uT),14.*w);
  if(q.z+p.z<-8.)continue;
  d=min(d,length(q)-(1.6+3.2*w*w)*(1.-.3*uT));}
 // Foam thrown off the foot, out to the edge of what hits.
 float puff=noise(vec3(c.xy*4.5,uT*4.)),torn=noise(vec3(c.xy*9.,2.));
 float s=length(vec2(r-mix(38.,72.,smoothstep(0.,.35,uT)),(p.z-1.)*1.3))-(3.+12.*puff*torn*1.5)*(1.-.7*late);
 s-=6.*bubbles(p)-2.5;
 if(s*.7<d){d=s*.7;gId=2.;}
 return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(foam(n,p),1.);
 float k=clamp(p.z/230.,0.,1.),streak=noise(vec3(p.xy*.22,p.z*.02-uT*6.))-.5;
 vec3 c=water(n,v,.25+k*.8,streak*1.5);
 return vec4(mix(c,FOAM,max(smoothstep(.12,.2,streak)*.6,smoothstep(.62,1.,k)*.5*bubbles(p*1.6))),1.);}`,
};

/**
 * The whirlpool from above, to be turned on the floor: four arms of foam that
 * wind into a dark, deep middle. No light from one side, since it turns.
 */
export const whirl: Sculpture = {
  name: "whirl",
  width: 300,
  height: 300,
  ax: 150,
  ay: 150,
  ink: INK,
  inkWidth: 0,
  frames: [{ t: 0, seed: 1 }],
  form: `${WATER}
const float R=146.;
float map(vec3 p){gId=1.;return max(p.z-.5,max(length(p.xy)-R,-p.z));}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float r=length(p.xy)/R,a=atan(p.y,p.x);
 // Four arms, wound tighter toward the eye.
 float wind=a*4.+15.*pow(r,.5)+.35*sin(a*2.+r*7.),arm=fract(wind/TURN);
 // It falls away in steps, each darker, to a black eye.
 float deep=1.-smoothstep(.05,.95,r+.05*sin(wind));
 float step1=steps(clamp(deep,0.,.999),6.);
 vec3 c=mix(SEA,ABYSS*.75,smoothstep(0.,.45,step1));
 c=mix(c,vec3(.01,.10,.19),smoothstep(.35,.85,step1));
 // Between the arms the water shines on one side and is hollow on the other.
 c=mix(c,SHALLOW,.34*smoothstep(.55,.72,arm)*(1.-deep));
 c*=1.-.28*smoothstep(.45,.2,arm)*smoothstep(0.,.1,arm);
 // An arm: thick foam with a clean leading edge, torn into lace behind it.
 float lead=arm,wide=mix(.13,.34,smoothstep(.1,.8,r));
 float lace=bubbles(vec3(p.xy*1.25,2.)),fine=bubbles(vec3(p.xy*2.6,5.));
 float body=smoothstep(.0,.035,lead)*(1.-smoothstep(wide*.45,wide,lead+.10*(lace-.5)));
 float torn=smoothstep(wide*.3,wide,lead)*(1.-smoothstep(wide,wide*2.3,lead))*(1.-smoothstep(.16,.36,min(lace,fine+.12)));
 float f=max(body*mix(.8,1.,lace),torn*.8)*smoothstep(.05,.2,r);
 c=mix(c,mix(SHALLOW,FOAM,.45+.55*max(body,lace)),f);
 float edge=1.-smoothstep(.66,1.,r+.05*sin(a*4.+2.)+.10*(1.-f)*smoothstep(.5,.9,r));
 return vec4(c,edge*max(mix(.45,.97,smoothstep(0.,.35,deep)),f));}`,
};

/** Foam lying flat on the water; it is turned every way, so no light on a side. */
const FLAT = `${WATER}
float map(vec3 p){gId=1.;return p.z-.5;}`;

/**
 * A length of foam drawn out by moving water: froth thick in its middle that
 * comes apart into single bubbles at both ends, bowed toward the top of its box.
 */
export const wisp: Sculpture = {
  name: "wisp",
  width: 132,
  height: 40,
  ax: 66,
  ay: 20,
  ink: INK,
  inkWidth: 0,
  frames: [3, 8, 12].map((seed) => ({ t: 0, seed })),
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Every bubble of it: heaped in the middle, few and small at its ends.
 float d=1e3,own=1e3;vec2 near=vec2(0.);float size=1.;
 for(int i=0;i<64;i++){float fi=float(i),u=(h11(fi+1.)+h11(fi+90.))-1.;
  float thin=1.-u*u,r=mix(1.1,5.8,pow(h11(fi+30.),2.2))*(.35+.65*thin);
  vec2 c=vec2(u*57.,-9.*thin+4.5+(h11(fi+60.)-.5)*(3.+8.*thin));
  float e=length(p.xy-c)-r;d=smin(d,e,2.4);
  if(e<own){own=e;near=(p.xy-c)/r;size=r;}}
 float a=1.-smoothstep(-.5,.7,d);
 // The big ones are rims with the water in them.
 float hole=size>2.6?1.-smoothstep(.45,.7,length(near)):0.;
 return vec4(mix(SHALLOW,FOAM,smoothstep(.6,-1.2,d)*.75+.25),a*mix(1.,.42,hole));}`,
};

/**
 * One length of the edge of water running in over a floor: a thick lacy lip
 * in front (down), a thin sheet of water behind it with torn foam on it. Its
 * two ends meet, so lengths of it stand in a row.
 */
export const SHORE_LONG = 320;
export const shore: Sculpture = {
  name: "shore",
  width: SHORE_LONG,
  height: 68,
  ax: SHORE_LONG / 2,
  ay: 50,
  ink: INK,
  inkWidth: 0,
  frames: [0.1, 0.5, 0.9].map((t) => ({ t, seed: 6 })),
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Round a drum, so its right end carries on into its left.
 float turn=p.x/320.*TURN;vec3 c=vec3(cos(turn),sin(turn),0.);
 float bow=5.*sin(turn*2.+1.)+3.*sin(turn*3.+uT*2.)+6.*(noise(vec3(c.xy*3.6,uT*1.5))-.5);
 float y=bow-p.y; // how far behind the lip
 vec3 q=vec3(c.xy*51.,0.)+vec3(0.,0.,p.y);
 float cell=bubbles(q*1.15),fine=bubbles(q*2.3+9.);
 float lip=smoothstep(-1.5,1.,y)*(1.-smoothstep(5.,13.+7.*noise(vec3(c.xy*5.,3.)),y));
 // Behind it, foam torn into a net that opens as it ages.
 float net=1.-smoothstep(.10,.26+.1*(1.-uT),min(cell,fine+.15)),back=smoothstep(0.,6.,y)*(1.-smoothstep(14.,42.,y));
 float foamy=max(lip*mix(.7,1.,smoothstep(.15,.5,cell)),net*back*.85);
 float sheet=smoothstep(-1.,2.,y)*(1.-smoothstep(8.,44.,y));
 // The floor darkens where the lip's own shadow falls ahead of it.
 float shade=smoothstep(-7.,-1.,y)*(1.-step(0.,y));
 vec3 col=mix(mix(SEA,SHALLOW,.45),FOAM,foamy);
 if(y<0.&&lip<.02)return vec4(ABYSS*.5,shade*.4);
 return vec4(col,max(foamy*.98,sheet*.55));}`,
};
