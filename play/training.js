// Disposable, deterministic teaching scenarios using the existing Frontier reducer.
// The opponent is intentionally scripted HERE only; no alternate competitive rules.
import {newGame,gameAction,orderCheck,score} from './engine.js';
export const TRAINING_PLAYERS=Object.freeze([Object.freeze({id:'you',name:'Your kingdom'}),Object.freeze({id:'rival',name:'Practice rival'})]);
const HOME='3,0',FOREST='2,0',PLAIN='1,0',CROWN='0,0',RIVAL_LAND='-1,0';
const lessons=Object.freeze({
 home:{number:1,title:'Meet your castle',instruction:'You are the green kingdom. Your castle is your home and cannot be captured.',prompt:'Tap the highlighted castle.',target:HOME,view:'corner',action:'inspect'},
 claim:{number:2,title:'Claim your first land',instruction:'Expand from your castle into a neighboring territory. Unclaimed land has no defense, so 1 gold is enough when nobody challenges you.',prompt:'Tap the highlighted forest, then claim it for 1 gold.',target:FOREST,view:'corner',action:'claim',bid:1,round:1,next:'gold'},
 gold:{number:3,title:'Your kingdom earns gold',instruction:'You now own the forest. Because it is connected to your castle, it gives you points and helps earn gold at the end of each round.',prompt:'Look at the gold balance, then continue.',target:null,view:'corner',action:'continue'},
 expand:{number:4,title:'Connect your path',instruction:'The golden Citadel in the center is the Crown. You cannot jump straight to it: connect your land one neighboring territory at a time.',prompt:'Claim the highlighted plains to extend your path.',target:PLAIN,view:'whole',action:'claim',bid:1,round:2,next:'crown'},
 crown:{number:5,title:'Capture the Crown',instruction:'Your land now reaches the Crown. Ordinary connected land is worth 1 point; this Citadel is worth 4 points.',prompt:'Select the golden Citadel and claim it.',target:CROWN,view:'whole',action:'claim',bid:1,round:3,next:'fort'},
 fort:{number:6,title:'Protect what you won',instruction:'The rival is next to your Crown. Build a fort for 2 gold to increase its defense from 1 to 2. For this lesson the practice rival will attack with 2 gold.',prompt:'Select your Crown, then build a fort.',target:CROWN,view:'whole',action:'fort',bid:2,round:4,next:'attack'},
 attack:{number:7,title:'Attack a rival',instruction:'The highlighted rival land has defense 1. To capture it, your bid must be higher than its defense and every competing bid. The practice rival will hold this turn.',prompt:'Select the rival land and choose enough gold to beat its defense.',target:RIVAL_LAND,view:'whole',action:'claim',round:5,next:'complete'},
 complete:{number:7,title:'You know how to play!',instruction:'A real match lasts seven rounds. The kingdom with the most connected territory points wins. Your decisions may be challenged by a real opponent.',prompt:'Try the AI campaign with hints, or invite friends.',target:null,view:'whole',action:'finish'},
});
const botActions={1:{kind:'claim',target:'-2,0',bid:1},2:{kind:'claim',target:RIVAL_LAND,bid:1},3:{kind:'hold'},4:{kind:'claim',target:CROWN,bid:2},5:{kind:'hold'}};
export function createTraining(){return {mode:'training-v1',step:'home',game:newGame(TRAINING_PLAYERS),last:null}};
export function trainingLesson(state){const l=lessons[state.step];if(!l)throw new Error('Unknown training lesson');return {step:state.step,...l,total:7}};
export function applyTraining(state,action){
 const l=trainingLesson(state),fail=reason=>({ok:false,state,reason}),success=s=>({ok:true,state:s});
 if(!action)return fail('Choose the highlighted lesson action.');
 if(state.step==='home')return action.type==='inspect'&&action.target===HOME?success({...state,step:'claim'}):fail('Start by selecting your own castle.');
 if(state.step==='gold')return action.type==='continue'?success({...state,step:'expand'}):fail('Continue when you understand your new gold balance.');
 if(state.step==='complete')return fail('Training is complete; start an AI match or restart to practice again.');
 if(action.type!=='commit'||action.target!==l.target||state.game.round!==l.round)return fail('Choose the highlighted territory for this lesson.');
 if(l.bid!==undefined&&action.bid!==l.bid)return fail(`This lesson uses exactly ${l.bid} gold.`);
 if(state.step==='attack'&&(!Number.isSafeInteger(action.bid)||action.bid<=1||action.bid>3))return fail('Choose more than defense 1: 2 or 3 gold.');
 const g=state.game,order={kind:l.action,round:g.round,target:l.target,...(l.action==='claim'?{bid:action.bid}:{})},rival={...botActions[g.round],round:g.round};
 const playerError=orderCheck(g,'you',order),rivalError=orderCheck(g,'rival',rival);
 if(playerError||rivalError)return fail(playerError??`Practice opponent invalid: ${rivalError}`);
 const human=gameAction(g,'you',order);if(!human.ok)return fail(human.reason);
 const resolved=gameAction(human.game,'rival',rival);if(!resolved.ok)return fail(resolved.reason);
 const next=resolved.game,spent=l.action==='fort'?2:action.bid;
 return success({...state,step:l.next,game:next,last:{step:state.step,round:g.round,order,rival,events:next.log.at(-1).events,gold:{before:g.treasury.you,spent,income:next.treasury.you-(g.treasury.you-spent),after:next.treasury.you},points:{before:score(g,'you'),after:score(next,'you')}}});
}
