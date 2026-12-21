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
  if(c.capital||c.terrain==='crown'){castle(x,y,z,c.owner==='bot'?red:teal,!c.capital);continue}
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
 for(const a of actions){
  const [x,,z]=point(a.from),[u,,v]=point(a.to);
  const k=min(1,p*1.5)-(a.won?0:max(0,p-.72)*2.3);
  for(let i=-1;i<=1;i++){
   const X=x+(u-x)*k+i*.32,Z=z+(v-z)*k+.48,Y=max(.8,land(X,Z))+.05*abs(sin(p*32+i));
   for(const s of [-1,1])box(X+s*.07,Y,Z+s*.07*sin(p*32+i),.08,.24,.1,0x34283a);
   tower(X,Y+.2,Z,.16,.34,.11,a.id==='human'?teal:red,6);tower(X,Y+.54,Z,.13,.2,.07,0xd4d4c8,7);
   box(X+.18,Y+.2,Z,.032,.83,.032,0xffda86);
  }
 }
 return new Float32Array(out);
}
