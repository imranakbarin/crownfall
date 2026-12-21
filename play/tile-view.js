// Read-only visual semantics. All ownership, supply, and values come from the confirmed engine snapshot.
import {supplied,adjacent} from './engine.js';
export const terrainLabel=Object.freeze({capital:'Capital',crown:'Crown',quarry:'Quarry',forest:'Forest',plains:'Plains'});
export function readTiles(g,players,me){
 const connected=new Map(players.map(p=>[p.id,supplied(g.cells,p.id)])),mine=connected.get(me)??new Set();
 return g.cells.map(c=>{
  const seat=players.findIndex(p=>p.id===c.owner),owner=c.owner??null,own=owner===me,capital=!!c.capital;
  const supply=owner===null?'neutral':connected.get(owner)?.has(c.id)?'connected':'cut';
  const potentialPoints=capital?0:c.terrain==='crown'?4:1,points=supply==='connected'?potentialPoints:0;
  const defense=capital?null:owner?1+c.fort+(c.terrain==='quarry'?1:0):0;
  const ownerLabel=owner===null?'':own?'YOU':`P${seat+1}`;
  const occupant=owner===null?'neutral':own?'your kingdom':players[seat]?.name??'rival kingdom';
  const reachable=!capital&&!own&&g.cells.some(a=>mine.has(a.id)&&adjacent(a,c));
  const detail=capital?'HOME':c.terrain==='crown'?'CROWN · 4 VP':terrainLabel[c.terrain].toUpperCase();
  const condition=capital?'protected capital':owner===null?`${potentialPoints} VP if claimed and connected; defense 0`:`${supply==='connected'?'connected to capital':'disconnected from capital'}; ${points} VP; defense ${defense}${c.fort?`; fort level ${c.fort}`:''}`;
  const description=capital?`${own?'Your':'Rival'} capital is protected. Territory must connect to its capital for income and points.`:owner===null?`Neutral ${terrainLabel[c.terrain].toLowerCase()} · Defense 0 · ${potentialPoints} VP if claimed and connected.${reachable?' Borders your connected land.':' Expand a connected route toward this tile.'}`:`${occupant} · ${supply==='connected'?'Connected':'Disconnected (no income)'} · ${points} VP · Defense ${defense}${c.fort?` · Fort level ${c.fort}`:''}.`;
  return {id:c.id,terrain:c.terrain,seat,owner,own,ownerLabel,supply,protected:capital,fort:c.fort,defense,points,potentialPoints,detail,description,ariaLabel:`${terrainLabel[c.terrain]} ${c.id}, ${occupant}, ${condition}`};
 });
}
