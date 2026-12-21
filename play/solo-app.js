import {newSolo, playSolo, projectSolo} from "./solo.js";
import {PERSONALITIES} from "./ai.js";
import {score} from "./engine.js";
import {mountBoard,renderBoard,setBoardDraft} from "./board.js?v=terrain-v1";
import {lessonFor,describeTarget,explainRound} from "./tutorial.js?v=terrain-v1";

const $=id=>document.getElementById(id);
let session=null,lastOrder=null,guided=false,lesson=null,lastFeedback="";
function renderGuide(g){
 $("guide").hidden=!guided;if(!guided)return;
 $("lessonProgress").textContent=g.finished?"Training complete":`Lesson ${g.round} of ${g.maxRounds}`;
 $("lessonTitle").textContent=lesson.title;$("lessonTip").textContent=lesson.tip;
 $("lessonFeedback").hidden=!lastFeedback;$("lessonFeedback").textContent=lastFeedback;
 $("suggestionBox").hidden=!lesson.order;$("skipGuide").hidden=g.finished;
 $("suggestionText").textContent=lesson.suggestion??"";
}
function describeDraft(g,order,cell,reason){
 $("targetExplain").textContent=order.kind==="hold"?"Keep your current territory and save gold.":describeTarget(g,"human",cell);
 if(g.finished||reason){$("draftExplain").textContent="";return}
 const cost=order.kind==="claim"?order.bid:order.kind==="fort"?2:0;
 let outcome="";
 if(order.kind==="claim"&&cell){const defense=cell.owner?1+cell.fort+(cell.terrain==="quarry"?1:0):0;outcome=order.bid<=defense?` Your bid does not exceed current defense (${defense}), so it cannot capture this tile.`:` Your bid beats current defense (${defense}); a competing bid or new fort can still block it.`;}
 $("draftExplain").textContent=`Cost: ${cost} gold. Remaining before income: ${g.treasury.human-cost}.${outcome}`;
}
function render(){
  $("setup").hidden=!!session;$("soloInfo").hidden=!session;
  if(!session){renderBoard({game:null},null,false);return}
  const p=PERSONALITIES[session.personality],g=session.game;
  $("opponent").textContent=p.name;$("opponentDescription").textContent=p.description;
  lesson=guided?lessonFor(g,"human"):null;
  renderBoard(projectSolo(session),"human",!g.finished,{legalHints:true,recommendedTarget:lesson?.order?.target,onDraft:(order,cell,reason)=>describeDraft(g,order,cell,reason)});
  renderGuide(g);
  $("lockedCount").textContent=g.finished?"Complete":"Ready for your order";
  $("orderReason").textContent=g.finished?"Campaign completed.":$("orderReason").textContent;
  $("botReveal").textContent=lastOrder? p.name+" chose "+(lastOrder.kind==="hold"?"to hold.":lastOrder.kind==="fort"?"to fortify "+lastOrder.target+".":"to claim "+lastOrder.target+" with "+lastOrder.bid+" gold."):"Opponent's order is revealed only after resolution.";
  if(g.finished){
    const human=score(g,"human"), bot=score(g,"bot");
    $("result").textContent=(human>bot?"Victory!":human<bot?"Defeat.":"Draw.")+" Final score: "+human+" – "+bot+".";
  }else $("result").textContent="Round "+g.round+": choose your order. Both orders resolve together.";
}
function start(withGuide){
  const selected=document.querySelector('input[name="personality"]:checked');
  if(!selected)return;
  session=newSolo(selected.value);lastOrder=null;guided=withGuide;lastFeedback="";
  $("orderKind").value="claim";$("bid").value="1";$("soloError").textContent="";
  render();if(guided)$("useSuggestion").focus();else $("board").querySelector("button")?.focus();
}
$("begin").onclick=()=>start(false);$("beginGuide").onclick=()=>start(true);
$("useSuggestion").onclick=()=>{if(lesson?.order&&setBoardDraft(lesson.order))$("lockOrder").focus();};
$("skipGuide").onclick=()=>{guided=false;lesson=null;render();$("orderKind").focus();};
$("restart").onclick=()=>{
  if(!session.game.finished&&!window.confirm("End this practice match and choose a new opponent?"))return;
  session=null;lastOrder=null;lesson=null;guided=false;lastFeedback="";$("soloError").textContent="";render();$("beginGuide").focus();
};
mountBoard(order=>{
  if(!session)return;
  const before=session.game,result=playSolo(session,order);
  if(!result.ok){$("soloError").textContent=result.reason;return}
  session=result.state;lastOrder=result.botOrder;lastFeedback=explainRound(before,session.game,"human",order);$("soloError").textContent="";render();
  if(guided)$("lessonTitle").focus();
});
if(window.location?.hash==="#learn")window.location.replace("./training.html");else if(window.location?.hash==="#coach")start(true);else render();
