import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
const deadline=Date.now()+60000;
let target;
while(Date.now()<deadline){try{target=(await (await fetch("http://127.0.0.1:9222/json/list")).json()).find(p=>p.type==="page"&&p.url.includes("/index.html"));if(target)break}catch{}await sleep(200)}
assert.ok(target,"Browser page missing");
const ws=new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true})});
let id=0;
function cmd(method,params={}){
 const requestId=++id;
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{ws.removeEventListener("message",listener);reject(Error("CDP timeout: "+method))},5000);
  function listener(event){const m=JSON.parse(event.data);if(m.id!==requestId)return;clearTimeout(timer);ws.removeEventListener("message",listener);if(m.error||m.result?.exceptionDetails)reject(Error(JSON.stringify(m.error??m.result.exceptionDetails)));else resolve(m.result)}
  ws.addEventListener("message",listener);ws.send(JSON.stringify({id:requestId,method,params}));
 });
}
async function ev(expression){return (await cmd("Runtime.evaluate",{expression,returnByValue:true})).result.value}
async function until(expression){const end=Date.now()+12000;while(Date.now()<end){try{if(await ev(expression))return}catch{}await sleep(150)}throw Error("Timed out: "+expression)}
const heading=text=>"document.querySelector('h1')?.textContent==="+JSON.stringify(text);
const click=text=>ev("Array.from(document.querySelectorAll('button')).find(b=>b.textContent==="+JSON.stringify(text)+").click()");
const fill=(selector,value)=>ev("document.querySelector("+JSON.stringify(selector)+").value="+JSON.stringify(value));
const pass="a long browser test passphrase";
try{
 await until(heading("Create your local profile"));
 await fill('input[type=text]',"Browser profile");
 await fill('input[type=password]',pass);
 await click("Create profile");await until(heading("Overview"));
 await click("Groups");await until(heading("Groups"));
 await fill('input[type=text]',"Weekend trip");await click("Create group");
 await until("document.querySelector('strong')?.textContent==='Weekend trip'");
 for(const width of [320,375,390,768,1440]){
  await cmd("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth"),"Horizontal overflow at "+width);
  assert.equal(await ev("getComputedStyle(document.querySelector('nav')).position"),width<=700?"fixed":"static");
 }
 for(const theme of ["light","dark"]){
  await cmd("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:theme}]});
  assert.equal(await ev("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()"),theme==="dark"?"#111816":"#fafaf9");
 }
 await click("Lock vault");await until(heading("Welcome back"));
 assert.ok(await ev("!document.body.textContent.includes('Weekend trip')"));
 await fill('input[type=password]',"incorrect test passphrase");await click("Unlock");
 await until("document.querySelector('[role=alert]')?.textContent.includes('Cannot unlock')");
 await fill('input[type=password]',pass);await click("Unlock");await until(heading("Overview"));
 await click("Groups");await until("document.querySelector('strong')?.textContent==='Weekend trip'");
 await cmd("Page.reload");await until(heading("Welcome back"));
 await fill('input[type=password]',pass);await click("Unlock");await until(heading("Overview"));
 await click("Groups");await until("document.querySelector('strong')?.textContent==='Weekend trip'");
 await click("Settings");await until(heading("Settings"));await click("Undo last change");
 await until("!document.querySelector('button:disabled')");await click("Groups");await until("document.body.textContent.includes('No groups yet.')");
 assert.ok(await ev("Array.from(document.querySelectorAll('input')).every(i=>i.labels.length>0)"));
 console.log("PASS: onboarding, unlock failure, lock, reload, group persistence, undo, five responsive widths and system themes");
}finally{ws.close()}
