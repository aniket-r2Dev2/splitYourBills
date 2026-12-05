import {copyFile,mkdir,readdir,readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {generateIcon} from "./icons.mjs";
await mkdir("dist",{recursive:true});
for(const name of ["index.html","style.css","manifest.webmanifest","_headers"])await copyFile(name,"dist/"+name);
await copyFile("../../assets/brand/splitlume.svg","dist/brand.svg");
await generateIcon(192,"icon-192.png");
await generateIcon(512,"icon-512.png");
await generateIcon(512,"icon-maskable.png",true);
async function walk(dir){
 const paths=[];
 for(const item of await readdir("dist/"+dir,{withFileTypes:true})){
  const path=dir+item.name;
  if(item.isDirectory())paths.push(...await walk(path+"/"));else if(path.endsWith(".js"))paths.push(path);
 }return paths;
}
const assets=["index.html","style.css","manifest.webmanifest","brand.svg","icon-192.png","icon-512.png","icon-maskable.png",...await walk("modules/")].sort();
const hash=createHash("sha256");
const template=await readFile("sw.template.js","utf8");hash.update(template);
for(const asset of assets){hash.update(asset);hash.update(await readFile("dist/"+asset))}
const release=hash.digest("hex").slice(0,24);
const integrity=Object.fromEntries(await Promise.all(assets.map(async asset=>[asset,"sha256-"+createHash("sha256").update(await readFile("dist/"+asset)).digest("base64")])));
await writeFile("dist/sw.js","const RELEASE="+JSON.stringify(release)+";\nconst ASSETS="+JSON.stringify(assets)+";\n"+"const INTEGRITY="+JSON.stringify(integrity)+";\n"+template);
