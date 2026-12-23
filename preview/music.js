// Short voices share one user-activated context. No timers run offscreen.
export function ensemble(Audio){
 let ctx,wind,next=0,beat=0,enabled=false;
 function tone(f,length,volume,type='sine',end=f,delay=0){
  const at=ctx.currentTime+delay,o=ctx.createOscillator(),gain=ctx.createGain();
  o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,at+length);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.018);
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  o.connect(gain);gain.connect(ctx.destination);o.start(at);o.stop(at+length);
 }
 function start(){
  ctx=new Audio();
  const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const surf=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  surf.buffer=buf;surf.loop=true;filter.frequency.value=690;
  wind=ctx.createGain();wind.gain.value=0;
  surf.connect(filter);filter.connect(wind);wind.connect(ctx.destination);surf.start();
 }
 return {
  async set(on){
   if(!ctx&&on)start();
   if(ctx)await (on?ctx.resume():ctx.suspend());
   enabled=on;
  },
  march(){
   if(!enabled)return;
   tone(147,.72,.09,'triangle',150);tone(220,.95,.075,'triangle',219,.26);
   for(let n=0;n<6;n++)tone(105,.15,.085,'sine',41,.32+n*.14);
  },
  play(rain){
   if(!enabled)return;
   const now=ctx.currentTime;
   wind.gain.setTargetAtTime(.045+.027*Math.sin(now*1.3)+rain*.12,now,.16);
   if(now<next)return;
   next=now+.43;
   const i=beat++%32,n=[0,7,12,15,14,7,10,0,3,10,15,19,17,15,10,7,5,12,17,19,20,17,12,10,7,14,17,14,12,7,0,null][i];
   if(n!==null)tone(146.83*2**(n/12),1.25,.038,'triangle');
   if(i%4===0)tone([73,73,87,87,98,98,110,73][i/4],1.6,.047);
   if(i===5&&!rain)for(let j=0;j<3;j++)tone(2200+j*80,.16,.013,'sine',3500,j*.16);
   if(i===21)for(let j=0;j<8;j++)tone(205+j%3*64,.23,.009,'triangle',188+j%2*101,j*.092);
  }
 };
}
