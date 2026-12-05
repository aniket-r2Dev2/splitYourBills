import {deflateSync} from "node:zlib";
import {writeFile} from "node:fs/promises";
// Generate deterministic original PNG artwork from the project's geometric mark.
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return (crc^0xffffffff)>>>0}
function chunk(type,data){const tag=Buffer.from(type);const size=Buffer.alloc(4);size.writeUInt32BE(data.length);const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(Buffer.concat([tag,data])));return Buffer.concat([size,tag,data,crc])}
function rounded(x,y,l,t,r,b,rad){const dx=Math.max(l+rad-x,0,x-(r-rad));const dy=Math.max(t+rad-y,0,y-(b-rad));return x>=l&&x<=r&&y>=t&&y<=b&&dx*dx+dy*dy<=rad*rad}
export async function generateIcon(size,name,maskable=false){
 const rows=Buffer.alloc(size*(size*3+1));const scale=maskable?.72:1;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const px=((x+.5)/size-.5)/scale*64+32,py=((y+.5)/size-.5)/scale*64+32;
  let color=maskable?[23,63,53]:[250,250,249];
  if(rounded(px,py,4,4,60,60,15))color=[23,63,53];
  if(rounded(px,py,17,17,47,28,5.5))color=[255,255,255];
  if(rounded(px,py,17,36,47,47,5.5))color=[181,228,197];
  if(py>=11&&py<=53&&Math.abs(px-(34-(py-11)*5/42))<2.5)color=[23,63,53];
  rows.set(color,y*(size*3+1)+1+x*3);
 }
 const header=Buffer.alloc(13);header.writeUInt32BE(size);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
 await writeFile("dist/"+name,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",header),chunk("IDAT",deflateSync(rows)),chunk("IEND",Buffer.alloc(0))]));
}
