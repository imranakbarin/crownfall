// Beginner guidance only. All suggestions are generated and checked against the real engine.
import {adjacent,orderCheck,score,supplied,publicGame} from './engine.js';
import {chooseOrder} from './ai.js';
const titleCase=s=>s[0].toUpperCase()+s.slice(1);
const distance=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));
const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
const lessons=[
 ['Claim your first territory','Your green HOME is protected. A tile marked YOU belongs to you; gold dots mark valid moves. Claim a neighboring tile. Each round you can make just one order.'],
 ['Build a supply line','Keep your new land connected to HOME through your own territories. Connected land earns gold and scores points.'],
 ['Go for the Crown','The central crown is worth 4 victory points if connected to your capital. Ordinary connected land is worth 1.'],
 ['Protect your gains','Fortifying a connected noncapital tile costs 2 gold and adds 1 defense (maximum 2 levels). Only spend a turn on defense when it helps protect valuable land.'],
 ['Attack wisely','Enemy land has defense 1, plus forts and 1 more if it is a quarry. A winning bid must exceed defense and be uniquely highest.'],
 ['Save or spend?','Both kingdoms spend their bids even when an attack fails. Holding costs nothing. You earn 1–4 gold after each round, capped at 12.'],
 ['Make your last move count','After this round, the kingdom with the most connected victory points wins. Equal scores tie. Gold alone earns no points.']
];
export function describeTarget(g,id,cell){
 if(!cell)return 'Select a tile on the map to see its owner, value and defenses.';
 if(cell.capital)return `${cell.capital===id?'Your capital':'Rival capital'} is protected. It is the start of its kingdom’s supply line.`;
 const own=cell.owner===id, pts=cell.terrain==='crown'?4:1, defense=cell.owner?1+cell.fort+(cell.terrain==='quarry'?1:0):0;
 if(own)return `${titleCase(cell.terrain)} · Your territory · ${supplied(g.cells,id).has(cell.id)?`connected to HOME, worth ${pts} VP`:'not connected to HOME, worth 0 VP'} · defense ${defense}.`;
 const source=supplied(g.cells,id);
 const reachable=g.cells.some(c=>source.has(c.id)&&adjacent(c,cell));
 return `${titleCase(cell.terrain)} · ${cell.owner?'Rival territory':'Neutral territory'} · defense ${defense} · ${pts} VP if supplied.${reachable?' You can claim this tile.':' Expand connected land toward it first.'}`;
}
export function lessonFor(g,id){
 if(g.finished)return {round:g.round,title:'Your training campaign is complete',tip:'You have practiced claiming territory, gold management, defense and Crown scoring. Try another AI personality or join a multiplayer room.',order:null};
 const [title,tip]=lessons[g.round-1]??lessons.at(-1), crown=g.cells.find(c=>c.terrain==='crown'), source=supplied(g.cells,id);
 const hold={kind:'hold',round:g.round};
 const plans=g.cells.map(cell=>{
   const defense=cell.owner?1+cell.fort+(cell.terrain==='quarry'?1:0):0;
   const bid=Math.max(1,defense+1);
   const order={kind:'claim',round:g.round,target:cell.id,bid};
   return {cell,order,defense};
 }).filter(p=>!orderCheck(g,id,p.order));
 const priority=p=> (p.cell.terrain==='crown'?100:0)+(p.cell.owner?10:0)-distance(p.cell,crown)*4-p.order.bid;
 plans.sort((a,b)=>priority(b)-priority(a)||byId(a.cell,b.cell));
 const forts=g.cells.map(cell=>({cell,order:{kind:'fort',round:g.round,target:cell.id}})).filter(p=>!orderCheck(g,id,p.order));
 // A threatened supply bridge is worth saving; otherwise expansion is usually more useful.
 const rivalSupply=new Set();for(const rival of Object.keys(g.treasury).filter(x=>x!==id))for(const t of supplied(g.cells,rival))rivalSupply.add(t);
 const threats=cell=>g.cells.some(c=>rivalSupply.has(c.id)&&adjacent(c,cell));
 const loss=cell=>{const cut=supplied(g.cells.map(c=>c.id===cell.id?{...c,owner:null}:c),id);return g.cells.reduce((n,c)=>n+(!c.capital&&source.has(c.id)&&!cut.has(c.id)?(c.terrain==='crown'?4:1):0),0)};
 const fort=forts.filter(p=>threats(p.cell)).sort((a,b)=>loss(b.cell)-loss(a.cell)||byId(a.cell,b.cell))[0];
 if(g.round===4&&fort&&loss(fort.cell)>=2)return {round:g.round,title,tip,order:fort.order,suggestion:`Fortify your ${titleCase(fort.cell.terrain)} at (${fort.cell.id}) for 2 gold. Losing it could disconnect ${loss(fort.cell)} VP of territory. A fort helps but does not guarantee safety.`};
 // The opening lesson teaches cheap neutral expansion. Later use the same public-state
 // heuristic as a strategic opponent; its recommendations remain optional and fallible.
 const advised=g.round>=3?chooseOrder(publicGame(g),id,"strategist"):null;
 if(advised?.kind==='fort'){
  const cell=g.cells.find(c=>c.id===advised.target);
  return {round:g.round,title,tip,order:advised,suggestion:`Fortify your ${titleCase(cell.terrain)} (${cell.id}) for 2 gold. This adds 1 defense before attacks resolve; it can help protect your connected land.`};
 }
 if(advised?.kind==='hold')return {round:g.round,title,tip,order:hold,suggestion:'Hold this round to preserve your gold instead of risking it on an attack. Holding does not prevent attacks on your territory.'};
 const best=advised?.kind==='claim'?{cell:g.cells.find(c=>c.id===advised.target),order:advised,defense:plans.find(p=>p.cell.id===advised.target)?.defense??0}:plans[0];
 if(!best)return {round:g.round,title,tip,order:hold,suggestion:'Hold this round. No reachable tile has an affordable bid above its current defense. You preserve gold and earn income.'};
 const {cell,order,defense}=best;
 return {round:g.round,title,tip,order,suggestion:`${cell.owner?'Attack':'Claim'} ${titleCase(cell.terrain)} (${cell.id}) for ${order.bid} gold. ${cell.terrain==='crown'?'It is worth 4 VP if supplied.':cell.owner?`Current defense is ${defense}.`:'It expands your connected land toward the Crown.'} A rival bid or new fort may still block you.`};
}
export function explainRound(before,after,id,order){
 const batch=after.log.at(-1), events=batch.events, capture=events.find(e=>e.kind==='capture'&&e.player===id&&e.target===order.target), blocked=events.find(e=>e.kind==='blocked'&&e.target===order.target);
 let outcome=order.kind==='hold'?'You held position and spent nothing.':order.kind==='fort'?'You spent 2 gold to fortify your tile before attacks resolved.':capture?`You captured ${order.target} for ${order.bid} gold; your bid beat defense ${capture.defense}.`:blocked?`Your ${order.bid}-gold bid failed because ${blocked.tied?'the highest bids tied':'the winning bid did not beat defense '+blocked.defense}. You still spent your bid.`:`The rival captured the target; your ${order.bid} gold was still spent.`;
 if(order.kind==='fort'&&after.cells.find(c=>c.id===order.target)?.owner!==id)outcome+=' The fortified tile was captured anyway.';
 const spent=order.kind==='claim'?order.bid:order.kind==='fort'?2:0, income=after.treasury[id]-(before.treasury[id]-spent), oldScore=score(before,id), newScore=score(after,id);
 const connected=supplied(after.cells,id), isolated=after.cells.filter(c=>c.owner===id&&!connected.has(c.id));
 if(isolated.length)outcome+=` ${isolated.length} of your tiles are disconnected from HOME, so they earn no VP or income.`;
 return `Round ${batch.round}: ${outcome} You received ${income} gold (after the cap), now have ${after.treasury[id]} gold and ${newScore} VP (${newScore-oldScore>=0?'+':''}${newScore-oldScore}).`;
}
