import {newSolo,playSolo} from '../play/solo.js';
import {score,supplied} from '../play/engine.js';
import {plan,report} from './map.js';
import {settle,marches} from './campaign.js';
import {point,project} from './world.js?v=35';
import {renderer} from './renderer.js?v=35';
const $=id=>document.getElementById(id),canvas=$('scene'),map=$('map');
const engine=renderer(canvas);
const view={a:0,s:1,w:1,h:1,x:0,y:0};
let game=newSolo('guardian'),trade=false,chosen,scene,lastScene,drag,zoom=1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0,then=0,dirty=true;
const names={capital:'Castle',crown:'Kingsbridge',quarry:'Quarry',forest:'Forest',plains:'Farmland'};
const goods={quarry:'stone',forest:'timber',plains:'grain'};
const title=c=>c.capital?(c.owner==='human'?'Highkeep':'Redwall'):names[c.terrain];
const xy=c=>{const [x,y]=project(point(c),view.a);return [view.w/2+(x+view.x)*view.s,view.h/2+(y+view.y)*view.s]};
const button=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;return b};
function position(){
 view.s=Math.min(view.w/28,(view.h-65)/21)*zoom;
 for(const b of $('pins').children){
  const [x,y]=xy(b.cell);
  b.style.left=x+'px';b.style.top=(y+view.s*.62)+'px';
 }
 dirty=true;
}
function resize(){
 view.w=map.clientWidth;view.h=map.clientHeight;
 const scale=Math.min(1.6,devicePixelRatio);
 canvas.width=Math.round(view.w*scale);canvas.height=Math.round(view.h*scale);position();
}
function camera(z=0,a=0){
 zoom=Math.min(2.6,Math.max(.78,zoom+z));view.a+=a;position();
}
$('minus').onclick=()=>camera(-.2);$('plus').onclick=()=>camera(.2);
$('left').onclick=()=>camera(0,-.32);$('right').onclick=()=>camera(0,.32);
$('center').onclick=()=>{zoom=1;view.x=view.y=view.a=0;position()};
canvas.onwheel=e=>{e.preventDefault();camera(e.deltaY>0?-.12:.12)};
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,view.x,view.y];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
 if(!drag)return;
 view.x=Math.max(-11,Math.min(11,drag[2]+(e.clientX-drag[0])/view.s));
 view.y=Math.max(-8,Math.min(8,drag[3]+(e.clientY-drag[1])/view.s));position();
};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{
 if(drag&&!scene&&!game.game.finished&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
  const rect=canvas.getBoundingClientRect();
  const dist=c=>{const [x,y]=xy(c);return Math.hypot(x-e.clientX+rect.left,y-e.clientY+rect.top)};
  const c=[...game.game.cells].sort((a,b)=>dist(a)-dist(b))[0];
  if(dist(c)<view.s*1.8)pick(c.id);
 }
 drag=null;
};
function suggest(){
 const distance=c=>Math.max(Math.abs(c.q),Math.abs(c.r),Math.abs(c.q+c.r));
 const best=game.game.cells.filter(c=>c.owner!=='human'&&plan(game,c.id).order).sort((a,b)=>distance(a)-distance(b))[0];
 pick(best?.id??null);
}
function pick(id,bid){
 if(scene)return;
 const g=game.game,finished=g.finished;
 chosen=plan(game,id,bid);
 const {tile,order,message}=chosen;
 const mine=score(g,'human'),theirs=score(g,'bot');
 $('score').innerHTML='<span>You '+mine+'</span> &nbsp; · &nbsp; '+(finished?'Final':'Round '+g.round+' / 7')+' &nbsp; · &nbsp; <em>'+game.players[1].name+' '+theirs+'</em>';
 $('round').textContent=finished?'Campaign complete':g.round<3?'Reach the bridge • 4 points':g.cells.find(c=>c.terrain==='crown').owner==='human'?'Protect your bridge':'Take Kingsbridge';
 $('gold').textContent='◉ '+g.treasury.human+' gold';
 $('pins').replaceChildren();$('choices').replaceChildren();$('bid').replaceChildren();
 for(const c of g.cells){
  const available=!finished&&!c.owner&&plan(game,c.id).order;
  const mark=c.capital?title(c):c.terrain==='crown'?'♛ 4':c.owner?(c.owner==='human'?'◆':'⚔')+' '+(c.fort?'Fort '+c.fort:''):available?'＋':id===c.id?'•':'';
  if(!mark)continue;
  const b=button(mark,()=>{if(!finished)pick(c.id)});b.cell=c;b.className='pin '+(c.owner||'');
  b.setAttribute('aria-label',title(c)+' '+c.id+(available?' available':'')+(c.owner==='human'?' yours':c.owner?' rival':''));
  b.setAttribute('aria-pressed',String(id===c.id));b.title=title(c);$('pins').append(b);
  if(available||(!finished&&c.owner==='bot'&&plan(game,c.id).order)){
   const alt=button((c.owner?'⚔ ':'')+title(c),()=>{pick(c.id);const [x,y]=project(point(c),view.a);if(zoom>1){view.x=-x;view.y=-y;position()}});
   alt.setAttribute('aria-pressed',String(id===c.id));alt.onmouseenter=()=>b.style.outline='3px solid #fff';alt.onmouseleave=()=>b.style.outline='';$('choices').append(alt);
  }
 }
 position();
 const verb=tile?.own?'Fortify':tile?.owner?'Attack':'Claim';
 $('name').textContent=finished?(mine===theirs?'A divided realm':mine>theirs?'Victory at dawn':'Redwall prevails'):tile?(order?verb+' ':'')+title(g.cells.find(c=>c.id===id)):'Hold position';
 $('reason').textContent=finished?'Connected territory decided the match. You earned '+mine+' points and Redwall earned '+theirs+'.':message.replace('glowing','marked').replace('glowing','marked')+(tile&&!tile.protected?' Worth '+tile.potentialPoints+(tile.potentialPoints===1?' point':' points')+' when connected.':'')+(trade&&goods[tile?.terrain]?' Produces '+goods[tile.terrain]+'.':'');
 if(order?.kind==='claim')for(let n=1;n<=chosen.max;n++){
  const b=button(n+'',()=>pick(id,n));b.disabled=n<chosen.min;b.setAttribute('aria-pressed',String(n===order.bid));b.setAttribute('aria-label',n+' gold');$('bid').append(b);
 }
 $('confirm').textContent=finished?'Play again':!order?'Choose a marked site':order.kind==='hold'?'Hold this round':verb+' · '+(order.bid??2)+' gold';
 $('confirm').disabled=!finished&&!order;
 $('advice').hidden=$('hold').hidden=finished;
 const [grain,timber,stone]=game.stock?.human??[0,0,0];
 $('market').textContent=trade?'Grain '+grain+' · Timber '+timber+' · Stone '+stone+' · Sets sell for 2 gold.':'Income at current borders +'+Math.min(4,supplied(g.cells,'human').size)+' gold per round. Treasury limit 12.';
 $('replay').hidden=!lastScene?.actions.length||paused;
}
function news(head,body){
 const h=document.createElement('small'),p=document.createElement('p');h.textContent=head;p.textContent=body;$('news').replaceChildren(h,p);
}
function finish(){
 if(!scene)return;
 const r=scene;scene=null;
 game=r.after;engine.set(game.game);
 $('pins').hidden=false;$('skip').hidden=true;$('order').inert=$('choices').inert=false;
 if(game.game.finished)pick(null);else if(r.replaying)pick(r.selected,r.bid);else suggest();
 news('Round '+r.before.game.round+' dispatch',r.text);
}
function show(r){
 if(scene)return;
 if(!paused&&r.actions.length)band.march();
 scene=r;if(game!==r.before){game=r.before;engine.set(game.game);}r.start=performance.now();
 $('skip').hidden=false;$('pins').hidden=true;$('order').inert=$('choices').inert=true;$('replay').hidden=true;
 $('round').textContent='Round '+game.game.round+' • Orders revealed';
 if(paused||!r.actions.length)finish();
}
$('confirm').onclick=()=>{
 if(scene)return;
 if(game.game.finished){openMenu(true);return}
 const o=chosen.order;if(!o)return;
 const result=playSolo(game,o);if(!result.ok){news('Move unavailable',result.reason);return}
 const resolved=settle(result,trade);
 lastScene={before:game,after:resolved.state,actions:marches(game,resolved,o),text:report(game,resolved,o)+(trade?' Trade contributed '+resolved.state.market.human.bonus+' gold.':'')};
 show({...lastScene});
};
$('skip').onclick=finish;$('replay').onclick=()=>show({...lastScene,replaying:true,selected:chosen.tile?.id??null,bid:chosen.order?.bid});
$('advice').onclick=suggest;$('hold').onclick=()=>pick(null);
function motion(){
 $('pause').textContent=paused?'Resume motion':'Pause motion';$('replay').hidden=paused||!lastScene?.actions.length;
}
$('pause').onclick=()=>{finish();paused=!paused;motion();dirty=true};
function openMenu(start){
 finish();$('dialog').returnValue='';$('setup').hidden=$('start').hidden=!start;
 $('heading').textContent=start?'New campaign':'Defend your kingdom';
 $('help').textContent=start?'Choose a rival and economy.':'Start at Highkeep, your turquoise castle. Pick a + to expand, a rival site to attack, or your own land to fortify. Tap a site to inspect it. One order per round. Bids are spent even if tied or blocked. Beat the highest competing bid and the defense. Each fort costs 2 gold and adds 1 defense before attacks. Keep land linked to your castle to score. Kingsbridge is worth 4 points, other land 1. Most points after seven rounds wins. Drag to pan, scroll to zoom, or use the camera buttons.';
 $('dialog').showModal();
}
$('rules').onclick=()=>openMenu(false);$('new').onclick=()=>openMenu(true);
$('dialog').onclose=()=>{if($('dialog').returnValue==='start'){game=newSolo($('opponent').value);trade=$('economy').value==='trade';lastScene=null;$('center').click();begin()}};
function begin(){
 engine.set(game.game);suggest();motion();
 news('A message from Highkeep','Redwall is marching toward Kingsbridge. Your turquoise castle stands to the east. Take the forest beside it for 1 gold or choose another +. Finish seven rounds with the most connected points.');
}
function frame(now){
 requestAnimationFrame(frame);
 if(paused&&!dirty){band.play(climate(clock,sky).rain);return}
 if(!dirty&&(now-then<(engine.slow?85:33)))return;
 if(!paused)clock+=Math.min(100,now-then)/1000;
 then=now;dirty=false;
 const p=scene?(now-scene.start)/2200:0;
 if(p>=1)finish();
 engine.frame(game.game,clock,scene?.actions??[],p,view);
 const weather=climate(clock,sky);air($('air'),clock,view,game.game,xy,weather);band.play(weather.rain);
}
new ResizeObserver(resize).observe(map);resize();begin();requestAnimationFrame(frame);
import {air,climate,skies} from './air.js?v=35';
import {ensemble} from './music.js?v=35';
const band=ensemble(globalThis.AudioContext||globalThis.webkitAudioContext);
let sky=0,audible=false;
$('sky').onclick=()=>{
 sky=(sky+1)%skies.length;
 $('sky').textContent='Sky · '+skies[sky];dirty=true;
};
$('audio').onclick=async()=>{
 const b=$('audio');b.disabled=true;
 try{
  await band.set(!audible);audible=!audible;
  b.setAttribute('aria-pressed',String(audible));b.textContent='♫ Sound '+(audible?'on':'off');
  dirty=true;
 }catch{b.textContent='Audio unavailable'}
 finally{b.disabled=false}
};
document.addEventListener?.('visibilitychange',()=>{
 if(audible)band.set(!document.hidden).catch(()=>{$('audio').textContent='Retry sound'});
});
