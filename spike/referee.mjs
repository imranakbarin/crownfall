import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const sha = s=>createHash("sha256").update(s).digest("hex");
const time = s=> typeof s==="string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(s)?Date.parse(s):NaN;
const validState = s=>s?.schema===1 && s.world==="g0-dummy" && Number.isSafeInteger(s.revision) && s.revision>=0 && ["A","B"].every(k=>Number.isSafeInteger(s.markers?.[k]) && s.markers[k]>=0);
function resolve(s,input){
 assert(validState(s),"Invalid snapshot");
 assert(Number.isSafeInteger(input.baseRevision)&&input.baseRevision===s.revision,"Locked receipt revision mismatch; do not rerun a resolved turn");
 const start=time(input.open),end=time(input.close);
 assert(Number.isFinite(start)&&Number.isFinite(end)&&start<end,"Invalid UTC window");
 assert(["A","B"].every(k=>Number.isSafeInteger(input.accounts?.[k])&&input.accounts[k]>0)&&input.accounts.A!==input.accounts.B,"Two distinct numeric GitHub IDs required");
 assert(Array.isArray(input.receipts)&&input.receipts.length<=1000,"Invalid receipt list");
 const sorted=[...input.receipts].sort((a,b)=>(time(a.createdAt)||0)-(time(b.createdAt)||0)||(a.issue||0)-(b.issue||0));
 const latest={},ids=new Map(),issues=new Set(),rejected=[];
 for(const r of sorted){
  try{
   const created=time(r.createdAt),captured=time(r.capturedAt);
   if(!Number.isSafeInteger(r.issue)||r.issue<=0||issues.has(r.issue))throw Error("invalid or repeated issue");
   issues.add(r.issue);
   if(!Number.isFinite(created)||!Number.isFinite(captured)||created<start||created>=end||captured<created||captured>=end)throw Error("outside window or not frozen before cutoff");
   if(typeof r.body!=="string"||Buffer.byteLength(r.body)>4096)throw Error("invalid body");
   const p=JSON.parse(r.body);
   if(p.schema!==1||p.world!=="g0-dummy"||p.baseRevision!==s.revision||!["A","B"].includes(p.seat)||![0,1].includes(p.add)||typeof p.id!=="string"||!/^[a-f0-9-]{36}$/i.test(p.id))throw Error("invalid envelope");
   if(r.authorId!==input.accounts[p.seat])throw Error("wrong author");
   if(ids.has(p.id))throw Error(ids.get(p.id)===r.body?"duplicate ID":"reused ID");
   ids.set(p.id,r.body);
   latest[p.seat]=p;
  }catch(e){rejected.push({issue:r.issue,reason:e.message});}
 }
 const next={schema:1,world:"g0-dummy",revision:s.revision+1,markers:{A:s.markers.A+(latest.A?.add||0),B:s.markers.B+(latest.B?.add||0)}};
 assert(validState(next),"Invalid result");
 return {next,rejected,accepted:Object.keys(latest).sort()};
}
if(process.argv[2]==="--test"){
 const s={schema:1,world:"g0-dummy",revision:0,markers:{A:0,B:0}};
 const start="2026-12-18T12:00:00Z",end="2026-12-18T13:00:00Z";
 const receipt=(issue,seat,add,extra={})=>({issue,authorId:seat==="A"?123:456,createdAt:"2026-12-18T12:15:00Z",capturedAt:"2026-12-18T12:16:00Z",body:JSON.stringify({schema:1,world:"g0-dummy",baseRevision:0,seat,id:"00000000-0000-4000-8000-"+String(issue).padStart(12,"0"),add}),...extra});
 const run=receipts=>resolve(s,{baseRevision:0,open:start,close:end,accounts:{A:123,B:456},receipts});
 assert.deepEqual(run([receipt(1,"A",1),receipt(2,"B",1)]).next.markers,{A:1,B:1});
 assert.equal(run([receipt(1,"A",1),receipt(2,"A",0)]).next.markers.A,0);
 assert.equal(run([receipt(1,"A",1),receipt(2,"A",0,{authorId:456})]).next.markers.A,1);
 assert.equal(run([receipt(1,"A",1,{createdAt:end,capturedAt:end})]).accepted.length,0);
 assert.equal(run([receipt(1,"A",1,{capturedAt:end})]).accepted.length,0);
 assert.equal(run([receipt(1,"A",1),receipt(1,"A",1)]).rejected.length,1);
 assert.equal(run([receipt(1,"A",1,{body:"invalid"})]).accepted.length,0);
 assert.deepEqual(run([]).next.markers,{A:0,B:0});
 assert.throws(()=>resolve(run([]).next,{baseRevision:0,open:start,close:end,accounts:{A:123,B:456},receipts:[]}),/Locked receipt revision mismatch/);
 assert.throws(()=>resolve(s,{open:start,close:end,accounts:{A:123,B:456},receipts:[]}),/Locked receipt revision mismatch/);
 console.log("10 local synthetic assertions passed; no GitHub/browser test performed.");
}else{
 const inputPath=process.argv[2]; assert(inputPath,"Provide private receipts file or --test");
 const base=new URL("./",import.meta.url);
 const manifestPath=new URL("manifest.json",base);
 const m=JSON.parse(readFileSync(manifestPath,"utf8"));
 assert(Number.isSafeInteger(m.revision)&&m.revision>=0&&m.path==="revisions/r"+m.revision+".json","Invalid manifest");
 const raw=readFileSync(new URL(m.path,base),"utf8"); assert(sha(raw)===m.sha256,"Snapshot hash mismatch");
 const s=JSON.parse(raw); assert(s.revision===m.revision,"Revision mismatch");
 const input=JSON.parse(readFileSync(inputPath,"utf8")); assert(Date.now()>=time(input.close),"Cutoff not reached");
 const out=resolve(s,input);
 const path="revisions/r"+out.next.revision+".json",dest=new URL(path,base);
 assert(!existsSync(dest),"Revision already exists: investigate, do not overwrite");
 const bytes=JSON.stringify(out.next)+"\n";
 writeFileSync(dest,bytes,{flag:"wx"});
 writeFileSync(manifestPath,JSON.stringify({schema:1,revision:out.next.revision,path,sha256:sha(bytes)})+"\n");
 console.log(JSON.stringify({next:out.next,accepted:out.accepted,rejected:out.rejected},null,2));
 console.log("Local files only. Inspect and publish one reviewed commit manually. Do not commit private receipts.");
}
