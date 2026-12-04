import { LocalRepository, type Snapshot } from "../../../packages/local-data/src/index.js";
import { IndexedDbStore } from "../../../packages/vault/src/index.js";
import { balances } from "../../../packages/ledger/src/index.js";
const root=document.querySelector<HTMLDivElement>("#app")!;
let store:IndexedDbStore;
let repo:LocalRepository;
let exists=false;
let busy=false;
let page="Overview";
let message="";
const tabs=["Overview","Groups","Activity","Settings"];
function el<K extends keyof HTMLElementTagNameMap>(tag:K, text="",cls=""):HTMLElementTagNameMap[K]{
  const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;
}
function button(text:string, action:()=>void, primary=false):HTMLButtonElement{
  const b=el("button",text,primary?"primary":"");b.type="button";b.addEventListener("click",action);return b;
}
function brand(){const b=el("div","","brand");const img=el("img");img.src="./brand.svg";img.alt="";b.append(img,el("span","splitlume"));return b}
function field(label:string,type:string,autocomplete:string){const l=el("label",label);const i=el("input");i.type=type;i.required=true;i.setAttribute("autocomplete",autocomplete);i.maxLength=type==="password"?1024:120;l.append(i);return {l,i}}
function errorBox(){const n=el("p",message,"error");n.setAttribute("role","alert");return n}
async function run(action:()=>Promise<void>,failure="Operation failed. Please try again."){
 if(busy)return;busy=true;message="";root.querySelectorAll("button,input").forEach(n=>{(n as HTMLButtonElement|HTMLInputElement).disabled=true});
 try{await action()}catch{message=failure}
 finally{busy=false;try{exists=(await store.read())!==null}catch{/* keep last known state */}render()}
}
function auth(){
 const main=el("main","","auth");main.id="main";main.tabIndex=-1;
 const panel=el("section","","panel");panel.append(brand(),el("h1",exists?"Welcome back":"Create your local profile"),el("p",exists?"Unlock your encrypted data on this device.":"Split expenses. Keep life simple.","muted"));
 const form=el("form","","form");const name=field("Your name","text","name");const pass=field("Passphrase","password",exists?"current-password":"new-password");pass.i.minLength=12;
 if(!exists)form.append(name.l);form.append(pass.l);
 const submit=el("button",exists?"Unlock":"Create profile","primary");submit.type="submit";form.append(submit);
 form.addEventListener("submit",e=>{e.preventDefault();const secret=pass.i.value;const display=name.i.value.trim();pass.i.value="";
  void run(async()=>{if(exists)await repo.unlock(secret);else {await repo.create(secret,display);exists=true}page="Overview"},exists?"Cannot unlock. Check your passphrase and try again.":"Could not create profile. Use a valid name and passphrase.");});
 panel.append(form,errorBox(),el("p","Your data is encrypted on this device. No online account is required. Keep your passphrase and encrypted backups safe; there is no remote recovery.","hint muted"));main.append(panel);root.replaceChildren(main);
}
function totals(s:Snapshot){
 const result=new Map<string,{owed:bigint;owes:bigint}>();
 for(const group of s.groups){const b=balances(group.people.map(p=>p.id),group.entries).get(s.profile.id)??0;const t=result.get(group.currency)??{owed:0n,owes:0n};if(b>0)t.owed+=BigInt(b);else t.owes-=BigInt(b);result.set(group.currency,t)}
 return result;
}
function format(n:bigint,currency:string){
 // Exact minor units; group currency exponent registry is not implemented yet.
 if(currency==="INR"){const magnitude=n<0n?-n:n;return (n<0n?"−":"")+"₹"+(magnitude/100n).toLocaleString("en-IN")+"."+String(magnitude%100n).padStart(2,"0")}
 return currency+" "+n.toLocaleString()+" minor units";
}
function dashboard(s:Snapshot,main:HTMLElement){
 main.append(el("p","Welcome, "+s.profile.name,"muted"));
 const cards=el("div","","cards");
 const t=totals(s);
 if(!t.size){const c=el("section","","panel");c.append(el("h2","Your balances"),el("p","No balances yet. Create a group to begin.","muted"));cards.append(c)}
 for(const [currency,b] of t){const c=el("section","","panel");c.append(el("h2",currency+" balance"),el("p",format(b.owed-b.owes,currency),"metric"),el("p","You are owed: "+format(b.owed,currency)),el("p","You owe: "+format(b.owes,currency)));cards.append(c)}
 main.append(cards);
}
function groups(s:Snapshot,main:HTMLElement){
 const list=el("section","","panel");list.append(el("h2","Your groups"));
 for(const g of s.groups){const row=el("div","","group");row.append(el("strong",g.name),el("span",g.people.length+" members · "+g.entries.length+" entries","muted"));list.append(row)}
 if(!s.groups.length)list.append(el("p","No groups yet.","muted"));
 const form=el("form","","form");const n=field("Group name","text","off");const submit=el("button","Create group","primary");submit.type="submit";form.append(n.l,submit);
 form.addEventListener("submit",e=>{e.preventDefault();const name=n.i.value.trim();void run(()=>repo.change(d=>{d.groups.push({id:crypto.randomUUID(),name,currency:"INR",people:[{...d.profile}],entries:[]})}),"Could not create group. Check its name or unlock again.")});
 list.append(form);main.append(list);
}
function activity(s:Snapshot,main:HTMLElement){
 const section=el("section","","panel");section.append(el("h2","Ledger entries"));
 let count=0;for(const g of s.groups)for(const entry of g.entries){count++;section.append(el("p",g.name+" · "+entry.kind+" · "+format(BigInt(entry.amount),g.currency)))}
 if(!count)section.append(el("p","No recorded entries yet.","muted"));main.append(section);
}
function settings(s:Snapshot,main:HTMLElement){
 const section=el("section","","panel");section.append(el("h2","Local profile"),el("p",s.profile.name),el("p","Theme follows your system. The vault locks after five minutes of inactivity.","muted"));
 section.append(button("Download encrypted backup",()=>void run(async()=>{const raw=await repo.backup();const url=URL.createObjectURL(new Blob([raw],{type:"application/json"}));const a=el("a");a.href=url;a.download="splitlume-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)})),button("Undo last change",()=>void run(()=>repo.undo(),"Nothing to undo, or vault is locked.")));
 main.append(section);
}
function render(){
 if(!repo.unlocked){auth();return}
 const s=repo.current();
 const shell=el("div","","shell");const aside=el("aside");aside.append(brand());
 const nav=el("nav");nav.setAttribute("aria-label","Main navigation");
 for(const tab of tabs){const b=button(tab,()=>{page=tab;message="";render();document.querySelector<HTMLElement>("#main")?.focus()});if(page===tab)b.setAttribute("aria-current","page");nav.append(b)}
 aside.append(nav);
 const main=el("main");main.id="main";main.tabIndex=-1;const top=el("header","","top");top.append(el("h1",page),button("Lock vault",()=>{repo.lock();message="";render()}));main.append(top,errorBox());
 if(page==="Overview")dashboard(s,main);else if(page==="Groups")groups(s,main);else if(page==="Activity")activity(s,main);else settings(s,main);
 shell.append(aside,main);root.replaceChildren(shell);
}
async function start(){
 try{
 store=await IndexedDbStore.connect();repo=new LocalRepository(store);exists=(await store.read())!==null;render();
 for(const event of ["pointerdown","keydown"])document.addEventListener(event,()=>repo.touch(),{passive:true});
 // Poll only the lock flag: reading a snapshot would extend idle time.
 setInterval(()=>{if(!repo.unlocked&&root.querySelector(".shell")&&!busy){message="Vault locked after inactivity.";render()}},250);
 window.addEventListener("pagehide",()=>repo.lock());
 window.addEventListener("pageshow",e=>{if(e.persisted){repo.lock();render()}});
 }catch{const main=el("main");main.id="main";main.append(el("h1","Storage unavailable"),el("p","Use a supported browser on HTTPS or localhost with local storage enabled."));root.replaceChildren(main)}
}
void start();
