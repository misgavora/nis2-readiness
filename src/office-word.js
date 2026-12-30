import {zipStore,xml,XML} from "./office-zip.js";
import {COUNTRIES,STATUSES,SOURCES,RULESET,RELEASE} from "./catalog.js";
import {obligations} from "./engine.js";
import {documentationPack,policyPack,individualPolicies,managementBrief} from "./documents.js";
const W="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const R="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const P="http://schemas.openxmlformats.org/package/2006/relationships";
const CT="http://schemas.openxmlformats.org/package/2006/content-types";
const NAVY="172E46",TEAL="136B69",GRAY="526579";
const wordType="application/vnd.openxmlformats-officedocument.wordprocessingml";
const rel=(id,type,target,external=false)=>'<Relationship Id="'+id+'" Type="'+R+'/'+type+'" Target="'+xml(target)+'"'+(external?' TargetMode="External"':'')+'/>';
const style=(id,name,props,rprops="",base="Normal")=>'<w:style w:type="paragraph" w:styleId="'+id+'"><w:name w:val="'+name+'"/>'+(id==="Normal"?'':'<w:basedOn w:val="'+base+'"/>')+'<w:pPr>'+props+'</w:pPr><w:rPr>'+rprops+'</w:rPr></w:style>';
const font=(size,color=NAVY,bold=false)=>'<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/><w:szCs w:val="'+size+'"/>'+(bold?'<w:b/>':'');
const styles=XML+'<w:styles xmlns:w="'+W+'"><w:docDefaults><w:rPrDefault><w:rPr>'+font(22)+'</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
 style("Normal","Normal",'<w:spacing w:after="100" w:line="264" w:lineRule="auto"/>',font(22))+
 style("Title","Title",'<w:keepNext/><w:spacing w:after="240"/>',font(38,NAVY,true))+
 style("Heading1","heading 1",'<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="100"/><w:outlineLvl w:val="0"/>',font(30,NAVY,true))+
 style("Heading2","heading 2",'<w:keepNext/><w:keepLines/><w:spacing w:before="180" w:after="80"/><w:outlineLvl w:val="1"/>',font(25,TEAL,true))+
 style("ListBullet","List Bullet",'<w:spacing w:after="80"/>',font(22))+
 style("Header","header",'<w:spacing w:after="80"/>',font(18,GRAY,true))+
 style("Footer","footer",'<w:jc w:val="center"/>',font(18,GRAY))+
 style("TableText","Table Text",'<w:spacing w:after="40" w:line="240" w:lineRule="auto"/>',font(20))+
 '</w:styles>';
const numbering=XML+'<w:numbering xmlns:w="'+W+'"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:tabs><w:tab w:val="num" w:pos="340"/></w:tabs><w:ind w:left="340" w:hanging="260"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>';
const rawRun=(v,props="")=>'<w:r>'+(props?'<w:rPr>'+props+'</w:rPr>':'')+'<w:t xml:space="preserve">'+xml(v)+'</w:t></w:r>';
const safeName=v=>String(v??"").replace(/[\r\n\t]/g," ").trim();
const knownSources=a=>[...Object.values(SOURCES),...(a.scope.national?.sources||[])];
function wordDocument(title,blocks,sourceList=[]){
 const allowed=new Set(sourceList.map(s=>s.url).filter(s=>typeof s==="string"&&s.startsWith("https://")));
 const links=new Map();
 function inline(v,bold=false){
  const str=String(v??"");const url=str.match(/https:\/\/[^\s]+$/)?.[0];
  if(url&&allowed.has(url)){
   if(!links.has(url))links.set(url,"rIdLink"+(links.size+1));
   return rawRun(str.slice(0,-url.length),bold?'<w:b/>':'')+'<w:hyperlink r:id="'+links.get(url)+'">'+rawRun("Official source",'<w:color w:val="'+TEAL+'"/><w:u w:val="single"/>')+'</w:hyperlink>';
  }
  return str.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map(x=>rawRun(x.startsWith("**")&&x.endsWith("**")?x.slice(2,-2):x,(bold||x.startsWith("**")&&x.endsWith("**"))?'<w:b/>':'')).join("");
 }
 function para(v,kind="Normal",options={}){
  return '<w:p><w:pPr><w:pStyle w:val="'+kind+'"/>'+(options.pageBreak?'<w:pageBreakBefore/>':'')+(options.bullet?'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>':'')+'</w:pPr>'+inline(v,options.bold)+'</w:p>';
 }
 function table(headers,rows,widths){
  const cols=widths||headers.map(()=>Math.floor(9500/headers.length));
  const tblPr='<w:tblPr><w:tblW w:w="'+cols.reduce((a,b)=>a+b,0)+'" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:bottom w:val="single" w:sz="4" w:color="DBE4EA"/><w:insideH w:val="single" w:sz="4" w:color="DBE4EA"/></w:tblBorders><w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr>';
  const row=(items,i)=>'<w:tr><w:trPr><w:cantSplit/>'+(i===0?'<w:tblHeader/>':'')+'</w:trPr>'+items.map((v,j)=>'<w:tc><w:tcPr><w:tcW w:w="'+cols[j]+'" w:type="dxa"/><w:shd w:fill="'+(i===0?NAVY:i%2===0?"F0F5F7":"FFFFFF")+'"/><w:vAlign w:val="top"/></w:tcPr><w:p><w:pPr><w:pStyle w:val="TableText"/>'+(i===0?'<w:keepNext/>':'')+'</w:pPr>'+rawRun(v,i===0?'<w:b/><w:color w:val="FFFFFF"/>':'')+'</w:p></w:tc>').join("")+'</w:tr>';
  return '<w:tbl>'+tblPr+'<w:tblGrid>'+cols.map(c=>'<w:gridCol w:w="'+c+'"/>').join("")+'</w:tblGrid>'+row(headers,0)+rows.map((r,i)=>row(r,i+1)).join("")+'</w:tbl>'+para("");
 }
 const body=blocks.map(b=>b.type==="table"?table(b.headers,b.rows,b.widths):para(b.text,b.style,b)).join("");
 const document=XML+'<w:document xmlns:w="'+W+'" xmlns:r="'+R+'"><w:body>'+body+'<w:sectPr><w:headerReference w:type="default" r:id="rId3"/><w:footerReference w:type="default" r:id="rId4"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1200" w:right="1200" w:bottom="1200" w:left="1200" w:header="540" w:footer="540" w:gutter="0"/></w:sectPr></w:body></w:document>';
 const header=XML+'<w:hdr xmlns:w="'+W+'"><w:p><w:pPr><w:pStyle w:val="Header"/></w:pPr>'+rawRun("MISGAVORA     NIS2 READINESS",'<w:b/><w:color w:val="'+TEAL+'"/>')+'</w:p></w:hdr>';
 const footer=XML+'<w:ftr xmlns:w="'+W+'"><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr>'+rawRun("Draft for review   |   Page ")+'<w:fldSimple w:instr="PAGE"><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>';
 const types=XML+'<Types xmlns="'+CT+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+wordType+'.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="'+wordType+'.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="'+wordType+'.numbering+xml"/><Override PartName="/word/header1.xml" ContentType="'+wordType+'.header+xml"/><Override PartName="/word/footer1.xml" ContentType="'+wordType+'.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
 const rootRels=XML+'<Relationships xmlns="'+P+'">'+rel("rId1","officeDocument","word/document.xml")+'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
 const docRels=XML+'<Relationships xmlns="'+P+'">'+rel("rId1","styles","styles.xml")+rel("rId2","numbering","numbering.xml")+rel("rId3","header","header1.xml")+rel("rId4","footer","footer1.xml")+[...links].map(([url,id])=>rel(id,"hyperlink",url,true)).join("")+'</Relationships>';
 const core=XML+'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+xml(title)+'</dc:title><dc:creator>Misgavora NIS2 Readiness</dc:creator><dc:description>Draft for validation and approval</dc:description></cp:coreProperties>';
 return zipStore([["[Content_Types].xml",types],["_rels/.rels",rootRels],["word/document.xml",document],["word/styles.xml",styles],["word/numbering.xml",numbering],["word/header1.xml",header],["word/footer1.xml",footer],["word/_rels/document.xml.rels",docRels],["docProps/core.xml",core]]);
}
const p=(text,style="Normal",props={})=>({text,style,...props});
function parseMarkdown(md){
 let seen=false;const blocks=[];
 for(let line of md.split(/\r?\n/)){
  line=line.trim();if(!line||line==="---")continue;
  if(/^# /.test(line)){blocks.push(p(line.slice(2),seen?"Heading1":"Title",{pageBreak:seen}));seen=true;}
  else if(/^## /.test(line)){blocks.push(p(line.slice(3),"Heading1"));}
  else if(/^### /.test(line)){blocks.push(p(line.slice(4),"Heading2"));}
  else if(line.startsWith("- "))blocks.push(p(line.slice(2),"ListBullet",{bullet:true}));
  else if(line.length<75&&line.endsWith(":"))blocks.push(p(line,"Heading2"));
  else blocks.push(p(line));
 }
 return blocks;
}
export function policySuiteDocx(a){return wordDocument("Cybersecurity policy suite",parseMarkdown(policyPack(a)),knownSources(a))}
export function documentationDocx(a){return wordDocument("NIS2 working documentation",parseMarkdown(documentationPack(a)),knownSources(a))}
export function managementDocx(a){return wordDocument("Management decision and compliance roadmap",parseMarkdown(managementBrief(a)),knownSources(a))}
export function policyDocx(a,index){
 const item=individualPolicies(a)[index];
 if(!item)throw new Error("Unknown policy.");
 return {name:item.fileName,data:wordDocument(item.title,parseMarkdown(item.markdown),knownSources(a))};
}
export function assessmentDocx(a){
 const {profile,scope:s,metrics:m}=a, sources=knownSources(a);
 const layerLabels={baseline:"EU core",detailed:"EU detailed",national:"National review","domain-registration":"Domain registration",implementing:"2024/2690 topic review"};
 const blocks=[p("NIS2 assessment report","Title"),p(safeName(profile.name)||"Unnamed organisation","Heading2"),
 p("Jurisdiction: "+(COUNTRIES[profile.country]||"[confirm]")),p("Services: "+(safeName(profile.serviceContext)||"[confirm]")),p("Security programme owner: "+(safeName(profile.securityRole)||"[assign]")),p("Ruleset: "+RULESET+"; release "+RELEASE),p("**DRAFT — self-assessment, not a legal determination, audit or certification.** Validate national scope and implementation, evidence and approval before use."),
 p("Executive summary","Heading1"),p(s.label+" (EU preliminary screen). "+s.reasons.join(" ")),
 {type:"table",headers:["Assessment layer","Assessed / total","Readiness indicator"],widths:[4900,2200,2400],rows:a.layers.map(l=>[layerLabels[l.id],l.answered+" / "+l.total,l.readiness+"%"])},
 p("Assessment coverage: "+m.coverage+"%; "+m.answered+" of "+m.total+" controls assessed. Unknown and unvalidated not-applicable items score zero. These indicators are not compliance percentages."),
 p("Open actions","Heading1"),{type:"table",headers:["Workstream","Open items"],widths:[7100,2400],rows:a.workstreams.map(w=>[w.label,w.count])},
 p("Organisation and legal scope","Heading1"),p("Size: "+s.size.size+"; adjusted/stable figures self-reported: "+(s.size.verified?"yes":"not confirmed")),p("Selected activities:"),...s.selected.map(x=>p(x.label+" ("+x.ref+")","ListBullet",{bullet:true})),...s.reviews.map(x=>p(x,"ListBullet",{bullet:true})),
 p("National implementation review","Heading1"),
 ...(s.national?[p(s.national.law),p("Authority: "+s.national.authority),...(s.national.candidates.length?[p("Possible sector supervisors: "+s.national.candidates.join("; ")+" [confirm]")]:[]),p("Independent national legal review pending. Research snapshot: "+s.national.reviewed),...s.national.notes.map(x=>p(x,"ListBullet",{bullet:true}))]:[p("[Select a Member State and validate local law.]")]),
 p("Regulatory obligations to validate","Heading1"),...obligations(s).map(x=>p(x,"ListBullet",{bullet:true})),
 p("Regulatory actions","Heading1"),
 ...a.actions.filter(r=>r.workstream==="regulatory").map(r=>p(r.id+" ("+r.ref+"): "+r.action+" Suggested owner: "+r.owner+". Confirm statutory trigger and deadline.","ListBullet",{bullet:true})),
 p("Implementation gaps","Heading1"),
 ...(a.actions.some(r=>r.workstream==="implementation")?a.actions.filter(r=>r.workstream==="implementation").map(r=>p(r.id+": "+r.action+" Suggested owner: "+r.owner+". Proposed target: "+r.deadline+".","ListBullet",{bullet:true})):[p("No gaps identified from assessed responses; unassessed items remain open.")]),
 p("Evidence and follow-up","Heading1"),p("Implemented controls with a reference: "+m.evidenceReferences+". References are self-reported and unverified. Use the accompanying Excel workbook to assign owners, confirm due dates, collect evidence and assess candidate risks."),
 p("Official source links","Heading1"),...sources.map(x=>p(x.title+": "+x.url,"ListBullet",{bullet:true})),
 p("Approval record","Heading1"),p("Accountable management body: [name / decision / date]"),p("Legal and compliance: [scope decision / approval / date]"),p("Security programme owner: [name / decision / date]")];
 return wordDocument("NIS2 assessment report",blocks,sources);
}
