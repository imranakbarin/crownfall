import {supplied,score,orderCheck} from "./engine.js";
const $=id=>document.getElementById(id);
const colors=["#8fb58a","#d1a16b","#a2b7db","#c98e94","#b8a0d2","#d0c481"];
const terrainLabel={capital:"Capital",crown:"Crown",quarry:"Quarry",forest:"Forest",plains:"Plains"};
const terrainIcon={capital:"♜",crown:"♛",quarry:"▲",forest:"♠",plains:"·"};
let selected=null,lastRound=null,current=null,listener=null;
export function mountBoard(onOrder){listener=onOrder; $("orderKind").onchange=renderControls;$("bid").onchange=renderControls;$("lockOrder").onclick=()=>{if(current&&listener){const o=draftOrder();if(o&&!orderCheck(checkGame(),current.me,o))listener(o)}}}
function draftOrder(){if(!current)return null;const kind=$("orderKind").value;return {round:current.room.game.round,kind,...(kind==="hold"?{}:{target:selected}),...(kind==="claim"?{bid:Number($("bid").value)}:{})}}
function checkGame(){const g=current.room.game;return {...g,orders:Object.fromEntries(g.locked.map(id=>[id,true]))}}
export function setBoardDraft(order){
 if(!current||!current.can||orderCheck(checkGame(),current.me,order))return false;
 $("orderKind").value=order.kind; if(order.kind==="claim")$("bid").value=String(order.bid);
 selected=order.target??null;renderBoard(current.room,current.me,current.can,current.options);return true;
}
function renderControls(){
 if(!current)return;
 const {room,me,can}=current,g=room.game,locked=g.locked.includes(me);
 $("bidWrap").hidden=$("orderKind").value!=="claim";
 const cell=g.cells.find(c=>c.id===selected),kind=$("orderKind").value;
 $("target").textContent=kind==="hold"?"Hold position":cell?terrainLabel[cell.terrain]+" ("+cell.id+")":"Choose a territory";
 const reason=orderCheck(checkGame(),me,draftOrder());
 $("orderReason").textContent=g.finished?"Campaign completed.":locked?"Order locked. Waiting for other players.":!can?"Connection or confirmation pending.":(current.options.legalHints&&!cell&&kind!=="hold"?"Select a tile or use the suggested move.":reason)||"Legal order. Lock when ready.";
 $("lockOrder").disabled=!can||!!reason||locked||g.finished;
 $("orderKind").disabled=locked||g.finished||!can;$("bid").disabled=locked||g.finished||!can;
 if(current.options.legalHints){
  for(const b of $("board").children){
   const target=b.dataset.cell,o={round:g.round,kind,target,...(kind==="claim"?{bid:Number($("bid").value)}:{})};
   const legal=can&&kind!=="hold"&&!orderCheck(checkGame(),me,o);
   b.className=b.className.replace(/ (legal-target|recommended-target)/g,"")+(legal?" legal-target":"")+(legal&&target===current.options.recommendedTarget?" recommended-target":"");
  }
 }
 current.options.onDraft?.(draftOrder(),cell,reason);
}
export function renderBoard(room,me,can,options={}){
 const g=room.game; $("boardPanel").hidden=!g;if(!g){current=null;selected=null;lastRound=null;return}
 if(g.round!==lastRound){selected=null;lastRound=g.round}
 current={room,me,can,options};
 $("round").textContent=g.finished?"Campaign complete":"Round "+g.round+" / "+g.maxRounds;
 $("gold").textContent=String(g.treasury[me]??0);$("lockedCount").textContent=g.locked.length+" / "+room.players.length+" orders locked";
 const supply=supplied(g.cells,me),board=$("board"),oldFocus=board.contains(document.activeElement)?document.activeElement.dataset.cell:null;
 board.replaceChildren();
 for(const c of g.cells){
  const b=document.createElement("button"),seat=room.players.findIndex(p=>p.id===c.owner);
  b.type="button";b.className="hex "+c.terrain+(selected===c.id?" selected":"")+(supply.has(c.id)?" supplied":"");
  b.dataset.cell=c.id;b.style.left=(50+(c.q+c.r/2)*13.7)+"%";b.style.top=(50+c.r*13)+"%";
  b.style.setProperty("--owner",seat<0?"#7d8874":colors[seat]);b.setAttribute("aria-pressed",String(selected===c.id));
  b.setAttribute("aria-label",terrainLabel[c.terrain]+" "+c.id+", "+(seat<0?"neutral":room.players[seat].name)+", fort "+c.fort+(supply.has(c.id)?", supplied":""));
  const icon=document.createElement("span");icon.className="tile-icon";icon.textContent=terrainIcon[c.terrain];
  const detail=document.createElement("span");detail.className="tile-detail";detail.textContent=c.fort?"FORT "+c.fort:c.capital?"HOME":c.terrain==="crown"?"CROWN":seat<0?"":String(seat+1);
  b.append(icon,detail);b.onclick=()=>{selected=c.id;renderBoard(room,me,can,options)};board.append(b);
 }
 if(oldFocus){[...board.children].find(b=>b.dataset.cell===oldFocus)?.focus({preventScroll:true})}
 const ranks=$("ranks");ranks.replaceChildren();
 const rows=room.players.map((p,i)=>({p,i,score:score(g,p.id)})).sort((a,b)=>b.score-a.score||a.i-b.i);
 for(const {p,i,score:points} of rows){const item=document.createElement("div");item.className="rank";const dot=document.createElement("span");dot.className="swatch";dot.style.background=colors[i];const label=document.createElement("span");label.textContent=p.name+(p.id===me?" (you)":"")+(g.finished?"":g.locked.includes(p.id)?" · Locked":" · Planning");const val=document.createElement("strong");val.textContent=points+" VP";item.append(dot,label,val);ranks.append(item)}
 const recent=$("history");recent.replaceChildren();
 const batch=g.log.at(-1);if(!batch)recent.textContent="No resolved rounds yet.";else{
 const title=document.createElement("strong");title.textContent="Round "+batch.round+" resolved";recent.append(title);
 for(const e of batch.events){const p=document.createElement("p"),name=room.players.find(x=>x.id===e.player)?.name||"Player";p.textContent=e.kind==="capture"?name+" captured "+e.target+" (commitment "+e.bid+")":e.kind==="fort"?name+" fortified "+e.target:"Attack on "+e.target+" blocked"+(e.tied?" by tied bids":" by defense");recent.append(p)}
 if(!batch.events.length){const p=document.createElement("p");p.textContent="No territory changes.";recent.append(p)}
 }
 renderControls();
}
