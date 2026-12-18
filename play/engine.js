export function boardFor(players){
 const starts=[[3,0],[0,3],[-3,3],[-3,0],[0,-3],[3,-3]];
 const seats={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5]}[players.length];
 const cells=[];for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=3){
  const index=starts.findIndex(([a,b])=>a===q&&b===r), seat=seats.indexOf(index), owner=seat>=0?players[seat].id:null;
  const terrain=owner?"capital":q===0&&r===0?"crown":((Math.abs(q-r)+Math.abs(q+r))%3===0?"quarry":Math.abs(q+r)%2===0?"forest":"plains");
  cells.push({id:q+","+r,q,r,terrain,owner,capital:owner,fort:0});
 }return cells;
}

export function adjacent(a,b){const q=a.q-b.q,r=a.r-b.r;return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))===1}

export function supplied(cells,id){const start=cells.find(c=>c.capital===id);if(!start)return new Set();const seen=new Set([start.id]),queue=[start];while(queue.length){const a=queue.shift();for(const b of cells)if(b.owner===id&&!seen.has(b.id)&&adjacent(a,b)){seen.add(b.id);queue.push(b)}}return seen}

export function newGame(players){return {round:1,maxRounds:7,cells:boardFor(players),treasury:Object.fromEntries(players.map(p=>[p.id,4])),orders:{},log:[],finished:false}}

export function orderCheck(g,id,o){if(g.finished||!Object.hasOwn(g.treasury,id)||Object.hasOwn(g.orders,id)||!o||o.round!==g.round)return "Round closed, stale, or already locked";
 if(o.kind==="hold")return null;
 const tile=g.cells.find(c=>c.id===o.target),supply=supplied(g.cells,id);
 if(!tile)return "Unknown territory";
 if(o.kind==="fort"){if(tile.owner!==id||!supply.has(tile.id)||tile.capital||tile.fort>=2||g.treasury[id]<2)return "Fort requires supplied noncapital territory, 2 gold and room for improvement";return null}
 if(o.kind!=="claim"||!Number.isSafeInteger(o.bid)||o.bid<1||o.bid>3||o.bid>g.treasury[id])return "Choose an affordable commitment of 1–3 gold";
 if(tile.capital||tile.owner===id||!g.cells.some(c=>supply.has(c.id)&&adjacent(c,tile)))return "Target must border supplied territory and cannot be a capital or own tile";
 return null;
}

export function resolveRound(g){const before=g.cells,after=before.map(c=>({...c})),notes=[];
 const ids=Object.keys(g.treasury).sort(), money={...g.treasury};
 for(const id of ids){const o=g.orders[id];if(o?.kind==="claim")money[id]-=o.bid;if(o?.kind==="fort"){money[id]-=2;const t=after.find(c=>c.id===o.target);t.fort++;notes.push({kind:"fort",player:id,target:t.id})}}
 for(const cell of after){const old=before.find(c=>c.id===cell.id),claims=ids.filter(id=>g.orders[id]?.kind==="claim"&&g.orders[id].target===cell.id).map(id=>({id,bid:g.orders[id].bid}));if(!claims.length)continue;
 const defense=old.owner?1+cell.fort+(old.terrain==="quarry"?1:0):0, top=Math.max(...claims.map(c=>c.bid)),winners=claims.filter(c=>c.bid===top);
 if(winners.length===1&&top>defense){cell.owner=winners[0].id;cell.fort=0;notes.push({kind:"capture",player:cell.owner,target:cell.id,previous:old.owner,bid:top,defense})}else notes.push({kind:"blocked",target:cell.id,bid:top,defense,tied:winners.length>1});
 }
 for(const id of ids){const n=supplied(after,id).size;money[id]=Math.min(12,money[id]+1+Math.min(3,Math.max(0,n-1)))}
 return {...g,cells:after,treasury:money,orders:{},log:[...g.log,{round:g.round,events:notes}],finished:g.round>=g.maxRounds,round:g.round>=g.maxRounds?g.round:g.round+1};
}

export function score(g,id){const supply=supplied(g.cells,id);return g.cells.reduce((n,c)=>n+(supply.has(c.id)&&!c.capital?(c.terrain==="crown"?4:1):0),0)}

export function gameAction(g,id,o){const reason=orderCheck(g,id,o);if(reason)return {ok:false,reason};const clean=o.kind==="hold"?{kind:"hold",round:g.round}:o.kind==="fort"?{kind:"fort",round:g.round,target:o.target}:{kind:"claim",round:g.round,target:o.target,bid:o.bid};let next={...g,orders:{...g.orders,[id]:clean}};if(Object.keys(next.orders).length===Object.keys(g.treasury).length)next=resolveRound(next);return {ok:true,game:next}}

export function publicGame(g){const {orders,...rest}=g;return {...rest,locked:Object.keys(orders).sort()}}
