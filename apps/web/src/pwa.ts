let registration:ServiceWorkerRegistration|undefined;
let state="Preparing offline access…";
export function pwaStatus(){return state}
function notify(text:string){state=text;window.dispatchEvent(new Event("splitlume-pwa-status"))}
export async function startPwa(){
 if(!("serviceWorker" in navigator)){notify("Offline installation is unavailable in this browser.");return}
 try{
  registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});
  const report=()=>{
   if(registration?.waiting)notify("Update ready. Close all Splitlume tabs, then reopen to update safely.");
   else if(navigator.serviceWorker.controller)notify("Offline access ready.");
  };
  registration.addEventListener("updatefound",()=>{
   const worker=registration?.installing;
   worker?.addEventListener("statechange",()=>{if(worker.state==="redundant"&&!navigator.serviceWorker.controller)notify("Offline preparation failed. Reconnect and reload.");else report()});
  });
  navigator.serviceWorker.addEventListener("controllerchange",report);
  report();
  void navigator.serviceWorker.ready.then(report);
 }catch{notify("Offline preparation failed. Reconnect and reload.")}
}
export async function checkPwaUpdate(){
 if(!registration)throw Error("Offline registration unavailable");
 await registration.update();
}
