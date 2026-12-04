import type { Snapshot } from "../../../packages/local-data/src/index.js";

/** Plaintext, portable current snapshot. Undo history is available in encrypted backups only. */
export function jsonExport(snapshot:Snapshot):string {
  return JSON.stringify({version:1,kind:"splitlume-export",snapshot},null,2)+"\n";
}
function cell(value:string|number):string {
  let text=String(value);
  // Quoting alone does not prevent spreadsheet formula execution.
  if(typeof value==="string" && /^[\s\u0000-\u001f]*[=+\-@]/u.test(text))text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}
export function csvExport(snapshot:Snapshot):string {
  const rows:(string|number)[][]=[["group_id","group","currency","entry_id","kind","description","date","amount_minor","allocation_type","participant_id","participant","allocated_minor"]];
  for(const g of snapshot.groups){
    const name=(id:string)=>g.people.find(p=>p.id===id)?.name??id;
    for(const e of g.entries){
      const prefix=[g.id,g.name,g.currency,e.id,e.kind,e.kind==="expense"?e.description??"":"",e.kind==="expense"?e.date??"":"",e.amount];
      if(e.kind==="expense"){
        for(const a of e.payers)rows.push([...prefix,"payer",a.personId,name(a.personId),a.amount]);
        for(const a of e.shares)rows.push([...prefix,"share",a.personId,name(a.personId),a.amount]);
      }else{
        rows.push([...prefix,"from",e.from,name(e.from),e.amount],[...prefix,"to",e.to,name(e.to),e.amount]);
      }
    }
  }
  return rows.map(r=>r.map(cell).join(",")).join("\r\n")+"\r\n";
}
