import {newSolo, playSolo, projectSolo} from "./solo.js";
import {PERSONALITIES} from "./ai.js";
import {score} from "./engine.js";
import {mountBoard,renderBoard} from "./board.js";

const $=id=>document.getElementById(id);
let session=null,lastOrder=null;
function render(){
  $("setup").hidden=!!session;$("soloInfo").hidden=!session;
  if(!session){renderBoard({game:null},null,false);return}
  const p=PERSONALITIES[session.personality], g=session.game;
  $("opponent").textContent=p.name;$("opponentDescription").textContent=p.description;
  renderBoard(projectSolo(session),"human",!g.finished);
  $("lockedCount").textContent=g.finished?"Complete":"Ready for your order";
  $("orderReason").textContent=g.finished?"Campaign completed.":$("orderReason").textContent;
  $("botReveal").textContent=lastOrder? p.name+" chose "+(lastOrder.kind==="hold"?"to hold.":lastOrder.kind==="fort"?"to fortify "+lastOrder.target+".":"to claim "+lastOrder.target+" with "+lastOrder.bid+" gold."):"Opponent's order is revealed only after resolution.";
  if(g.finished){
    const human=score(g,"human"), bot=score(g,"bot");
    $("result").textContent=(human>bot?"Victory!":human<bot?"Defeat.":"Draw.")+" Final score: "+human+" – "+bot+".";
  }else $("result").textContent="Round "+g.round+": choose your order. Both orders resolve together.";
}
$("begin").onclick=()=>{
  const selected=document.querySelector('input[name="personality"]:checked');
  if(!selected)return;
  session=newSolo(selected.value);lastOrder=null;
  $("orderKind").value="claim";$("bid").value="1";$("soloError").textContent="";
  render();$("board").querySelector("button")?.focus();
};
$("restart").onclick=()=>{
  if(!session.game.finished&&!window.confirm("End this practice match and choose a new opponent?"))return;
  session=null;lastOrder=null;$("soloError").textContent="";render();$("begin").focus();
};
mountBoard(order=>{
  if(!session)return;
  const result=playSolo(session,order);
  if(!result.ok){$("soloError").textContent=result.reason;return}
  session=result.state;lastOrder=result.botOrder;$("soloError").textContent="";render();
});
render();
