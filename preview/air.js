export const skies=['Auto','Sunrise','Day','Dusk','Rain'];
export function climate(t,mode){
 const pulse=(center,width)=>Math.max(0,1-Math.abs(t%120-center)/width);
 const fixed=(i,n)=>mode?Number(mode===i):n;
 return {dawn:fixed(1,pulse(7,20)+pulse(127,20)),dusk:fixed(3,pulse(89,25)),rain:fixed(4,Math.min(1,pulse(55,16)*2))};
}
export function air(canvas,t,{w,h,s,a=0},g,xy,{rain,dawn,dusk}){
 const c=canvas.getContext('2d');
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 c.clearRect(0,0,w,h);
 const sky=c.createLinearGradient(0,0,w,h);
 sky.addColorStop(0,'rgba(255,160,70,'+(.33*dawn+.18*dusk)+')');
 sky.addColorStop(1,'rgba(64,28,105,'+(.37*dusk+.08*dawn)+')');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(22,50,86,'+rain*.33+')';c.fillRect(0,0,w,h);
 function puff(x,y,r,alpha){
  const fog=c.createRadialGradient(x,y,0,x,y,r);
  fog.addColorStop(0,'rgba(255,248,230,'+alpha+')');fog.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=fog;c.fillRect(x-r,y-r,r*2,r*2);
 }
 for(const site of g.cells){
  if(site.capital||site.terrain==='crown'||(!site.owner&&site.terrain!=='plains'))continue;
  const [x,y]=xy(site);
  for(let j=0;j<4;j++){
   const u=(t*.48+j*.25+.2*(site.q+site.r+4))%1;
   puff(x+s*(.45*u*u-.18*Math.cos(a)),y-s*(.67+u+.12*Math.sin(a)),s*(.09+.24*u),.57*(1-u));
  }
  if(dusk)puff(x,y-.12*s,s*.38,dusk*.84);
 }
 for(let i=0;i<6;i++){
  const x=(t*9+i*319)%(w+440)-220,y=h*(.12+.76*((i*.618)%1)) + 26*Math.sin(t*.08+i);
  for(let j=-1;j<=1;j++)puff(x+j*58,y+12*j*j,85-j*j*24,.12);
 }
 c.beginPath();
 for(let i=0;i<5;i++){
  const x=(t*31)%(w+180)-25-i*15,y=h*.25+Math.sin(t*.39)*26+Math.abs(i-2)*10;
  const wing=Math.sin(t*6+i)*4;
  c.moveTo(x-6,y-wing);c.lineTo(x,y);c.lineTo(x+6,y-wing);
 }
 c.strokeStyle='#183548';c.lineWidth=1.6;c.stroke();
 if(!rain)return;
 c.strokeStyle='rgba(224,245,255,'+.58*rain+')';c.lineWidth=1;c.beginPath();
 for(let i=0;i<w*h/2000;i++){
  const x=(i*131.71-t*108) % (w+20),y=(i*317.1+t*(392+i%7*23))%(h+24)-16;
  const X=x<0?x+w+20:x;
  c.moveTo(X,y);c.lineTo(X-3,y+12);
 }
 c.stroke();
}
