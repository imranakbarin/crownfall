// Frontier AI v1: deterministic, public-state-only, single-round scenario search.
// Not a rules module: all candidate orders and hypothetical outcomes use the engine.
import { adjacent, supplied, score, orderCheck, resolveRound } from "./engine.js";

export const AI_VERSION = "frontier-ai-1";
export const PERSONALITIES = Object.freeze({
  conqueror: Object.freeze({name:"The Conqueror", description:"Expands quickly and pressures rival territory.", own:12, deny:10, gold:2, progress:9, defense:1, risk:1, stalemate:42}),
  guardian: Object.freeze({name:"The Guardian", description:"Protects supply routes and invests in defensible territory.", own:12, deny:5, gold:4, progress:4, defense:7, risk:3, stalemate:70}),
  strategist: Object.freeze({name:"The Strategist", description:"Balances the Crown, economy and supply-line disruption.", own:14, deny:9, gold:3, progress:7, defense:3, risk:2, stalemate:56}),
});
const compare=(a,b)=>a<b?-1:a>b?1:0;
const distance=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));
// Whitelist public fields; neither locked orders nor private state can influence the policy.
function boardState(view){
  return {round:view.round,maxRounds:view.maxRounds,finished:view.finished,cells:view.cells,treasury:view.treasury,orders:{},log:[]};
}
export function legalOrders(view,id){
  const g=boardState(view), round=g.round;
  const candidates=[{kind:"hold",round}];
  for(const c of [...g.cells].sort((a,b)=>compare(a.id,b.id))){
    candidates.push({kind:"fort",round,target:c.id});
    for(let bid=1;bid<=Math.min(5,g.treasury[id]??0);bid++) candidates.push({kind:"claim",round,target:c.id,bid});
  }
  return candidates.filter(o=>!orderCheck(g,id,o));
}
function frontier(cells,id){
  const supply=supplied(cells,id);
  const owned=cells.filter(c=>supply.has(c.id));
  return new Set(cells.filter(c=>!c.capital&&c.owner!==id&&owned.some(a=>adjacent(a,c))).map(c=>c.id));
}
function stats(g,id,opponent){
  const cells=g.cells, supply=supplied(cells,id), owned=cells.filter(c=>supply.has(c.id));
  const crown=cells.find(c=>c.terrain==="crown");
  const threats=frontier(cells,opponent);
  let defense=0;
  for(const cell of owned){
    if(cell.capital||!threats.has(cell.id))continue;
    const cut=supplied(cells.map(c=>c.id===cell.id?{...c,owner:null}:c),id);
    const lost=owned.filter(c=>!c.capital&&!cut.has(c.id)).reduce((n,c)=>n+(c.terrain==="crown"?4:1),0);
    // Forts on exposed supply bridges are more valuable; being exposed is costly.
    defense -= lost*Math.max(0,4-cell.fort-(cell.terrain==="quarry"?1:0));
  }
  return {points:score(g,id),gold:g.treasury[id],progress:3-Math.min(3,...owned.map(c=>distance(c,crown))),defense};
}
function value(g,id,opponent,p){
  const self=stats(g,id,opponent), rival=stats(g,opponent,id);
  return p.own*self.points-p.deny*rival.points+
    (g.finished?0:p.gold*self.gold+p.progress*self.progress+p.defense*self.defense);
}
function simulate(g,id,own,rival,other){
  return resolveRound({...g,orders:{[id]:own,[rival]:other}});
}
function actionKey(o){return [o.kind,o.target??"",String(o.bid??0)].join(":")}
function cost(o){return o.kind==="claim"?o.bid:o.kind==="fort"?2:0}
function tieBreak(a,b){return cost(a)-cost(b)||compare(actionKey(a),actionKey(b))}
function tiedStreak(view,target){
  if(!target)return 0;
  let n=0;
  for(let i=(view.log?.length??0)-1;i>=0;i--){
    if(!view.log[i].events.some(e=>e.kind==="blocked"&&e.target===target&&e.tied))break;
    n++;
  }
  return n;
}
function plausibleResponses(g,id,rival){
  const hold={kind:"hold",round:g.round}, candidates=legalOrders(g,rival);
  // Rank target intentions against a hypothetical hold, not the human's actual order.
  const model=PERSONALITIES.strategist;
  const ranked=candidates.filter(o=>o.kind!=="hold").map(order=>({
    order,utility:value(simulate(g,id,hold,rival,order),rival,id,model),
  })).sort((a,b)=>b.utility-a.utility||tieBreak(a.order,b.order));
  const result=[{order:hold,weight:2}], targets=new Set();
  for(const {order} of ranked){
    const key=order.kind+":"+order.target;
    if(targets.has(key))continue;
    targets.add(key);
    result.push({order,weight:2});
    if(order.kind==="claim"){
      const strongest=candidates.filter(o=>o.kind==="claim"&&o.target===order.target).at(-1);
      if(strongest&&strongest.bid!==order.bid)result.push({order:strongest,weight:1});
    }
    if(targets.size===3)break;
  }
  return result;
}
export function chooseOrder(view,id,personality="strategist"){
  if(!Object.hasOwn(PERSONALITIES,personality))throw new Error("Unknown AI personality");
  const g=boardState(view), others=Object.keys(g.treasury).filter(p=>p!==id);
  if(g.finished||others.length!==1||!Object.hasOwn(g.treasury,id))return null;
  const rival=others[0], p=PERSONALITIES[personality], scenarios=plausibleResponses(g,id,rival);
  let best=null,bestValue=-Infinity;
  for(const order of legalOrders(g,id)){
    let total=0,worst=Infinity,weights=0;
    for(const s of scenarios){
      const v=value(simulate(g,id,order,rival,s.order),id,rival,p);
      total+=v*s.weight;weights+=s.weight;worst=Math.min(worst,v);
    }
    // Weighted mean plus downside protection, compared as integers.
    const repeatedTie=order.kind==="claim"?tiedStreak(view,order.target):0;
    // Public chronicle only: repeated equal bids are a signal to seek alternatives.
    // There is no rule change or random bonus; the penalty affects choice only.
    const utility=total+p.risk*worst*weights-p.stalemate*repeatedTie*weights;
    if(utility>bestValue||(utility===bestValue&&tieBreak(order,best)<0)){best=order;bestValue=utility}
  }
  return best;
}
