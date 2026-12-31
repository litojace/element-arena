// What comes off a beaten umbrella: a bent rib with its knob, the cap
// popped off another's end, and a drop of the rain it was full of.
import type { Sculpture } from "./sculptor";
import { LINE, STORM } from "./storm";

/** Each picture of it, by its frame. */
const [RIB, CAP, DROP] = [0, 1, 2];
export const wreck: Sculpture = {
  name: "wreck",
  width: 68,
  height: 60,
  ax: 34,
  ay: 30,
  ink: LINE,
  inkWidth: 1.4,
  frames: [RIB, CAP, DROP].map((t) => ({ t, seed: 1 })),
  form: `${STORM}
/** A straight piece of wire. */
float wire(vec3 p,vec2 a,vec2 b,float r){vec3 q=p-vec3(a,5.),d=vec3(b-a,0.);
 return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float ballAt(vec3 p,vec2 at,float r){return length(p-vec3(at,5.))-r;}
float map(vec3 p){gId=1.;
 if(uT<.5){
  // Bent in two places it never was meant to, its knob still on.
  float d=wire(p,vec2(-20.,7.),vec2(-6.,-9.),2.5);
  d=smin(d,wire(p,vec2(-6.,-9.),vec2(5.,7.),2.5),2.);
  d=smin(d,wire(p,vec2(5.,7.),vec2(18.,-5.),2.5),2.);
  float knob=ballAt(p,vec2(20.,-7.),5.2),eye=length(vec2(length(p.xy-vec2(-21.,9.))-3.6,p.z-5.))-1.9;
  if(min(knob,eye)<d){d=min(knob,eye);gId=2.;}
  return d*.8;}
 if(uT<1.5){
  // A round knob on the sleeve that sat on the wire, a collar between.
  float d=wire(p,vec2(0.,3.),vec2(0.,14.),3.4);
  float knob=ballAt(p,vec2(0.,-6.),8.);if(knob<d){d=knob;gId=2.;}
  d=min(d,smax(length(p.xz-vec2(0.,5.))-5.6,abs(p.y-3.)-1.8,1.2));
  return d*.8;}
 float h=clamp((p.y+13.)/22.,0.,1.);
 return (length(vec3(p.x,p.y-clamp(p.y,-13.,5.),p.z-5.))-mix(.6,7.,h*h*(3.-2.*h)))*.6;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(uT>1.5)return vec4(mix(own(min(.999,lightOn(n)*1.1),1.),SPARK,smoothstep(.86,.97,lightOn(n))*.8),1.);
 return vec4(id>1.5?metal(n,v,GOLD0,GOLD1,GOLD2,GOLD3):metal(n,v,BRASS0,BRASS1,BRASS2,BRASS3),1.);}`,
};
