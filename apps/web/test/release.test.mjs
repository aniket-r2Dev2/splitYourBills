import test from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {gzipSync} from "node:zlib";
async function walk(dir){const result=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=dir+"/"+e.name;if(e.isDirectory())result.push(...await walk(p));else result.push(p)}return result}
test("every cached asset has exact SHA-256 integrity",async()=>{
 const worker=await readFile("dist/sw.js","utf8");
 const assets=JSON.parse(worker.match(/^const ASSETS=(.+);$/m)[1]);
 const integrity=JSON.parse(worker.match(/^const INTEGRITY=(.+);$/m)[1]);
 assert.deepEqual(Object.keys(integrity).sort(),assets);
 for(const p of assets)assert.equal(integrity[p],"sha256-"+createHash("sha256").update(await readFile("dist/"+p)).digest("base64"));
});
test("initial JS budget and static artifact allowlist",async()=>{
 const paths=await walk("dist");let total=0;
 for(const path of paths){
  assert.match(path,/^dist\/(?:index\.html|style\.css|manifest\.webmanifest|brand\.svg|icon-(?:192|512|maskable)\.png|sw\.js|_headers|modules\/.+\.js)$/);
  if(path.endsWith(".js"))total+=gzipSync(await readFile(path)).length;
 }
 console.log("Total compressed JS (individual gzip): "+total+" bytes");
 assert.ok(total<=200*1024,"200 KiB JS budget exceeded");
});
test("release headers contain restrictive policy without unsafe directives",async()=>{
 const h=await readFile("dist/_headers","utf8");
 for(const part of ["default-src 'none'","script-src 'self'","frame-ancestors 'none'","object-src 'none'","form-action 'none'","X-Content-Type-Options: nosniff","Referrer-Policy: no-referrer","/sw.js\n  Cache-Control: no-store"])assert.ok(h.includes(part),part);
 assert.ok(!h.includes("'unsafe-inline'"));assert.ok(!h.includes("'unsafe-eval'"));
});
