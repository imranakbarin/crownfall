import {createTraining,trainingLesson,applyTraining,TRAINING_PLAYERS} from './training.js';
import {readTiles,terrainLabel} from './tile-view.js';
import {score} from './engine.js';
const $=id=>document.getElementById(id);
const CORNER=new Set(['3,0','2,0','2,1','3,-1']);
const color=t=>t.own?'#a5cf98':t.owner?'#d9aa72':'#777e5c';
let state=createTraining(),selected=null,bid=1;
function tilePart(button,cls,text){const el=document.createElement('span');el.className=cls;el.textContent=text;el.setAttribute('aria-hidden','true');button.append(el)}
function drawMap(l){
 const g=state.game,tiles=readTiles(g,TRAINING_PLAYERS,'you'),board=$('trainingBoard');
 board.className=`board training-board ${l.view==='corner'?'corner':'whole'}`;board.replaceChildren();
 for(let i=0;i<g.cells.length;i++){
  const c=g.cells[i],t=tiles[i];if(l.view==='corner'&&!CORNER.has(c.id))continue;
  const target=c.id===l.target,b=document.createElement('button'),dim=l.view==='whole'&&!target&&!t.owner&&c.terrain!=='crown'&&state.step!=='complete';
  b.type='button';b.className=`hex ${c.terrain}${t.supply==='connected'?' supplied':t.supply==='cut'?' cut':' neutral'}${target?' practice-target':''}${selected===c.id?' selected':''}${dim?' map-dim':''}${t.fort?' fortified':''}`;b.dataset.cell=c.id;
  const x=c.q+c.r/2;b.style.left=l.view==='corner'?(50+(x-2.5)*29)+'%':(50+x*13.7)+'%';b.style.top=l.view==='corner'?(50+c.r*27)+'%':(50+c.r*13)+'%';b.style.setProperty('--owner',color(t));
  const label=c.capital?(t.own?'Your castle':'Rival castle'):c.terrain==='crown'?'Crown Citadel':terrainLabel[c.terrain];
  b.setAttribute('aria-label',`${label}${c.capital?'':t.owner?(t.own?', your land':', rival land'):', unclaimed'}${target?', highlighted for this lesson':''}${l.number>=6&&!c.capital&&t.owner?`, defense ${t.defense}`:''}`);b.setAttribute('aria-pressed',String(selected===c.id));
  if(t.owner)tilePart(b,'training-owner',t.own?'YOU':'RIVAL');
  if(l.number>=6&&!c.capital&&t.owner)tilePart(b,'tile-defense',`D${t.defense}`);
  if(t.fort)tilePart(b,'tile-fort',`F${t.fort}`);
  if(t.supply==='cut')tilePart(b,'tile-cut','CUT');
  tilePart(b,'training-tile-name',c.capital?(t.own?'HOME':'RIVAL HOME'):c.terrain==='crown'?'CROWN · 4 POINTS':terrainLabel[c.terrain]);
  b.onclick=()=>chooseTile(c.id);board.append(b);
 }
}
function previousOutcome(l){
 if(state.step==='claim')return 'Your castle is protected. You can build out from it, but nobody can take it away.';
 if(state.step==='gold'&&state.last?.step==='claim')return 'Success! The forest is now your territory. You have 1 point.';
 if(state.step==='expand')return 'The forest you claimed is attached to your castle. Keep expanding toward the center.';
 if(state.step==='crown'&&state.last?.step==='expand')return 'Your two territories form a route from your castle to the Crown.';
 if(state.step==='fort'&&state.last?.step==='crown')return `You captured the Crown! Your connected kingdom now has ${state.last.points.after} points.`;
 if(state.step==='attack'&&state.last?.step==='fort'){
  const blocked=state.last.events.find(e=>e.kind==='blocked'&&e.target==='0,0');return blocked?`Your fort worked. The rival bid ${blocked.bid} gold, equal to your defense of ${blocked.defense}, so its attack failed. You kept the Crown.`:'Review the resolved fortification before continuing.';
 }
 if(state.step==='complete'&&state.last?.step==='attack')return `You captured rival land. You now have ${state.last.points.after} points. You completed five practice rounds, not a ranked match.`;
 return '';
}
function selectionText(l){
 if(l.action==='finish'||l.action==='continue'||l.action==='inspect')return '';
 const targetOk=selected===l.target;
 if(!selected)return 'Select the highlighted tile on the map.';
 if(!targetOk){const t=readTiles(state.game,TRAINING_PLAYERS,'you').find(t=>t.id===selected);return `${t?.terrain==='capital'?'That is a protected castle.':t?.terrain==='crown'?'That is the Crown.':`That is ${t?.owner?(t.own?'your territory':'rival territory'):'unclaimed land'}.`} For this practice, choose the highlighted tile.`}
 return l.action==='fort'?'Crown selected. Build a fort for 2 gold.':l.step==='attack'?'Rival territory selected. Its defense is 1.':l.step==='crown'?'Crown selected. Claiming it here costs 1 gold.':`Good choice. Claim this land for ${l.bid} gold.`;
}
function controls(l){
 const canCommit=selected===l.target&&l.target!==null,attack=l.step==='attack',complete=l.action==='finish',isOrder=l.action==='claim'||l.action==='fort';
 $('pickMessage').textContent=selectionText(l);$('pickMessage').hidden=!$('pickMessage').textContent;
 $('attackBid').hidden=!attack||!canCommit;
 for(const [i,id] of ['bidOne','bidTwo','bidThree'].entries())$(id).checked=bid===i+1;
 $('bidFeedback').textContent=bid<=1?'1 gold only equals defense 1. You need more than the defense.':`${bid} gold beats defense 1. The lowest sufficient bid in this scripted exercise is 2 gold.`;
 const commit=$('commitTraining');commit.hidden=!(isOrder||l.action==='continue');
 commit.disabled=isOrder&&(!canCommit||(attack&&bid<=1));
 commit.textContent=l.action==='continue'?'Continue to the Crown':l.action==='fort'?'Build fort · 2 gold':attack?`Attack · ${bid} gold`:l.step==='crown'?'Claim Crown · 1 gold':l.step==='expand'?'Expand · 1 gold':'Claim land · 1 gold';
 $('selectTarget').hidden=!(l.target&&!canCommit&&l.action!=='inspect'&&!complete);$('finishActions').hidden=!complete;
}
function render(focusHeading=false){
 const l=trainingLesson(state),g=state.game,finished=l.action==='finish';
 $('progressText').textContent=finished?'Training complete':`Step ${l.number} of ${l.total}`;$('lessonProgress').value=finished?7:l.number;
 $('lessonKicker').textContent=l.number<=3?'FIRST MOVES':l.number<=5?'BUILD YOUR KINGDOM':finished?'READY FOR A MATCH':'STRATEGY';
 $('lessonTitle').textContent=l.title;$('lessonInstruction').textContent=l.instruction;$('lessonPrompt').textContent=l.prompt;
 $('mapScope').textContent=l.view==='corner'?'Your corner of the map':'The whole kingdom';$('mapHint').hidden=!l.target;
 $('rivalKey').hidden=l.view==='corner';$('crownKey').hidden=l.view==='corner';
 $('goldStat').hidden=l.step==='home';$('pointsStat').hidden=l.number<3;$('goldCount').textContent=String(g.treasury.you);$('pointsCount').textContent=String(score(g,'you'));
 const feedback=previousOutcome(l);$('lessonFeedback').hidden=!feedback;$('lessonFeedback').textContent=feedback;
 $('goldMath').hidden=l.step!=='gold';if(l.step==='gold'){const x=state.last.gold;$('mathBefore').textContent=x.before;$('mathSpent').textContent=`−${x.spent}`;$('mathEarned').textContent=`+${x.income}`;$('mathAfter').textContent=x.after;}
 drawMap(l);controls(l);$('trainingError').textContent='';if(focusHeading)$('lessonTitle').focus();
}
function advance(action){const result=applyTraining(state,action);if(!result.ok){$('trainingError').textContent=result.reason;return false}state=result.state;selected=null;bid=1;render(true);return true}
function chooseTile(id){
 const l=trainingLesson(state);if(l.action==='inspect'){if(id===l.target){advance({type:'inspect',target:id});return} $('trainingError').textContent='Start by selecting the green castle.';return;}
 if(l.action==='finish'||l.action==='continue')return;
 selected=id;drawMap(l);controls(l);$('trainingError').textContent='';
 if(selected===l.target){if(l.step==='attack')$('bidOne').focus();else $('commitTraining').focus();}else [...$('trainingBoard').children].find(b=>b.dataset.cell===id)?.focus({preventScroll:true});
}
$('selectTarget').onclick=()=>{const l=trainingLesson(state);if(l.target)chooseTile(l.target)};
for(const [i,id] of ['bidOne','bidTwo','bidThree'].entries())$(id).onchange=()=>{bid=i+1;controls(trainingLesson(state));};
$('commitTraining').onclick=()=>{const l=trainingLesson(state);if(l.action==='continue')advance({type:'continue'});else advance({type:'commit',target:selected,bid:l.bid??bid})};
$('restartTraining').onclick=()=>{if(state.step==='home'||state.step==='complete'||window.confirm('Start over? This discards only your practice progress.')){state=createTraining();selected=null;bid=1;render(true)}};
render();
