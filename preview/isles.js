import {settle,marches,resources} from './campaign.js';
import {hamlet,showMarch} from './theatre.js';
import {newSolo,playSolo} from '../play/solo.js';
import {PERSONALITIES} from '../play/ai.js';
import {score,adjacent,supplied} from '../play/engine.js';
import {terrainLabel} from '../play/tile-view.js';
import {plan,report} from './map.js';
const el=id=>document.getElementById(id),make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt)e.textContent=txt;return e};
const atlas={plains:'0% 0%',forest:'50% 0%',quarry:'100% 0%',capital:'0% 100%',crown:'50% 100%'};
let guilds=false,scene=null,stop=null;
let session=newSolo('guardian'),draft,logs=[],paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coords=c=>[50+13.25*(c.q+c.r/2),49+13.6*c.r];
function place(e,x,y){e.style.left=x+'%';e.style.top=y+'%'}
const water=el('water').getContext('2d');
let frame,last=-100;
function waves(t){
 if(!paused)frame=requestAnimationFrame(waves);
 if(t-last<60&&!paused)return;last=t;
 water.clearRect(0,0,1000,820);
 for(let i=0;i<370;i++){
  const x=(i*331+t*.008)%1040-20,y=i*193%820+Math.sin(i+t*.002)*2;
  water.strokeStyle='rgba(178,244,225,'+(.14+.11*Math.sin(i+t*.0015))+')';
  water.beginPath();water.moveTo(x,y);water.quadraticCurveTo(x+8,y+4,x+14+i%15,y);water.stroke();
 }
 water.lineWidth=2;
 for(let i=0;i<4;i++){
  const x=(t*.027+i*34)%1130-90,y=132+Math.sin(t*.0005+i*.3)*40+i*13,dy=5*Math.sin(t*.005+i);
  water.strokeStyle='#ffeecbaa';water.beginPath();water.moveTo(x-10,y-dy);water.quadraticCurveTo(x-5,y-4,x,y+2);water.quadraticCurveTo(x+5,y-4,x+10,y-dy);water.stroke();
 }
 water.lineWidth=1;
}
function motion(){cancelAnimationFrame(frame);document.body.classList.toggle('still',paused);el('motion').textContent=paused?'Resume motion':'Pause motion';last=-100;waves(0)}
el('motion').onclick=()=>{finishScene();paused=!paused;motion();el('replay').hidden=paused||!scene?.actions.length};motion();
function suggest(){
 const g=session.game;
 const candidates=g.cells.filter(c=>c.owner!=='human'&&plan(session,c.id).order);
 const rank=c=>Math.max(Math.abs(c.q),Math.abs(c.r),Math.abs(c.q+c.r));
 candidates.sort((a,b)=>rank(a)-rank(b));
 pick(candidates[0]?.id??null);
}
function pick(id,bid){
 const g=session.game,previous=document.activeElement?.dataset?.id;
 draft=plan(session,id,bid);const {tiles,tile,order,route,message}=draft;
 const mine=score(g,'human'),theirs=score(g,'bot'),enemy=supplied(g.cells,'bot');
 el('you').textContent=mine;el('them').textContent=theirs;el('enemy').textContent=PERSONALITIES[session.personality].name.slice(4);
 el('round').textContent=g.finished?'Final score':'Round '+g.round+' / 7';
 el('gold').textContent='◉ '+g.treasury.human+' gold';
 el('pips').replaceChildren(...Array.from({length:7},(_,i)=>make('b',i<g.round?'lit':'')));
 el('tiles').replaceChildren();el('path').replaceChildren();
 for(const [i,c] of g.cells.entries()){
  const t=tiles[i],legal=!g.finished&&!t.own&&!!plan(session,c.id).order;
  const danger=t.own&&!c.capital&&!g.finished&&g.cells.some(n=>enemy.has(n.id)&&adjacent(c,n));
  const btn=make('button',['tile',c.terrain,c.owner,legal?'legal':'',id===c.id?'chosen':''].join(' '));
  btn.dataset.id=c.id;place(btn,...coords(c));btn.style.setProperty('--pos',atlas[c.terrain]);
  btn.setAttribute('aria-label',t.ariaLabel+(legal?', available':'')+(danger?', exposed to attack':''));
  btn.setAttribute('aria-pressed',String(id===c.id));btn.title=t.description;
  const face=make('span','face');face.append(make('span','paint'));btn.append(make('span','rock'),face);
  if(t.owner)btn.append(make('span','flag'));
  const label=c.capital?(t.own?'HOME':'RIVAL'):t.supply==='cut'?'CUT':c.terrain==='crown'?'♛ 4':t.owner?'D'+t.defense:legal?terrainLabel[c.terrain]:'';
  if(label)btn.append(make('label','', (danger?'⚔ ':'')+label));
  if(legal)btn.append(make('span','star','✦'));
  if(c.owner&&!c.capital&&c.terrain!=='crown'){
   const art=make('canvas','hamlet');art.width=130;art.height=100;art.setAttribute('aria-hidden','true');
   hamlet(art,c.fort,t.own);btn.append(art);
   btn.title+=' '+['Hamlet','Watchtower','Keep'][c.fort];
  }
  btn.onclick=()=>{if(!g.finished)pick(c.id)};
  el('tiles').append(btn);if(previous===c.id)btn.focus({preventScroll:true});
 }
 for(let i=1;i<route.length;i++){
  const point=j=>coords(g.cells.find(c=>c.id===route[j])),[x,y]=point(i-1),[u,v]=point(i);
  for(let j=2;j<7;j++){const dot=make('i','dot');place(dot,x+(u-x)*j/8,y+(v-y)*j/8);dot.style.animationDelay=-(i*8+j)*.095+'s';el('path').append(dot)}
 }
 el('art').style.setProperty('--pos',atlas[g.finished?'crown':tile?.terrain??'capital']);
 el('badge').textContent=g.finished?mine+' – '+theirs:tile?(tile.own?'Your land':tile.owner?'Rival land':'Unclaimed'):'No cost';
 const action=tile?.own?'Fortify':tile?.owner?'Attack':'Claim';
 el('title').textContent=g.finished?(mine===theirs?'A draw':mine>theirs?'Victory':'Defeat'):tile?(order?action+' ':'')+terrainLabel[tile.terrain]:'Hold position';
 const points=tile&&!tile.protected?(tile.own?' Worth '+tile.points+' points now.':' Worth '+tile.potentialPoints+(tile.potentialPoints===1?' point':' points')+' when connected.'):'';
 el('hint').textContent=g.finished?'You scored '+mine+' points. Your rival scored '+theirs+'. Only land connected to a castle counts.':message+points+(order?.kind==='claim'&&draft.contested?' Both bids are spent.':'');
 if(guilds&&tile&&resources.includes(tile.terrain))el('hint').textContent+=' Produces '+['grain','timber','stone'][resources.indexOf(tile.terrain)]+' while connected.';
 el('bids').replaceChildren();
 if(order?.kind==='claim')for(let n=1;n<=draft.max;n++){
  const b=make('button','',String(n));b.disabled=n<draft.min;b.setAttribute('aria-label',n+' gold');b.setAttribute('aria-pressed',String(order.bid===n));
  b.onclick=()=>{pick(id,n);el('bids').children[n-1].focus({preventScroll:true})};el('bids').append(b);
 }
 el('go').disabled=!order&&!g.finished;
 el('go').textContent=g.finished?'Play again':!order?'Choose another tile':order.kind==='hold'?'Hold this round':action+' · '+(order.bid??2)+' gold';
 el('hold').hidden=el('suggest').hidden=g.finished;
}
function history(){
 const box=el('history');box.replaceChildren();
 box.append(make('small','',logs.length?'Round '+logs.length+' results':'Your first move'),make('p','',logs.at(-1)??'Your castle is on the right. Pick a gold star, then confirm your move. Reach the Crown for 4 points. Most points after seven rounds wins.'));
 if(logs.length>1){const details=make('details','');details.append(make('summary','','Earlier rounds'));logs.slice(0,-1).forEach((m,i)=>details.append(make('p','','Round '+(i+1)+' — '+m)));box.append(details)}
}
function ledger(){
 const g=session.game;
 const stock=session.stock?.human??[0,0,0];

 const earned=session.market;
 el('market').textContent=guilds?
  'Trade • Grain '+stock[0]+' · Timber '+stock[1]+' · Stone '+stock[2]+
  '. Each set sells for 2 gold, up to 12.'+(earned?' Last sale • You +'+earned.human.bonus+' gold, rival +'+earned.bot.bonus+'.':''):
  'Classic • Income at current borders +'+Math.min(4,supplied(g.cells,'human').size)+' gold per round, capped at 12. Try trade in New game.';
}
function finishScene(){
 if(!stop)return;
 stop();stop=null;
 el('stage').hidden=true;document.body.classList.toggle('playing',false);
 el('tiles').inert=false;el('move').inert=false;
 el('replay').textContent='Replay round '+logs.length;
 session=scene.after;history();ledger();
 pick(scene.next,scene.bid);
 for(const b of el('tiles').children)if(scene.changed.includes(b.dataset.id))b.classList.add('won');
 if(!paused)el('gold').animate([{transform:'translateY(7px)',opacity:.4},{transform:'none',opacity:1}],450);
}
function playScene(){
 if(stop){finishScene();return}
 if(!scene||paused||!scene.actions.length)return;
 scene.next=draft.tile?.id??null;scene.bid=draft.order?.bid;
 session=scene.before;ledger();pick(scene.order.target??null,scene.order.bid);
 el('stage').hidden=false;document.body.classList.toggle('playing',true);
 el('tiles').inert=true;el('move').inert=true;
 el('history').replaceChildren(make('small','','Round '+logs.length+' • Orders revealed'));
 el('replay').textContent='Skip animation';
 stop=showMarch(el('stage'),scene.actions,coords,finishScene);
}
el('replay').onclick=playScene;
el('go').onclick=()=>{
 if(stop)return;
 if(session.game.finished){setup(true);return}
 if(!draft.order)return;
 const order=draft.order,raw=playSolo(session,order);
 if(!raw.ok){el('hint').textContent=raw.reason;return}
 const result=settle(raw,guilds);
 const changed=result.state.game.cells.filter((c,i)=>c.owner!==session.game.cells[i].owner||c.fort!==session.game.cells[i].fort).map(c=>c.id);
 scene={before:session,after:result.state,actions:marches(session,result,order),order,changed};
 logs.push(report(session,result,order)+(guilds?' Trade included in income. Sold '+result.state.market.human.sets+(result.state.market.human.sets===1?' set for ':' sets for ')+result.state.market.human.bonus+' gold.':''));
 session=result.state;history();ledger();
 if(session.game.finished)pick(null);else suggest();
 el('replay').hidden=paused||!scene.actions.length;
 el('replay').textContent='Replay round '+logs.length;
 playScene();
};
el('suggest').onclick=suggest;el('hold').onclick=()=>pick(null);
function setup(start){
 finishScene();
 el('heading').textContent=start?'New campaign':'How to play';
 el('start').hidden=!start;const content=el('content');content.replaceChildren();
 if(start){
  const select=make('select','');select.id='profile';select.setAttribute('aria-label','Opponent');
  for(const [id,p] of Object.entries(PERSONALITIES))select.add(new Option(p.name,id,false,id===session.personality));
  const note=make('p','');select.onchange=()=>note.textContent=PERSONALITIES[select.value].description;select.onchange();
  const mode=make('select','');mode.id='mode';mode.setAttribute('aria-label','Economy');
  mode.add(new Option('Classic economy','classic',false,!guilds));mode.add(new Option('Trade economy','trade',false,guilds));
  content.append(select,note,mode,make('p','','Trade mode gives both kingdoms one good per connected farm (plains), forest and quarry each round. One grain, timber and stone automatically sell for 2 gold after income. Surplus goods carry over. Gold above 12 is lost. The AI uses its usual strategy.'),make('p','','Starting a match clears this temporary game. Refreshing also resets progress.'));
 }else for(const rule of ['Win by connecting the most points to HOME after seven rounds. A castle is safe and scores zero. The Crown scores four, other land one each.','Select a gold star to claim or attack. The dotted route leads home. Both players move together and spend their bids, even on a tie. The highest bid must beat defense.','D means defense. Owned land starts at 1, quarries at 2. Select your connected land to add a fort for 2 gold before attacks. Each fort adds 1 defense, up to two forts.','Crossed swords mark exposed land. CUT means disconnected. Earn 1 gold per round plus 1 per connected territory beyond HOME, up to 4 total. Your purse holds 12.','Hold to save gold. Suggestions favor the shortest path toward the Crown. Confirming any move ends your turn.'])content.append(make('p','',rule));
 el('modal').returnValue='';el('modal').showModal();
}
el('modal').onclose=()=>{if(el('modal').returnValue==='start'){guilds=el('mode').value==='trade';session=newSolo(el('profile').value);scene=null;logs=[];el('replay').hidden=true;history();ledger();suggest()}};
el('reset').onclick=()=>setup(true);el('rules').onclick=()=>setup(false);
history();ledger();suggest();
