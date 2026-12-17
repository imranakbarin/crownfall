const el = id => document.getElementById(id);
let confirmed = null, draft = null, busy = false;
const controls = () => {el("generate").disabled = !confirmed || busy; el("copy").disabled = !draft; el("submit").disabled = !draft || !confirmed || draft.baseRevision !== confirmed.revision || busy;};
const sha256 = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), b => b.toString(16).padStart(2,"0")).join("");
async function refresh(){
 if(busy)return; busy=true; controls(); el("status").textContent="Verifying published revision…";
 try {
  const res=await fetch("manifest.json",{cache:"no-store"}); if(!res.ok)throw Error("Manifest unavailable");
  const m=await res.json();
  if(m.schema!==1 || !Number.isSafeInteger(m.revision) || m.revision<0 || m.path!=="revisions/r"+m.revision+".json" || !/^[a-f0-9]{64}$/.test(m.sha256))throw Error("Invalid manifest");
  if(confirmed && m.revision<confirmed.revision)throw Error("Older revision refused");
  const f=await fetch(m.path,{cache:"no-store"}); if(!f.ok)throw Error("Snapshot unavailable");
  const bytes=await f.arrayBuffer(); if(await sha256(bytes)!==m.sha256)throw Error("Snapshot hash mismatch");
  const s=JSON.parse(new TextDecoder().decode(bytes));
  if(s.world!=="g0-dummy" || s.schema!==1 || s.revision!==m.revision || !["A","B"].every(k=>Number.isSafeInteger(s.markers?.[k]) && s.markers[k]>=0))throw Error("Invalid snapshot");
  confirmed=s; el("a").textContent=s.markers.A; el("b").textContent=s.markers.B;
  el("revision").textContent="Revision "+s.revision+" · SHA-256 "+m.sha256.slice(0,16)+"…";
  el("status").textContent="Verified "+new Date().toISOString();
  if(draft && draft.baseRevision!==s.revision){el("receipt").textContent="Draft is stale. Generate a new order."; draft=null; el("draft").value="";}
 } catch(e){el("status").textContent=(confirmed?"Stale — last verified state retained: ":"Unable to verify: ")+e.message;}
 finally{busy=false;controls();}
}
el("refresh").onclick=refresh;
el("generate").onclick=()=>{if(!confirmed||busy)return;draft={schema:1,world:"g0-dummy",baseRevision:confirmed.revision,seat:el("seat").value,id:crypto.randomUUID(),add:Number(el("action").value)};el("draft").value=JSON.stringify(draft,null,2);el("receipt").textContent="Draft only. Public order; no receipt yet.";controls();};
el("copy").onclick=async()=>{try{await navigator.clipboard.writeText(el("draft").value);el("receipt").textContent="Copied. No submission confirmed.";}catch{el("draft").select();el("receipt").textContent="Select and copy manually."; }};
el("submit").onclick=()=>{if(!draft||busy||draft.baseRevision!==confirmed?.revision)return;const url=new URL("https://github.com/imranakbarin/crownfall/issues/new");url.searchParams.set("title","G0 dummy order "+draft.id);url.searchParams.set("body",JSON.stringify(draft));window.open(url.toString(),"_blank","noopener,noreferrer");el("receipt").textContent="GitHub issue form opened. Confirm there; the referee must independently verify it.";};
window.addEventListener("focus",refresh);refresh();