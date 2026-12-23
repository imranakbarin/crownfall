import {supplied} from '../play/engine.js';
const {sin,cos,hypot,max,min,abs,exp,PI}=Math;
export const river=z=>-1.1-.58*cos(z*PI/2.86)+.1*sin(z*2);
export function land(x,z){
 const a=Math.atan2(z,x),r=hypot(x,z),edge=12.5+.48*sin(5*a)+.43*cos(9*a)+.29*sin(a*17);
 const hill=(u,v,k)=>exp(-((x-u)**2+(z-v)**2)/k);
 const h=.72+.18*sin(x*.65)*cos(z*.55)+.06*sin(x*2+z)*sin(z*1.6)+2.65*hill(1,-9.5,7)+1.9*hill(-5,-8.6,5)+1.35*hill(6,-8,4)+.55*hill(0,0,2);
 const channel=abs(x-river(z));
 return min(h,(edge-r)*1.26,abs(z)<2.1?channel*2.4-.52:channel*2-.42);
}
export function point(c){const x=3.3*(c.q+c.r/2),z=2.86*c.r;return [x,land(x,z),z]}
export function project([x,y,z],a){return [cos(a)*x-sin(a)*z,.67*(sin(a)*x+cos(a)*z)-.74236*y]}
let out,seed;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function tri(a,b,c,col,tone=1){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
 let i=y*w-z*v,j=z*u-x*w,k=x*v-y*u;
 const f=.73+.32*abs(-.54*i+.8*j+.27*k)/(hypot(i,j,k)||1);
 const m=tone*f/255,r=(col>>16)*m,g=(col>>8&255)*m,bl=(col&255)*m;
 for(const p of [a,b,c])out.push(...p,r,g,bl);
}
function quad(a,b,c,d,color,t=1){tri(a,b,c,color,t);tri(a,c,d,color,t)}
function tower(x,y,z,r,h,top,col,n=8,stretch=1){
 const p=(i,R,H)=>[x+cos(2*PI*i/n+PI/4)*R,y+H,z+sin(2*PI*i/n+PI/4)*R*stretch];
 for(let i=0;i<n;i++){
  const a=p(i,r,0),b=p(i+1,r,0),c=p(i+1,top,h),d=p(i,top,h);
  quad(a,b,c,d,col,.88+.14*cos(i*2*PI/n+PI));if(top)tri(d,c,[x,y+h,z],col,1.04);
 }
}
function box(x,y,z,w,h,d,col){tower(x,y,z,w*.7071,h,w*.7071,col,4,d/w)}
function shadow(x,y,z,r){tower(x+.08,y+.021,z-.04,r,.004,r,0x526a40,9,.65)}
const teal=0x159d99,red=0xcc4533;
function castle(x,y,z,color,crown){
 const roof=crown?0xe5a633:color,stone=crown?0xffe3ae:0xe8cfab;
 shadow(x,y,z,1.5);tower(x,y-.37,z,1.45,.52,1.27,0x847561,9);
 box(x,y+.12,z,1.82,.65,1.45,stone);box(x,y+.12,z+.74,.4,.53,.05,0x382833);
 for(let i=0;i<9;i++)box(x-.8+i*.2,y+.75,z+.65,.12,.17,.15,stone);
 for(const [dx,dz] of [[-.85,.62],[.85,.62],[-.85,-.62],[.85,-.62],[0,-.18]]){
  const X=x+dx,Z=z+dz,H=dx?1.15:crown?2.34:1.92,R=dx?.32:.53;
  tower(X,y+.1,Z,R,H,R*.95,stone);tower(X,y+H,Z,R*1.12,.18,R*1.12,0xffe6bc);
  tower(X,y+H+.18,Z,R*1.32,R*1.9,.02,roof);
  box(X,y+H-.36,Z+R*.94,.09,.25,.045,0x392c2b);
 }
}
function house(x,y,z,color){
 shadow(x,y,z,.5);box(x,y-.1,z,.64,.55,.51,0xffda9c);
 tower(x,y+.45,z,.57,.39,.09,color,4,.84);box(x,y,z+.26,.15,.31,.03,0x483627);
 box(x+.19,y+.18,z+.26,.11,.13,.02,0xffefab);
 box(x-.19,y+.48,z,.1,.42,.12,0x856858);
}
function path(x,z,X,Z,w,col){
 const l=hypot(X-x,Z-z),a=(Z-z)/l*w,b=(x-X)/l*w;
 const pt=(t,s)=>{const u=x+t*(X-x)+s*a,v=z+t*(Z-z)+s*b;return [u,land(u,v)+.045,v]};
 for(let i=0;i<24;i++)quad(pt(i/24,-1),pt(i/24,1),pt((i+1)/24,1),pt((i+1)/24,-1),col);
}
export function build(g){
 seed=423;out=[];
 const N=108,grid=Array.from({length:N+1},(_,i)=>Array.from({length:N+1},(_,j)=>{
  const x=(i-N/2)*.26+(rand()-.5)*.12,z=(j-N/2)*.26+(rand()-.5)*.12;
  return [x,land(x,z),z];
 }));
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
  for(const t of [[a,b,c],[a,c,d]]){
   const h=(t[0][1]+t[1][1]+t[2][1])/3;
   if(h<-.6)continue;
   const color=h<.23?0xf2cd89:h<.41?0xc3a573:h>2.85?0xeae8db:h>1.58?0x93928a:h>1.13?0x719352:sin(a[0]*.8)+cos(a[2])>0?0xa3c05b:0x8db855;
   tri(...t,color,.94+rand()*.1);
  }
 }
 for(const c of g.cells){
  const [x,y,z]=point(c);
  if(c.r===0&&c.q<3)path(x,z,x+3.3,z,.14,0xf0cc87);
  if(c.q===0&&c.r<3)path(x,z,x+1.65,z+2.86,.09,0xd3b779);
  if(c.capital||c.terrain==='crown'){castle(x,y,z,c.owner==='bot'?red:teal,!c.capital);
   if(c.capital){
    const size=supplied(g.cells,c.owner).size;
    for(const side of [-1,1]){
     if(size>=3){
      box(x+side*1.13,y-.2,z,.36,.91,1.74,0xcbb893);
      tower(x+side*1.13,y+.68,z+.76,.31,.54,.32,0xffe6bc);
      tower(x+side*1.13,y+1.22,z+.76,.4,.68,0,c.owner==='human'?teal:red);
     }
     if(size>=5){
      tower(x+side*.51,y,z-.93,.32,2.16,.29,0xffdfac);
      tower(x+side*.51,y+2.16,z-.93,.41,.88,0,0xe5a633);
     }
    }
   }
   continue}
  if(c.terrain==='forest')for(let i=0;i<30;i++){
   const a=rand()*6.28,r=.44+rand()*.98,X=x+r*cos(a),Z=z+r*sin(a),Y=land(X,Z),h=.56+rand()*.87;
   if(Y<.36||abs(Z)<.23)continue;
   shadow(X,Y,Z,.32);tower(X,Y-.2,Z,.07,.55,.07,0x745436,5);
   for(let n=0;n<3;n++)tower(X,Y+h*(.16+n*.21),Z,h*(.31-n*.046),h*.52,0,[0x185f4c,0x28845a,0x48a15d][n],6);
  }
  if(c.terrain==='quarry')for(let i=0;i<13;i++){
   const X=x+rand()*2.4-1.2,Z=z+rand()*1.8-.9,Y=land(X,Z),r=.18+rand()*.46;
   if(Y>.27)tower(X,Y-.25,Z,r,r*1.55,r*.38,i%2?0xb9ac95:0x87847c,5);
  }
  if(c.terrain==='plains')for(let i=0;i<7;i++)path(x-.86,z+.28+i*.106,x+.76,z+.28+i*.106,.046,i%2?0xf4c555:0xdf9d39);
  if(c.owner||c.terrain==='plains'){
   const color=c.owner==='human'?teal:c.owner?red:0xb85531;
   house(x,y,z,color);
   if(mill(c)){
    const H=land(x-.84,z-.34);
    tower(x-.84,H-.13,z-.34,.41,1.38,.25,0xffe5bd);
    tower(x-.84,H+1.25,z-.34,.34,.43,0,0xa0462c);
   }
   if(c.terrain==='plains')for(let i=0;i<5;i++)
    box(x+.91,y-.12,z+.26+i*.17,.06,.44,.06,0x7a4629);
   if(c.owner)house(x+.51,land(x+.51,z-.45),z-.45,color);
   if(c.fort)tower(x-.54,y-.12,z,.35,1+c.fort*.28,.37,0xf1dcb0);
   if(c.fort)tower(x-.54,y+.88+c.fort*.28,z,.47,.58,0,color);
  }
 }
 for(const z of [0,5.72,-5.72]){
  const x=river(z);
  for(let i=-6;i<=6;i++)box(x+i*.16,.78-.004*i*i,z,.154,.1,.72,0xb57942);
  for(const side of [-1,1]){box(x,1.03,z+side*.35,2.12,.08,.08,0x805634);for(let i=-2;i<=2;i++)box(x+i*.48,.04,z+side*.35,.08,1.08,.08,0x66412b)}
 }
 return new Float32Array(out);
}
export function animate(g,t,actions,p){
 out=[];
 for(const c of g.cells){
  if(!c.owner&&c.terrain!=='crown')continue;
  const [x,y,z]=point(c),h=y+(c.capital?3.03:c.terrain==='crown'?3.46:1);
  const color=c.owner==='human'?teal:c.owner?red:0xffc02f;
  box(x,h-.35,z,.047,1.12,.047,0x65452a);
  for(let i=0;i<6;i++){
   const pt=(j,k)=>[x+j*.14,h+.75-k*.45+.06*sin(t*4-j*.9),z+.1*sin(t*5-j*.8)];
   quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),color);
  }
 }
 for(let i=0;i<4;i++){
  const a=t*.042+i*1.57,x=14.6*cos(a),z=13.8*sin(a);
  tower(x,.02,z,.67,.21,.8,0x764428,8,.47);box(x,.15,z,.055,1.34,.06,0x62482d);
  tri([x,.45,z],[x,1.49,z],[x+.65,.45,z+.08*sin(t)],0xffeac2);
  tri([x-.52,.48,z],[x-.06,1.23,z],[x-.06,.48,z],i%2?teal:red);
 }
 for(const c of g.cells)village(c,t);
 for(const a of actions)march(a,p,actions);
 return new Float32Array(out);
}
function mill(c){return c.terrain==='plains'&&Math.abs(c.q)===2}
function blades(x,y,z,t){
 for(let i=0;i<4;i++){
  const a=t*1.3+i*PI/2;
  const tip=(r,w)=>[x+r*cos(a)-w*sin(a),y+r*sin(a)+w*cos(a),z];
  quad(tip(0,0),tip(.83,0),tip(.83,.16),tip(.19,.06),0xfff3cc);
  quad(tip(0,0),tip(.87,0),tip(.87,-.04),tip(0,-.04),0x613e29);
 }
}
function person(x,y,z,t,color,role){
 const stride=.095*sin(t),soldier=role==='guard';
 for(const s of [-1,1])box(x+s*.064,y,z+s*stride,.084,.21,.1,0x452c29);
 tower(x,y+.18,z,.148,.25,.11,color,5);
 tower(x,y+.43,z,.107,.15,.11,0xf3b476,5);
 tower(x,y+.56,z,soldier?.14:.21,.115,.05,soldier?0xc9dbe4:0xeeb739,6);
 if(soldier){
  box(x+.18,y+.23,z,.036,.71,.036,0x714625);
  tower(x+.18,y+.94,z,.072,.15,0,0xf3ffff,4);
  box(x-.103,y+.2,z+.12,.21,.25,.08,color);
 }else if(role==='load')box(x,y+.28,z+.16,.35,.22,.19,0xe99629);
 else if(role==='chop'){
  const h=.51+.23*sin(t);
  box(x+.17,h+y,z,.06,.36,.06,0x693626);
  box(x+.22,h+y+.27,z,.2,.12,.08,0xd6deeb);
 }
}
function village(c,t){
 const [x,y,z]=point(c),phase=t+c.q*2+c.r*5;
 if(mill(c))blades(x-.84,land(x-.84,z-.34)+1.02,z-.01,phase);
 const crop=c.terrain==='plains',wood=c.terrain==='forest';
 if(!crop&&!wood&&!c.fort)return;
 const f=cos(phase*.68),X=x+.86*f,Z=z+(wood?1.05:.68);
 const Y=land(X,Z);
 if(Y<.32)return;
 const work=f>.72;
 person(X,Y,Z,phase*8,wood?0xbb4726:0x31568e,work?'chop':sin(phase*.68)>0?'load':'walk');
 if(c.fort)person(x-.54,land(x-.54,z+.49),z+.49,phase*7,0x9b5331,'chop');
}
function march(a,p,actions){
 const [x,,z]=point(a.from),[u,h,v]=point(a.to);
 const dx=u-x,dz=v-z,d=hypot(dx,dz)||1;
 const k=min(.82,p*1.48)+(a.won?.5:-2.4)*max(0,p-.7);
 const color=a.id==='human'?teal:red;
 if(a.kind==='fort'){
  person(u+.48,h,v+.5,p*34,color,'chop');
  for(let i=0;i<6*p;i++)box(u-.58,h+i*.15,v+.42,.51,.14,.19,0xeddebb);
  return;
 }
 for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
  const X=x+dx*k-(dz*i*.38+dx*j*.39)/d,Z=z+dz*k+(dx*i*.38-dz*j*.39)/d+.34;
  person(X,max(.8,land(X,Z)),Z,p*38+i+j,color,'guard');
 }
 if(a.to.owner||actions.some(b=>b!==a&&b.to.id===a.to.id)){
  for(let i=-1;i<=1;i++){
   const Z=v+.52+i*.35;
   if(a.to.owner){
    const side=dx>0?-1:1;
    person(u,h,Z,0,color===red?teal:red,'guard');
    const bow=(r,w)=>[u+side*(.2+w),h+.42+r,Z];
    for(const sign of [-1,1]){
     quad(bow(0,.14),bow(sign*.36,0),bow(sign*.36,.04),bow(0,.19),0x683410);
     tri(bow(sign*.36,0),bow(0,-.12),bow(0,-.095),0xfff5c1);
    }
   }
   const q=(p-.19-i*.036)*2.6;
   if(q>0&&q<1){
    const arrow=s=>[u-dx*s*.48,h+.57+3.8*s*(1-s),Z-dz*s*.48];
    const A=arrow(q);
    tri(A,arrow(q+.14),[A[0]+.045,A[1]+.065,A[2]],0xffed96);
   }
  }
 }
}
