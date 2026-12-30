// Small deterministic ZIP (store method) writer for Office Open XML. No runtime dependencies.
// Only internally generated entry paths are accepted; never read files or use user-controlled archive paths.
const enc=new TextEncoder();
export const utf8=s=>enc.encode(String(s));
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 for(let k=0;k<8;k++)n=(n&1)?(0xEDB88320^(n>>>1)):(n>>>1);
 return n>>>0;
});
export function crc32(bytes){
 let crc=0xffffffff;
 for(const b of bytes)crc=crcTable[(crc^b)&255]^(crc>>>8);
 return (crc^0xffffffff)>>>0;
}
function bytesOf(x){return x instanceof Uint8Array?x:utf8(x)}
function header(n){const bytes=new Uint8Array(n);return {bytes,view:new DataView(bytes.buffer)}}
function concat(chunks){
 const n=chunks.reduce((sum,chunk)=>sum+chunk.length,0), all=new Uint8Array(n);let offset=0;
 for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.length}
 return all;
}
export function zipStore(entries){
 if(!Array.isArray(entries)||entries.length>65535)throw new Error("Too many archive entries.");
 const locals=[],central=[],names=new Set();let offset=0;
 for(const [name,value] of entries){
  if(typeof name!=="string"||!name||name.startsWith("/")||name.includes("\\")||name.split("/").some(p=>!p||p===".."||p===".")||names.has(name)||/[\u0000-\u001f]/.test(name))throw new Error("Invalid ZIP entry.");
  names.add(name);
  const n=utf8(name),data=bytesOf(value),crc=crc32(data);
  if(n.length>65535||data.length>0xffffffff||offset+data.length>0xffffffff)throw new Error("Archive too large.");
  const l=header(30), c=header(46), lv=l.view,cv=c.view;
  lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);
  lv.setUint16(12,33,true);lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,n.length,true);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);
  cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);
  locals.push(l.bytes,n,data);central.push(c.bytes,n);offset+=30+n.length+data.length;
 }
 const directory=concat(central),end=header(22);end.view.setUint32(0,0x06054b50,true);end.view.setUint16(8,entries.length,true);end.view.setUint16(10,entries.length,true);end.view.setUint32(12,directory.length,true);end.view.setUint32(16,offset,true);
 return concat([...locals,directory,end.bytes]);
}
// XML 1.0 text and attribute escaping. All user data is written as text, never XML or formula code.
export const xml=v=>String(v??"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
export const XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
