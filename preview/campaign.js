import {adjacent,supplied} from '../play/engine.js';
export const resources=['plains','forest','quarry'];
export function trade(g,id,old=[0,0,0]){
 const connected=supplied(g.cells,id);
 const harvest=resources.map(t=>g.cells.filter(c=>connected.has(c.id)&&c.terrain===t).length);
 const inventory=old.map((n,i)=>n+harvest[i]);
 const sets=Math.min(...inventory);
 return {harvest,sets,stock:inventory.map(n=>n-sets),bonus:Math.min(sets*2,12-g.treasury[id])};
}
export function settle(result,enabled){
 if(!enabled)return result;
 const {state}=result,game=state.game,treasury={...game.treasury},stock={},market={};
 for(const id of ['human','bot']){
  const payout=trade(game,id,state.stock?.[id]);
  treasury[id]+=payout.bonus;stock[id]=payout.stock;market[id]=payout;
 }
 return {...result,state:{...state,game:{...game,treasury},stock,market}};
}
export function marches(before,result,order){
 const cells=before.game.cells,events=result.state.game.log.at(-1).events;
 return [order,result.botOrder].flatMap((o,i)=>{
  if(o.kind==='hold')return [];
  const id=i?'bot':'human',connected=supplied(cells,id);
  const to=cells.find(c=>c.id===o.target);
  const from=o.kind==='fort'?to:cells.find(c=>connected.has(c.id)&&adjacent(c,to));
  const event=events.find(e=>e.target===to.id&&e.kind!=='fort');
  const won=o.kind==='fort'?event?.kind!=='capture':event?.player===id;
  return [{id,from,to,won,kind:o.kind,bid:o.bid??2,tie:!!event?.tied,defense:event?.defense}];
 });
}
