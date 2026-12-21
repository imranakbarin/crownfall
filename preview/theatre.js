// Miniatures and playback only. Resolution has already completed before a frame is drawn.
function polygon(ctx,fill,...p){
 ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
 ctx.closePath();ctx.fill();
}
function oval(ctx,color,x,y,a,b){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();
}
function soldier(ctx,x,y,dir,color,phase){
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
 oval(ctx,'#091819aa',0,1,11,3);
 const step=Math.sin(phase);
 for(const side of [-1,1]){
  ctx.fillStyle='#261d19';ctx.fillRect(side*(3+step*3)-2,-10,5,11-Math.max(0,side*Math.cos(phase))*4);
 }
 ctx.translate(0,-Math.abs(step)*2);
 polygon(ctx,color,-5,-23,6,-21,8,-7,-8,-7);
 polygon(ctx,'#12212a',-7,-27,6,-27,6,-18,-6,-18);
 oval(ctx,'#c6d6d9',0,-27,7,6);ctx.fillStyle='#3e545d';ctx.fillRect(-8,-27,16,3);
 ctx.fillStyle='#cfad72';ctx.fillRect(9,-35,2,30);
 polygon(ctx,'#f7efd0',7,-34,10,-43,13,-34);
 polygon(ctx,'#281e1b',-12,-20,1,-20,0,-9,-6,-4,-12,-9);
 polygon(ctx,color,-11,-19,0,-19,-1,-10,-6,-6,-11,-10);
 ctx.fillStyle='#fff3be';ctx.fillRect(-7,-18,2,10);ctx.fillRect(-10,-15,8,2);ctx.restore();
}
export function hamlet(canvas,level,own){
 const c=canvas.getContext('2d'),roof=own?'#2d907c':'#c45242';
 const house=(x,y,h)=>{
  c.save();c.translate(x,y);oval(c,'#101719ad',0,0,26,7);
  c.fillStyle='#ffdf9e';c.fillRect(-18,-h,33,h);
  c.fillStyle='#926b49';c.fillRect(5,-h,10,h);
  c.fillStyle='#3f291e';c.fillRect(-11,-13,7,13);
  polygon(c,'#3a2318',-24,-h+2,-6,-h-19,11,-h-17,23,-h+2);
  polygon(c,roof,-20,-h,-6,-h-16,10,-h-14,20,-h);
  polygon(c,'#e8bd7b',-20,-h,-6,-h-15,6,-h);c.restore();
 };
 if(level>0)house(85,65,32);
 house(48,73,level===2?44:24);
 if(level===2)house(90,83,26);
 if(level){c.fillStyle='#c3b49a';c.fillRect(15,79,99,10);for(let i=15;i<114;i+=14)c.fillRect(i,73,8,10)}
}
export function showMarch(canvas,actions,coords,done){
 const c=canvas.getContext('2d'),start=performance.now();let task;
 function frame(now){
  const t=Math.min(1,(now-start)/2100);
  c.clearRect(0,0,1000,820);
  c.fillStyle='rgba(4,16,23,'+(.52*Math.min(1,t*8,(1-t)*7))+')';c.fillRect(0,0,1000,820);
  for(const a of actions){
   const [x,y]=coords(a.from),[u,v]=coords(a.to),dir=a.id==='human'?-1:1;
   const color=dir<0?'#63f7bf':'#ff8e79',fort=a.kind==='fort';
   const k=Math.min(1,t/.58),progress=k*k*(3-2*k)-(a.won?0:Math.max(0,t-.7)*2.4);
   c.save();c.translate(u*10,v*8.2);
   c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.arc(0,0,54,0,Math.PI*2);c.stroke();
   if(t>.52&&t<.86)for(let j=0;j<16;j++){
    const r=(t-.52)*162,angle=j*Math.PI/8;
    oval(c,'#ffe5a2',Math.cos(angle)*r,Math.sin(angle)*r+120*(t-.52)**2,3,2);
   }
   c.restore();
   for(let j=0;j<3;j++){
    const offset=j-1;
    soldier(c,(x+(u-x)*progress)*10-dir*(14+Math.abs(offset)*11),(y+(v-y)*progress)*8.2+offset*24+11,dir,color,t<.58||!a.won?t*36+j:0);
   }
   const label=t<.62?(fort?'Build fort':a.bid+' gold'):(fort?(a.won?'Fort built':'Fort lost'):a.won?'Captured':a.tie?'Tie':'Repelled');
   const px=u*10,py=v*8.2+(dir<0?54:-51);
   c.fillStyle='#08191f';c.fillRect(px-61,py-16,122,32);c.fillStyle=color;c.font='bold 20px system-ui';c.textAlign='center';c.fillText(label,px,py+7);
  }
  if(t<1)task=requestAnimationFrame(frame);else done();
 }
 task=requestAnimationFrame(frame);
 return ()=>cancelAnimationFrame(task);
}
