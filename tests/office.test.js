import test from "node:test";
import assert from "node:assert/strict";
import {assess,initialProfile,importData,mappingTable,mappingCsv} from "../src/engine.js";
import {individualPolicies,riskRegisterTable} from "../src/documents.js";
import {assessmentDocx,documentationDocx,managementDocx,policySuiteDocx,policyDocx,assessmentXlsx,completeDocumentationZip,individualPoliciesZip} from "../src/office.js";
import {zipStore,crc32,utf8,xml} from "../src/office-zip.js";
import {workbookSpecs} from "../src/office-excel.js";
const profile=(x={})=>({...initialProfile(),name:"Example Engineering Oy",country:"FI",eu:"yes",activities:["machinery"],awu:700,turnover:100,balance:60,depth:"detailed",aggregation:"confirmed",sizeStable:"confirmed",designation:"none",exemption:"none",sectorLaw:"none",securityRole:"Security Lead",serviceContext:"Industrial operations",...x});
const a=assess(profile(),{"GOV-01":{status:"implemented",note:"Reference"},"RISK-01":{status:"partial"}});
const decoder=new TextDecoder();
// Independent local ZIP reader for store-format package tests; check each entry's CRC.
function unzip(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),files=new Map();let offset=0;
 while(v.getUint32(offset,true)===0x04034b50){
  assert.equal(v.getUint16(offset+8,true),0);
  const crc=v.getUint32(offset+14,true),size=v.getUint32(offset+18,true),len=v.getUint16(offset+26,true),extra=v.getUint16(offset+28,true);
  const name=decoder.decode(bytes.slice(offset+30,offset+30+len)),start=offset+30+len+extra,data=bytes.slice(start,start+size);
  assert.equal(crc32(data),crc);assert.ok(!files.has(name));files.set(name,data);offset=start+size;
 }
 assert.equal(v.getUint32(offset,true),0x02014b50);
 assert.equal(v.getUint32(bytes.length-22,true),0x06054b50);
 assert.equal(v.getUint16(bytes.length-12,true),files.size);
 return files;
}
const read=(m,name)=>decoder.decode(m.get(name));
test("ZIP writer creates valid stored entries and rejects unsafe paths",()=>{
 assert.equal(crc32(utf8("123456789")),0xcbf43926);
 const z=unzip(zipStore([["a.txt","hello"],["b/c.txt",utf8("test")]]));assert.equal(read(z,"a.txt"),"hello");
 for(const path of ["../bad","/absolute","a/../b","a\\b","a//b"])assert.throws(()=>zipStore([[path,"x"]]));
 assert.throws(()=>zipStore([["a","1"],["a","2"]]));
});
test("all native Word exports contain expected editable document structures",()=>{
 for(const out of [assessmentDocx(a),documentationDocx(a),managementDocx(a),policySuiteDocx(a)]){
  const zip=unzip(out), doc=read(zip,"word/document.xml");
  assert.ok(doc.includes("Example Engineering Oy"));assert.ok(doc.includes("DRAFT"));
  assert.ok(doc.includes("<w:pStyle"));assert.ok(zip.has("word/styles.xml")&&zip.has("word/numbering.xml")&&zip.has("word/footer1.xml"));
  assert.ok(![...zip.keys()].some(k=>k.toLowerCase().includes("vba")));
 }
 const d=read(unzip(assessmentDocx(a)),"word/document.xml");assert.ok(d.includes("Likely important entity"));assert.ok(d.includes("<w:tbl>"));
});
test("all 11 individual Word policies include independent metadata and distinct titles",()=>{
 const policies=individualPolicies(a);assert.equal(policies.length,11);
 for(let i=0;i<policies.length;i++){
  const item=policyDocx(a,i),d=read(unzip(item.data),"word/document.xml");
  assert.equal(item.name,policies[i].fileName);assert.ok(d.includes(xml(policies[i].title)));
  assert.ok(d.includes("Security Lead")&&d.includes("Industrial operations")&&d.includes("Policy requirements"));
 }
 assert.throws(()=>policyDocx(a,99));
 assert.equal(unzip(individualPoliciesZip(a)).size,11);
});
test("Excel snapshot contains six useful tabs, complete controls and separated risk / regulatory rows",()=>{
 const specs=workbookSpecs(a),zip=unzip(assessmentXlsx(a)),workbook=read(zip,"xl/workbook.xml");
 assert.deepEqual(specs.map(s=>s.name),["Overview","Control crosswalk","Action plan","Regulatory review","Evidence","Candidate risks"]);
 assert.equal(specs[1].rows.length,a.metrics.total);
 assert.equal(specs[2].rows.length,a.actions.length);
 assert.equal(specs[3].rows.length,a.rows.filter(r=>r.regulatory).length);
 assert.equal(specs[4].rows.length,a.metrics.total);
 assert.equal(specs[5].rows.length,riskRegisterTable(a).length-1);
 for(const [i,s] of specs.entries()){
  assert.ok(workbook.includes(xml(s.name)));const sh=read(zip,"xl/worksheets/sheet"+(i+1)+".xml");
  assert.ok(sh.includes('showGridLines="0"'));
  if(i>0){assert.ok(sh.includes("<autoFilter")&&sh.includes('state="frozen"'))}
 }
 assert.ok(read(zip,"xl/worksheets/sheet1.xml").includes("Spreadsheet edits do not recalculate"));
});
test("malicious user values stay text in Office packages, never formulas or XML elements",()=>{
 const payload='=HYPERLINK("https://invalid.example","click") <evil>& "';
 const b=assess(profile({name:payload,serviceContext:payload}),{"GOV-01":{status:"implemented",note:payload}});
 const x=unzip(assessmentXlsx(b)),doc=read(unzip(assessmentDocx(b)),"word/document.xml");
 assert.ok(doc.includes("&lt;evil&gt;"));assert.ok(!doc.includes("<evil>"));
 const cross=read(x,"xl/worksheets/sheet2.xml");
 assert.ok(cross.includes('t="inlineStr"')&&cross.includes("=HYPERLINK")&&!cross.includes("<f>")&&!cross.includes("<evil>"));
 const relations=[...x].filter(([n])=>n.endsWith(".rels")).map(([,v])=>decoder.decode(v)).join("");
 assert.ok(!relations.includes("invalid.example"));
});
test("official references are represented as explicit click-only hyperlink relationships",()=>{
 const x=unzip(assessmentXlsx(a)),d=unzip(assessmentDocx(a));
 const xlinks=read(x,"xl/worksheets/_rels/sheet2.xml.rels"),wlinks=read(d,"word/_rels/document.xml.rels");
 assert.ok(xlinks.includes("eur-lex.europa.eu")&&xlinks.includes('TargetMode="External"'));
 assert.ok(wlinks.includes("finlex.fi")&&wlinks.includes('TargetMode="External"'));
});
test("complete package contains all 11 policies, all Office files and valid importable JSON",()=>{
 const answers={"GOV-01":{status:"implemented",note:"Reference"}};
 const b=assess(profile(),answers),z=unzip(completeDocumentationZip(b,answers));
 assert.equal(z.size,18);
 assert.ok(z.has("nis2-assessment-report.docx")&&z.has("nis2-assessment-workbook.xlsx")&&z.has("nis2-assessment.json"));
 assert.equal([...z.keys()].filter(k=>k.startsWith("policies/")).length,11);
 for(const [k,v] of z)if(/\.(docx|xlsx)$/.test(k))unzip(v);
 const imported=importData(read(z,"nis2-assessment.json"));assert.equal(imported.answers["GOV-01"].note,"Reference");
 assert.ok(read(z,"README.txt").includes("do not publish"));
});
test("conditional cloud regulation topics appear in native workbook and Word report",()=>{
 const de=assess(profile({country:"DE",activities:["cloud"],awu:120,turnover:25,balance:18}),{});
 assert.equal(de.metrics.total,112);
 const x=unzip(assessmentXlsx(de)),cross=read(x,"xl/worksheets/sheet2.xml"),doc=read(unzip(assessmentDocx(de)),"word/document.xml");
 assert.ok(cross.includes("IR-SIGNIFICANCE")&&cross.includes("IR-13-3")&&cross.includes("NAT-DE-SCOPE"));
 assert.ok(doc.includes("2024/2690 topic review")&&doc.includes("0 / 50"));
});
test("structured table and CSV retain matching references and IDs",()=>{
 const table=mappingTable(a);assert.equal(table.length-1,a.metrics.total);assert.ok(mappingCsv(a).includes('"GOV-01"'));
 assert.equal(workbookSpecs(a)[1].rows[0][0],table[1][0]);
});
