// Node 22 provides fetch and WebSocket. No additional test dependency.
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
const deadline=Date.now()+60000;
let target;
while(Date.now()<deadline){
  try {
    const pages=await (await fetch("http://127.0.0.1:9222/json/list")).json();
    target=pages.find(p=>p.type==="page"&&p.url.includes("/test/browser.html"));
    if(target)break;
  }catch{}
  await sleep(250);
}
assert.ok(target,"Browser target not found");
const ws=new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{
  ws.addEventListener("open",resolve,{once:true});
  ws.addEventListener("error",reject,{once:true});
});
let id=0;
async function evaluate(){
  const requestId=++id;
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{ws.removeEventListener("message",listener);reject(Error("DevTools response timeout"))},3000);
    function listener(event){
      const msg=JSON.parse(event.data);
      if(msg.id!==requestId)return;
      clearTimeout(timeout);ws.removeEventListener("message",listener);
      if(msg.error||msg.result?.exceptionDetails)reject(Error(JSON.stringify(msg.error??msg.result.exceptionDetails)));
      else resolve(msg.result.result.value);
    }
    ws.addEventListener("message",listener);
    ws.send(JSON.stringify({id:requestId,method:"Runtime.evaluate",params:{expression:"({status:document.body?.dataset.result, message:document.querySelector('#result')?.textContent})",returnByValue:true}}));
  });
}
try{
  while(Date.now()<deadline){
    let result;
    try{result=await evaluate()}catch{await sleep(250);continue}
    if(result?.status==="fail")throw Error(result.message);
    if(result?.status==="pass"){assert.equal(result.message,"PASS");console.log("PASS: real browser reload, IndexedDB persistence, conflict protection, undo and restore");process.exitCode=0;break}
    await sleep(250);
  }
  if(process.exitCode!==0)throw Error("Browser test did not finish");
}finally{ws.close()}
