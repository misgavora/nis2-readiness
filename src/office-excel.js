import {zipStore,xml,XML} from "./office-zip.js";
import {COUNTRIES,STATUSES,SOURCES,RULESET,RELEASE} from "./catalog.js";
import {mappingTable,actionsTable,regulatoryReviewTable,evidenceTable} from "./engine.js";
import {riskRegisterTable} from "./documents.js";
const S="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const R="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const P="http://schemas.openxmlformats.org/package/2006/relationships";
const CT="http://schemas.openxmlformats.org/package/2006/content-types";
const NAVY="172E46",TEAL="136B69",PALE="EFF5F7",AMBER="FFF3D6";
const sheetType="application/vnd.openxmlformats-officedocument.spreadsheetml";
const rel=(id,type,target,external=false)=>'<Relationship Id="'+id+'" Type="'+R+'/'+type+'" Target="'+xml(target)+'"'+(external?' TargetMode="External"':'')+'/>';
const font=(size,color,bold=false,underline=false)=>'<font>'+(bold?'<b/>':'')+(underline?'<u/>':'')+'<sz val="'+size+'"/><color rgb="FF'+color+'"/><name val="Arial"/><family val="2"/></font>';
const fill=c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>';
const border=(edge,color)=>'<border><left/><right'+(edge==="right"?' style="thin"><color rgb="FF'+color+'"/></right>':'/>')+'<top/><bottom'+(edge==="bottom"?' style="thin"><color rgb="FF'+color+'"/></bottom>':'/>')+'<diagonal/></border>';
const xf=(fontId,fillId=0,borderId=0,numFmtId=0,align="left",wrap=true)=>'<xf numFmtId="'+numFmtId+'" fontId="'+fontId+'" fillId="'+fillId+'" borderId="'+borderId+'" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="'+align+'" vertical="center" wrapText="'+(wrap?1:0)+'"/></xf>';
// Style indices are stable: 0 default, 1 title, 2 subtitle, 3 header, 4/5 body,
// 6/7 percent, 8 editable tracker field, 9/10 source link, 11/12 number.
const styles=XML+'<styleSheet xmlns="'+S+'"><fonts count="5">'+font(10,NAVY)+font(14,NAVY,true)+font(10,"536A7C")+font(10,"FFFFFF",true)+font(10,TEAL,false,true)+'</fonts>'+
 '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+fill(NAVY)+fill(PALE)+fill(AMBER)+'</fills>'+
 '<borders count="3">'+border("none","")+border("bottom","8CB9B9")+border("right","FFFFFF")+'</borders>'+
 '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="13">'+
 [xf(0),xf(1,0,1,0,"left",false),xf(2),xf(3,2,2,0,"center"),xf(0),xf(0,3),xf(0,0,0,9,"right"),xf(0,3,0,9,"right"),xf(0,4),xf(4),xf(4,3),xf(0,0,0,0,"right"),xf(0,3,0,0,"right")].join("")+
 '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
const pct=n=>({value:n/100,percent:true});
const valueOf=v=>v&&typeof v==="object"&&Object.hasOwn(v,"value")?v.value:v;
const colName=i=>{let s="";for(let n=i;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
function tableSpec(name,title,table,baseWidths,tracker=[],sourceCols=[]){
 const [header,...rows]=table;
 return {name,title,header:[...header,...tracker],rows:rows.map(row=>[...row,...tracker.map(()=> "")]),widths:[...baseWidths,...tracker.map(()=>24)],editable:tracker.map((_,i)=>header.length+i),sourceCols};
}
export function workbookSpecs(a){
 const s=a.scope,m=a.metrics;
 const overview={name:"Overview",title:"NIS2 assessment overview",header:["Category","Metric","Value","Interpretation"],widths:[25,37,46,75],editable:[],sourceCols:[],summary:true,rows:[
  ["Profile","Organisation",a.profile.name||"[confirm]","One legal entity per assessment"],
  ["Profile","Jurisdiction",COUNTRIES[a.profile.country]||"[confirm]","National legal review is required"],
  ["Profile","Critical services",a.profile.serviceContext||"[confirm]","Self-reported scope"],
  ["Profile","Security programme owner",a.profile.securityRole||"[assign]","Validate accountability"],
  ["Scope","EU preliminary classification",s.label,"Not a definitive national legal determination"],
  ["Scope","Enterprise size",s.size.size,s.size.reason],
  ["Scope","National law",s.national?.law||"[confirm]","Verify current law and applicability"],
  ["Scope","Authority candidates",s.national?.candidates.join("; ")||s.national?.authority||"[confirm]","Confirm competent authority"],
  ["Progress","Total included controls",m.total,"Includes all activated assessment layers"],
  ["Progress","Assessed controls",m.answered,"Implemented, partial and missing responses"],
  ["Progress","Assessment coverage",pct(m.coverage),"Incomplete responses are not compliance evidence"],
  ...a.layers.map(l=>["Layer readiness",({baseline:"EU core",detailed:"EU detailed",national:"National review","domain-registration":"Domain registration",implementing:"2024/2690 topic review"})[l.id],pct(l.readiness),l.answered+" of "+l.total+" assessed; not compliance"]),
  ...a.workstreams.map(w=>["Open actions",w.label,w.count,"Suggested workstream; review actual risk and regulatory timing"]),
  ["Evidence","Implemented claims with references",m.evidenceReferences,"References are self-reported and unverified"],
  ["Provenance","Ruleset",RULESET,"Release "+RELEASE],
  ["Use","Snapshot","Exported assessment","Spreadsheet edits do not recalculate the web assessment; re-export after changing the app responses."]
 ]};
 const cross=tableSpec("Control crosswalk","Regulatory control crosswalk",mappingTable(a),[20,20,34,55,52,52,28,65,55],[],[4,5]);
 const actions=tableSpec("Action plan","Remediation and verification actions",actionsTable(a),[20,38,28,24,16,35,30,75,60,45],["Assigned owner","Agreed due date","Action status","Closure evidence"],[]);
 const reg=tableSpec("Regulatory review","Regulatory obligations and deadlines",regulatoryReviewTable(a),[20,38,55,52,52,28,75,30,60,56,45],["Legal review owner","Verified statutory trigger","Verified deadline","Decision / status"],[3,4]);
 const evidence=tableSpec("Evidence","Control evidence register",evidenceTable(a),[20,42,28,66,30,55,35],["Artifact location","Reviewer","Review outcome","Review date"],[]);
 const risk=tableSpec("Candidate risks","Candidate cybersecurity risk register",riskRegisterTable(a),[24,20,28,65,66,45,27,22,22,22,70,30,35,25,24],["Named risk owner","Review date"],[]);
 // The cells with [assess]/[confirm]/[pending] are editable inputs in the risk register.
 risk.editable.push(6,7,8,9,13);
 return [overview,cross,actions,reg,evidence,risk];
}
function worksheet(spec,allowed){
 const {name,title,header,rows,widths,editable,sourceCols,summary}=spec,n=header.length,last=colName(n+1),end=6+rows.length,links=[];
 function cell(ref,v,style){
  const value=valueOf(v);
  if(typeof value==="number"&&Number.isFinite(value))return '<c r="'+ref+'" s="'+style+'" t="n"><v>'+value+'</v></c>';
  if(value===undefined||value===null||value==="")return '<c r="'+ref+'" s="'+style+'"/>';
  // Inline strings, not formulas. This preserves even strings beginning with =, @, + or - safely.
  return '<c r="'+ref+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';
 }
 const body=[
  '<row r="2" ht="22" customHeight="1">'+header.map((_,i)=>cell(colName(i+2)+"2",i===0?title:"",1)).join("")+'</row>',
  '<row r="3" ht="16" customHeight="1">'+cell("B3",name,2)+'</row>',
  '<row r="5" ht="20" customHeight="1">'+cell("B5","Export snapshot",2)+cell("C5",summary?"Self-reported; not compliance":"Review and assign tracker fields",2)+'</row>',
  '<row r="6" ht="32" customHeight="1">'+header.map((h,i)=>cell(colName(i+2)+"6",h,3)).join("")+'</row>'
 ];
 for(const [i,row] of rows.entries()){
  const rn=i+7,alt=i%2===1;
  const lines=Math.max(1,...row.map((v,j)=>String(valueOf(v)??"").split("\n").reduce((sum,x)=>sum+Math.max(1,Math.ceil(x.length/Math.max(10,(widths[j]||30)*0.9))),0)));
  const height=Math.min(300,Math.max(15,lines*13+5));
  body.push('<row r="'+rn+'" ht="'+height+'" customHeight="1">'+row.map((v,j)=>{
   const ref=colName(j+2)+rn, value=valueOf(v);
   const link=sourceCols.includes(j)&&allowed.has(value);
   if(link)links.push({ref,url:value,id:"rId"+(links.length+1)});
   const style=editable.includes(j)?8:link?(alt?10:9):v?.percent?(alt?7:6):typeof value==="number"?(alt?12:11):(alt?5:4);
   return cell(ref,v,style);
  }).join("")+'</row>');
 }
 const cols='<cols><col min="1" max="1" width="2" customWidth="1"/>'+widths.map((w,i)=>'<col min="'+(i+2)+'" max="'+(i+2)+'" width="'+w+'" customWidth="1"/>').join("")+'</cols>';
 const view=summary?'<sheetView showGridLines="0" workbookViewId="0"/>':'<sheetView showGridLines="0" workbookViewId="0"><pane xSplit="2" ySplit="6" topLeftCell="C7" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="C7" sqref="C7"/></sheetView>';
 const hyperlinks=links.length?'<hyperlinks>'+links.map(l=>'<hyperlink ref="'+l.ref+'" r:id="'+l.id+'"/>').join("")+'</hyperlinks>':"";
 const worksheet=XML+'<worksheet xmlns="'+S+'" xmlns:r="'+R+'"><sheetPr><tabColor rgb="FF'+(summary?NAVY:TEAL)+'"/></sheetPr><dimension ref="A1:'+last+end+'"/><sheetViews>'+view+'</sheetViews><sheetFormatPr defaultRowHeight="15"/>'+cols+'<sheetData>'+body.join("")+'</sheetData>'+(summary?"":'<autoFilter ref="B6:'+last+Math.max(6,end)+'"/>')+hyperlinks+'<pageMargins left="0.25" right="0.25" top="0.35" bottom="0.35" header="0.15" footer="0.15"/><pageSetup orientation="landscape" paperSize="9"/></worksheet>';
 const rels=links.length?XML+'<Relationships xmlns="'+P+'">'+links.map(l=>rel(l.id,"hyperlink",l.url,true)).join("")+'</Relationships>':null;
 return {worksheet,rels};
}
export function assessmentXlsx(a){
 const specs=workbookSpecs(a), allowed=new Set([...Object.values(SOURCES),...(a.scope.national?.sources||[])].map(s=>s.url).filter(u=>u.startsWith("https://")));
 const workbook=XML+'<workbook xmlns="'+S+'" xmlns:r="'+R+'"><bookViews><workbookView activeTab="0"/></bookViews><sheets>'+specs.map((s,i)=>'<sheet name="'+xml(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join("")+'</sheets><calcPr calcId="191029" calcMode="autoNoTable" iterate="1" iterateCount="100" iterateDelta="0.001"/></workbook>';
 const rootRels=XML+'<Relationships xmlns="'+P+'">'+rel("rId1","officeDocument","xl/workbook.xml")+'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
 const wbRels=XML+'<Relationships xmlns="'+P+'">'+specs.map((s,i)=>rel("rId"+(i+1),"worksheet","worksheets/sheet"+(i+1)+".xml")).join("")+rel("rIdStyles","styles","styles.xml")+'</Relationships>';
 const types=XML+'<Types xmlns="'+CT+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+sheetType+'.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="'+sheetType+'.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'+specs.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="'+sheetType+'.worksheet+xml"/>').join("")+'</Types>';
 const core=XML+'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>NIS2 assessment workbook</dc:title><dc:creator>Misgavora NIS2 Readiness</dc:creator><dc:description>Self-reported assessment snapshot; not a compliance determination.</dc:description></cp:coreProperties>';
 const parts=[["[Content_Types].xml",types],["_rels/.rels",rootRels],["docProps/core.xml",core],["xl/workbook.xml",workbook],["xl/styles.xml",styles],["xl/_rels/workbook.xml.rels",wbRels]];
 for(const [i,s] of specs.entries()){
  const out=worksheet(s,allowed);
  parts.push(["xl/worksheets/sheet"+(i+1)+".xml",out.worksheet]);
  if(out.rels)parts.push(["xl/worksheets/_rels/sheet"+(i+1)+".xml.rels",out.rels]);
 }
 return zipStore(parts);
}
