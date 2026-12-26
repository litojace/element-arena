// The wax that burns on Lumiwick's floor: a pool, a lane and the lane's round
// ends. White-hot at its heart, in ragged tongues that go orange, red, then
// black at a scorched rim with embers in it; then (its second frame) cold and dark all over.
import { LANTERN, LINE } from "./lantern";
import type { Sculpture } from "./sculptor";

const BURNING = /* glsl */ `${LANTERN}
/**
 * Its color, deep px in from its edge: heat in its middle (0 to 1), less and
 * less to its red rim. It runs in ragged tongues, drawn from the noise at that
 * place; the scorched crust is crust px wide, embers still in it.
 */
vec3 burning(vec3 n,vec3 v,vec3 at,float deep,float crust,float heat){
 vec3 bent=at+vec3(noise(at*1.3+5.),noise(at*1.3+11.),0.)*1.5;
 float flow=fbm(bent*1.5)*1.07-.5,fine=noise(at*4.6+9.)-.5,
  edge=crust*(1.+1.5*flow+.9*fine),
  charred=smoothstep(edge+1.4,edge-1.4,deep),
  h=clamp(heat+1.5*flow-.5*smoothstep(edge+crust*1.6,edge,deep),0.,.999),
  s=steps(h,5.)*4.;
 vec3 run=s<1.?mix(FLAME0*.62,FLAME0,s):s<2.?mix(FLAME0,MELT1,s-1.):s<3.?mix(MELT1,MELT2,s-2.):mix(MELT2,MELT3,s-3.);
 float l=lightOn(normalize(vec3(n.xy*1.7,n.z)));
 vec3 crusty=mix(SOOT,mix(SOOT,FLAME0,.3),smoothstep(.74,1.,l));
 crusty=mix(crusty,FLAME1,smoothstep(.2,.27,fine)*smoothstep(1.5,3.5,deep));
 vec3 lit=mix(run,crusty,charred);
 vec3 cold=mix(mix(SOOT,WAX0,.24+.3*flow+.16*(l-.8)),SOOT*1.2,charred*.8);
 return mix(lit,cold,uT);}`;

/** A pool, `POOL` px across half: burning (0) and out (1). */
export const pool: Sculpture = {
  name: "pool",
  width: 208,
  height: 208,
  ax: 104,
  ay: 104,
  ink: LINE,
  inkWidth: 1,
  frames: [0, 1].map((t) => ({ t, seed: 7 })),
  form: `${BURNING}
float rimOf(float a){return 95.6+1.1*sin(a*5.+.6)+.7*sin(a*9.+2.);}
float map(vec3 p){float r=length(p.xy),R=rimOf(atan(p.y,p.x));gId=1.;
 float lip=length(vec2(r-R+7.,p.z*1.2))-7.-2.4*(noise(p*vec3(.13,.13,0.))-.5);
 float skin=p.z-2.4-5.*(noise(p*vec3(.045,.045,0.))-.5);
 return max(max(smin(lip,max(skin,r-R+3.),5.),r-R)*.65,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float r=length(p.xy);
 return vec4(burning(n,v,vec3(p.xy*.05,1.),rimOf(atan(p.y,p.x))-r,13.,1.02-r*.0082),1.);}`,
};

/** Half across the lane, as painted (px): the pool's crust, on wax this wide. */
const LANE = /* glsl */ `
float laneOf(float x){return 37.+.7*sin(x*2.+1.)+.5*sin(x*5.);}
float laneSkin(float deep,float z,float bump){
 float lip=length(vec2(deep-5.,z*1.2))-5.-1.8*bump;
 return max(max(smin(lip,max(z-2.2-3.*bump,3.-deep),4.),-deep)*.65,-z);}`;
/** A lane of the same wax: exactly 76 px wide, and it goes on for ever. */
export const pour: Sculpture = {
  name: "pour",
  width: 120,
  height: 92,
  ax: 60,
  ay: 46,
  ink: LINE,
  inkWidth: 1,
  endless: true,
  frames: [0, 1].map((t) => ({ t, seed: 9 })),
  // Its noise goes round in x, so one stretch joins the next.
  form: `${BURNING}${LANE}
vec3 round_(vec3 p){float x=p.x/120.*TURN;return vec3(cos(x)*1.15,sin(x)*1.15,p.y*.06+3.);}
float map(vec3 p){gId=1.;
 return laneSkin(laneOf(p.x/120.*TURN)-abs(p.y),p.z,noise(round_(p)*2.)-.5);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 return vec4(burning(n,v,round_(p),laneOf(p.x/120.*TURN)-abs(p.y),7.5,.98-abs(p.y)*.019),1.);}`,
};
/** A lane's round end, as wide and with as much crust. */
export const stub: Sculpture = {
  name: "stub",
  width: 92,
  height: 92,
  ax: 46,
  ay: 46,
  ink: LINE,
  inkWidth: 1,
  frames: [0, 1].map((t) => ({ t, seed: 9 })),
  form: `${BURNING}${LANE}
float map(vec3 p){gId=1.;
 return laneSkin(laneOf(atan(p.y,p.x))-length(p.xy),p.z,noise(p*vec3(.12,.12,0.))-.5);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float r=length(p.xy);
 return vec4(burning(n,v,vec3(p.xy*.06,3.),laneOf(atan(p.y,p.x))-r,7.5,.98-r*.019),1.);}`,
};
