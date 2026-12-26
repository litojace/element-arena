// Direction B, "Curled fire": tongues drawn one by one, each with a life of its
// own, bent over at the tip like a wave in a print, and flat tones inside.
import { alone, floor, footing, stretch, together } from "./forms";

const TONGUE = /* glsl */ `
/** A tongue from (x0, 0), w wide and L long: 0 at its edge, 1 at its heart. */
float tongue(vec2 s,float x0,float w,float L,float ph,float way){
 float t=fract(uT+ph),len=L*(.78+.22*sin(TAU*t)),k=s.y/len,c=clamp(k,0.,1.),
  mid=x0+w*(.62*sin(TAU*(c*.75-t))*c+way*(1.25*pow(c,3.4)-.6*c)),
  prof=pow(max(0.,1.-c),.86)*(.86+.62*sin(3.1416*pow(c,.6))),
  v=prof-abs(s.x-mid)/w;
 if(k>1.)v=-(k-1.)*len/w-abs(s.x-mid)/w;
 if(k<0.)v=.86-length(vec2(s.x-x0,s.y*1.6))/w;
 // What its tip lets go of rises and burns out.
 float u=fract(t+.35),r=w*.34*sin(3.1416*pow(u,.55));
 vec2 q=s-vec2(x0+way*w*(.8+.3*sin(TAU*u)),L*(.98+.32*u));q.x-=way*.3*q.y;
 float a=clamp(q.y/(r*3.)+.33,0.,1.),drop=(r*pow(sin(3.1416*pow(a,.6)),.9)-abs(q.x))/w;
 if(q.y<-r||q.y>r*2.||r<1.2)drop=-9.;
 return max(v,drop);}
float toned(float v,float hh){v=v*.8-hh*.2+.08;return v<=.08-hh*.2?-1.:max(.24,tones(v,4.4,.16)+.12);}
`;
const heap = (N: number, W: number, H: number, wide: number) => `${TONGUE}
float heat(vec2 s){float v=-9.;
 for(int i=0;i<${N};i++){float f=float(i),a=${N > 1 ? `f/${N - 1}.*2.-1.` : "0."};
  v=smax(v,tongue(s,a*${W}.*.72+(h11(f+9.)-.5)*4.,${wide}.*(.8+.4*h11(f+5.)),
   ${H}.*(1.-abs(a)*.4)*(.8+.34*h11(f+7.)),h11(f+1.)+f*.381,abs(a)>.7?-sign(a):h11(f+3.)>.5?1.:-1.),.2);}
 v=smax(v,(1.-length(s*vec2(1.,s.y>0.?2.4:3.6))/${W}.)*1.4,.3);
 return v<=0.?-1.:toned(v,max(0.,s.y/${H}.));}`;
const LAP = 200;
const COLUMN = /* glsl */ `
float column(vec2 s,float W){
 float k=s.y/${LAP}.,sway=7.*sin(TAU*(k-uT)),v=1.12-abs(s.x-sway-4.*sin(TAU*(k*2.-uT)))/(W*.62);
 for(int i=0;i<7;i++){float f=float(i),at=fract(f/7.+uT)*${LAP}.,side=mod(f,2.)*2.-1.;
  for(int l=-1;l<=1;l++){vec2 q=s-vec2(sway+side*W*(.38+.28*h11(f)),at+float(l)*${LAP}.);
   if(q.y<-24.||q.y>170.)continue;
   v=smax(v,tongue(q,0.,19.+5.*h11(f+4.),112.+36.*h11(f+2.),h11(f+1.),side)*.62,.08);}}
 return v;}
`;
export const curled = [
  ...together({ name: "tuft-a", width: 116, height: 132, seed: 1, heat: heap(4, 42, 86, 15) }),
  ...together({ name: "tuft-b", width: 116, height: 132, seed: 6, heat: heap(5, 42, 78, 13) }),
  alone({ name: "tongue", width: 84, height: 150, seed: 4, heat: heap(2, 11, 128, 16) }),
  stretch({ name: "column", width: 150, height: LAP, seed: 3, heat: `${TONGUE}${COLUMN}float heat(vec2 s){float v=column(s,38.);return v<=0.?-1.:toned(v,.1);}` }),
  footing({
    name: "footing", width: 190, height: LAP, seed: 3,
    heat: `${TONGUE}${COLUMN}float heat(vec2 s){
 float v=s.y<-9.*(1.-s.x*s.x/3400.)?-9.:column(s,38.+18.*exp(-max(s.y,0.)/26.));
 for(int i=0;i<6;i++){float f=float(i),a=f/5.*2.-1.;
  v=smax(v,tongue(s,a*54.,14.,(52.+26.*h11(f+7.))*(1.-.25*abs(a)),h11(f+1.)+f*.381,-sign(a)),.2);}
 v=smax(v,(1.-length(s*vec2(1.,s.y>0.?2.6:5.))/66.)*1.3,.3);
 return v<=0.?-1.:toned(v,.1);}`,
  }),
  // Rings of short tongues, all licking outward from the middle.
  floor({ name: "bed", width: 236, height: 198, seed: 5, heat: `${TONGUE}
float heat(vec2 s){vec2 p=s*vec2(1.,1.22);float v=(1.-length(p)/52.)*1.5;
 for(int k=0;k<2;k++){float n=k==0?13.:8.,R=k==0?52.:22.;
  for(float i=0.;i<n;i++){float b=(i+.3*h11(i+float(k)*20.))/n*TAU,c=cos(b),d=sin(b);
   vec2 q=vec2(p.x*d-p.y*c,p.x*c+p.y*d-R);
   if(abs(q.x)>34.||q.y<-20.)continue;
   v=smax(v,tongue(q,0.,13.,46.,h11(i+4.),h11(i+9.)>.5?1.:-1.),.15);}}
 return v<=0.?-1.:toned(v,.25);}` }),
];
