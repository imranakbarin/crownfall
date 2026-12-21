import {adjacent,orderCheck,score,supplied} from '../play/engine.js';
import {readTiles,terrainLabel} from '../play/tile-view.js';
export function plan(s,id,bid){
 const g=s.game,tiles=readTiles(g,s.players,'human'),tile=tiles.find(t=>t.id===id);
 const blank={tiles,tile,route:[],order:null};
 if(g.finished)return {...blank,message:'The campaign has ended.'};
 if(!tile)return {...blank,order:{kind:'hold',round:g.round},message:'Keep your gold and collect income. Your rival can still move.'};
 if(tile.protected)return {...blank,message:tile.own?'Your castle is safe. Pick a glowing neighbor to expand.':'Castles cannot be captured. Take the land around it instead.'};
 const home=g.cells.find(c=>c.capital==='human'),end=g.cells.find(c=>c.id===id);
 const paths=new Map([[home.id,[home.id]]]),queue=[home];
 for(const a of queue)for(const b of g.cells){
  if(!paths.has(b.id)&&adjacent(a,b)&&(b.owner==='human'||b===end)){
   paths.set(b.id,[...paths.get(a.id),b.id]);if(b!==end)queue.push(b);
  }
 }
 const route=paths.get(id);
 if(!route||tile.own&&tile.supply==='cut')return {...blank,message:tile.own?'Reconnect this land to your castle before building a fort.':'Too far away. Claim a glowing tile next to your connected land first.'};
 const min=tile.defense+1,max=Math.min(5,g.treasury.human);
 const order=tile.own?{kind:'fort',target:id,round:g.round}:{kind:'claim',target:id,round:g.round,bid:bid??min};
 if(orderCheck(g,'human',order)||!tile.own&&order.bid<min)return {...blank,message:tile.fort===2&&tile.own?'This fort is fully upgraded.':('You need '+(tile.own?2:min)+' gold for this move. Try another tile or hold.')};
 const contested=g.cells.some(c=>adjacent(c,end)&&supplied(g.cells,'bot').has(c.id));
 const message=tile.own?'Raise defense from '+tile.defense+' to '+(tile.defense+1)+' before attacks resolve.':tile.owner?'Beat defense '+tile.defense+'. Your rival could build a fort this round.':contested?'Both kingdoms can reach this tile. Highest bid wins. A tie leaves it unclaimed.':'Only you can reach this tile this round. One gold is enough.';
 return {tiles,tile,route,order,min,max,message,contested};
}
export function report(s,r,o){
 const g=s.game,h=r.state.game,b=r.botOrder,events=h.log.at(-1).events;
 const name=x=>terrainLabel[g.cells.find(c=>c.id===x.target)?.terrain]?.toLowerCase();
 const describe=(x,who)=>{
  if(x.kind==='hold')return who+' held position.';
  const e=events.find(e=>e.target===x.target&&e.kind!=='fort');
  if(x.kind==='fort')return who+' fortified the '+name(x)+' for 2 gold'+(e?.kind==='capture'?' but lost it.':e?' and blocked the attack.':'.');
  const won=e.player===(x===o?'human':'bot');
  return who+(won?' took the ':' lost the bid for the ')+name(x)+' ('+x.bid+' gold)'+(won?' against defense '+e.defense:e.tied?' because bids tied':e.kind==='blocked'?' against defense '+e.defense:' to a higher bid')+'.';
 };
 const cost=o.kind==='claim'?o.bid:o.kind==='fort'?2:0,start=g.treasury.human,end=h.treasury.human;
 const change=score(h,'human')-score(g,'human');
 return [describe(o,'You'),describe(b,'Your rival'),'Gold '+start+' − '+cost+' + '+(end-start+cost)+' = '+end+'. Points '+(change>=0?'+':'')+change+'.'].join(' ');
}
