import {COUNTRIES, ACTIVITIES, DOMAINS, STATUSES, SOURCES} from "./catalog.js";
import {initialProfile, scope, assess, applicableControls, reportData, importData, actionsCsv, evidenceCsv, obligations, mappingCsv, regulatoryReviewCsv, WORKSTREAMS} from "./engine.js";
import {documentationPack,policyPack,riskRegisterCsv,managementBrief,individualPolicies} from "./documents.js";
import {assessmentDocx,documentationDocx,policySuiteDocx,managementDocx,policyDocx,assessmentXlsx,completeDocumentationZip,individualPoliciesZip,DOCX_MIME,XLSX_MIME} from "./office.js";
const legalText=s=>String(s).replace(/§§\s*/g,"Sections ").replace(/§\s*/g,"Section ");
const $=id=>document.getElementById(id);
const el=(tag,attrs={},...children)=>{
 const x=document.createElement(tag);
 for(const [k,v] of Object.entries(attrs)){
  if(k==="class")x.className=v;
  else if(k==="text")x.textContent=v;
  else if(k.startsWith("on")&&typeof v==="function")x.addEventListener(k.slice(2),v);
  else if(k==="checked"||k==="open"||k==="disabled")x[k]=v;
  else if(v!==undefined&&v!==null)x.setAttribute(k,String(v));
 }
 for(const c of children.flat()) if(c!==null&&c!==undefined)x.append(c instanceof Node?c:document.createTextNode(String(c)));
 return x;
};
let profile=initialProfile(), answers={}, current="profile", openDomains=new Set(["gov"]), toastTimer;
const btn=(label,action,kind="secondary")=>el("button",{class:kind,type:"button",onclick:action},label);
const para=(s,klass="muted")=>el("p",{class:klass},s);
const heading=(title,subtitle)=>[el("h1",{},title),para(subtitle,"lead")];
const panel=(title,...children)=>el("section",{class:"panel"},el("h2",{},title),...children);
const list=items=>el("ul",{},items.map(x=>el("li",{},x)));
const options=(obj)=>Object.entries(obj).map(([value,label])=>el("option",{value},label));
const yn={unknown:"Not sure",yes:"Yes",no:"No"};
function setProfile(key,value){profile[key]=value;updateProgress();if(key==="country"||key==="depth")updateCountry();}
function field(key,label,kind="text",help="",choices=null,attrs={}){
 const id="profile-"+key;
 let input=choices?el("select",{id,onchange:e=>setProfile(key,e.target.value)},options(choices)):
 el("input",{id,type:kind,...attrs,value:profile[key],oninput:e=>setProfile(key,e.target.value)});
 input.value=profile[key];
 return el("div",{class:"field"},el("label",{for:id},label),input,help?el("small",{},help):null);
}
function toast(message){
 $("toast").textContent=message;$("toast").hidden=false;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{$("toast").hidden=true;},3800);
}
function updateProgress(){
 const {metrics:m}=assess(profile,answers);
 $("progress-text").textContent=m.answered+" / "+m.total;
 $("progress").max=m.total;$("progress").value=m.answered;
}
function show(step){
 current=step;
 for(const s of ["profile","controls","results"])$(s).hidden=s!==step;
 document.querySelectorAll("#steps button").forEach(b=>{
  b.classList.toggle("active",b.dataset.step===step);
  if(b.dataset.step===step)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");
 });
 if(step==="profile")renderProfile();
 if(step==="controls")renderControls();
 if(step==="results")renderResults();
 updateProgress();window.scrollTo({top:0,behavior:"instant"});
}
document.querySelectorAll("#steps button").forEach(b=>b.addEventListener("click",()=>show(b.dataset.step)));
function countryPanel(s){
 const n=s.national;
 if(!n)return el("div",{class:"panel intro"},el("strong",{},"Select a Member State"),para("A source-linked national review pack will be added to the EU assessment.","help"));
 return el("section",{class:"panel country-panel"},el("div",{class:"row"},el("h2",{},n.name+" — national review"),el("span",{class:"chip"},n.status==="preparatory"?"Preparatory / law verification":"Source-linked review")),
  para(n.law,"country-law"),para("Authority: "+n.authority,"help"),
  n.candidates.length?para("Possible sector supervisors: "+n.candidates.join("; ")+". Confirm the correct authority.","help"):null,
  para("Research snapshot: "+n.reviewed+(n.effective?" · Selected law effective: "+n.effective:"")+" · Independent national legal review pending.","help"),
  list(n.notes.map(legalText)),el("div",{class:"sources"},n.sources.map(src=>el("a",{href:src.url,target:"_blank",rel:"noopener noreferrer"},src.title))));
}
function updateCountry(){const host=$("country-preview");if(host)host.replaceChildren(countryPanel(scope(profile)));}
function renderProfile(){
 const root=$("profile");root.replaceChildren(...heading("Is your organisation in scope?","Answer a few questions to screen your entity against the EU NIS2 baseline. You can leave uncertain facts unknown."));
 const intro=el("div",{class:"panel intro"},el("strong",{},"One legal entity at a time"),para("Use its actual services and operations, not only its trading name or group sector. National implementation and legal exceptions still require confirmation.","help"));
 root.append(intro,panel("Organisation profile",el("div",{class:"grid"},
  field("name","Organisation name (optional)","text","A pseudonym is fine.",null,{maxlength:160,autocomplete:"off"}),
  field("country","Relevant EU Member State","select","Select one for this assessment; check all relevant countries separately.",{"":"Select country",...COUNTRIES}),
  field("eu","Provides services or conducts activities in the EU?","select","This includes relevant cross-border activity.",yn),
  field("depth","Assessment depth","select","Guided: 34 core controls. Detailed: 24 additional prompts. National and applicable digital-service topics are added automatically.",{guided:"Guided assessment",detailed:"Detailed assessment"}),
  field("securityRole","Security programme owner (optional)","text","Used in draft documentation.",null,{maxlength:160}),
  field("serviceContext","Critical services / systems (optional)","text","Used to personalise draft documents; no sensitive details needed.",null,{maxlength:600})
  )));
 root.append(el("div",{id:"country-preview"},countryPanel(scope(profile))));
 const chips=el("div",{class:"selected-chips","aria-live":"polite"});
 const sectorBox=el("div",{});
 const updateChips=()=>{
  chips.replaceChildren(...(profile.activities.length?ACTIVITIES.filter(a=>profile.activities.includes(a.id)).map(a=>el("span",{class:"chip"},a.label)): [el("span",{class:"help"},"No activities selected.")]));
  sectorBox.querySelectorAll("details").forEach(d=>{
   const ids=ACTIVITIES.filter(a=>a.sector===d.dataset.sector).map(a=>a.id);
   const count=ids.filter(id=>profile.activities.includes(id)).length;
   d.querySelector(".count").textContent=count?count+" selected":"";
  });
 };
 for(const sector of [...new Set(ACTIVITIES.map(a=>a.sector))]){
  const choices=ACTIVITIES.filter(a=>a.sector===sector);
  const d=el("details",{class:"sector","data-sector":sector,open:choices.some(a=>profile.activities.includes(a.id))},
   el("summary",{},el("span",{class:"summary-name"},sector),el("span",{class:"count"})),
   el("div",{class:"checks"},choices.map(a=>el("label",{class:"activity-label"},
    el("input",{type:"checkbox",value:a.id,checked:profile.activities.includes(a.id),onchange:e=>{
     profile.activities=e.target.checked?[...new Set([...profile.activities,a.id])]:profile.activities.filter(x=>x!==a.id);
     updateChips();updateProgress();updateCountry();
    }}),el("span",{},a.label,el("small",{},a.ref))
   )))
  );
  sectorBox.append(d);
 }
 const search=el("input",{type:"search",placeholder:"Find an activity, e.g. machinery, cloud or food","aria-label":"Filter business activities",oninput:e=>{
  const q=e.target.value.toLowerCase().trim();
  sectorBox.querySelectorAll("details").forEach(d=>{
   let any=false;
   d.querySelectorAll("label").forEach(l=>{l.hidden=!!q&&!l.textContent.toLowerCase().includes(q)&&!d.dataset.sector.toLowerCase().includes(q);any ||= !l.hidden;});
   d.hidden=!any;if(q&&any)d.open=true;
  });
 }});
 updateChips();
 root.append(panel("Business activities",para("Select every matching entity type. A general sector label alone is not sufficient; review the legal definition if unsure.","help"),search,chips,sectorBox));
 root.append(panel("Enterprise size",
 para("Use annual work units (AWU), turnover and total assets for the relevant accounting periods, adjusted for linked and partner enterprises where applicable. Financial inputs are in millions of euros.","help"),
 el("div",{class:"grid grid3"},
  field("awu","Annual work units","number","Not simply the headcount.",null,{min:0,step:"any",placeholder:"e.g. 120"}),
  field("turnover","Annual turnover (€m)","number","Leave blank if unknown.",null,{min:0,step:"any",placeholder:"e.g. 22"}),
  field("balance","Balance sheet total (€m)","number","Leave blank if unknown.",null,{min:0,step:"any",placeholder:"e.g. 15"})
 ),el("div",{class:"grid"},
  field("aggregation","Have linked/partner enterprises been considered?","select","Select confirmed only after applying the SME rules.",{unknown:"Not sure",confirmed:"Confirmed / autonomous enterprise",unadjusted:"No / group figures not adjusted"}),
  field("sizeStable","Is size status confirmed under the accounting-period rule?","select","Consider two consecutive periods or the new-enterprise estimate.",{unknown:"Not sure",confirmed:"Confirmed",changed:"Recent size change / not verified"})
  )));
 root.append(panel("Special legal considerations",el("div",{class:"grid"},
  field("designation","Designation by a competent authority","select","Includes critical entities and exceptional inclusion.",{unknown:"Not checked",none:"No identified designation or trigger",essential:"Essential entity",important:"Important entity",cer:"Critical entity under CER",prior:"Prior NIS1 essential-services operator",possible:"Potential exceptional designation / sole provider"}),
  field("exemption","Possible Article 2 exemption?","select","Examples: national security, defence or permitted national exemptions.",{unknown:"Not checked",none:"No known exemption",possible:"Possible exemption"}),
  field("sectorLaw","Equivalent sector-specific EU rules?","select","For example, DORA. Applicable provisions require legal review.",{unknown:"Not checked",none:"No known equivalent legislation",possible:"Possibly applies"})
  )),el("div",{class:"toolbar"},btn("Continue to security controls",()=>show("controls"),"primary"),btn("View preliminary results",()=>show("results"))));
}
function renderControls(){
 const root=$("controls"), qs=applicableControls(profile), sc=scope(profile), defs=assess(profile,answers).domains;
 root.replaceChildren(...heading("Assess your security measures","Choose the closest current state for each question. Add a reference or note if available; no document upload is required."),
 el("div",{class:"panel intro"},el("strong",{},sc.label),para("Answer what you know. Unknown and proposed non-applicable items remain unresolved; a readiness score is not a compliance verdict.","help")));
 const counts={};
 const refresh=d=>{
  const rows=qs.filter(q=>q.domain===d);
  counts[d].textContent=rows.filter(q=>["implemented","partial","missing"].includes(answers[q.id]?.status)).length+" / "+rows.length+" assessed";
  updateProgress();
 };
 for(const d of defs){
  const questions=qs.filter(q=>q.domain===d.id);if(!questions.length)continue;
  counts[d.id]=el("span",{class:"count"});
  const details=el("details",{class:"domain",open:openDomains.has(d.id),ontoggle:e=>{if(e.target.open)openDomains.add(d.id);else openDomains.delete(d.id);}},
    el("summary",{},el("span",{class:"summary-name"},el("b",{},d.title),el("small",{},d.ref)),counts[d.id]));
  for(const q of questions){
   const a=answers[q.id]||{status:"unknown",note:""};
   const status=el("select",{id:q.id+"-status",onchange:e=>{
    answers[q.id]={status:e.target.value,note:answers[q.id]?.note||""};refresh(d.id);
   }},options(STATUSES));status.value=a.status;
   const note=el("textarea",{id:q.id+"-note",rows:2,maxlength:2000,placeholder:"e.g. policy reference, owner, gap",oninput:e=>{
    answers[q.id]={status:answers[q.id]?.status||"unknown",note:e.target.value};
   }});note.value=a.note;
   details.append(el("div",{class:"control"},el("div",{},el("span",{class:"controlid"},q.id+" · "+legalText(q.ref)),para(q.question,"question"),q.nationalRef&&q.layer!=="national"?para("National cross-reference: "+legalText(q.nationalRef),"help"):null,para("Suggested evidence: "+q.evidence,"evidence")),
   el("div",{class:"field"},el("label",{for:q.id+"-status"},"Current state"),status,el("label",{for:q.id+"-note",class:"note-label"},"Evidence reference / note (optional)"),note)));
  }
  refresh(d.id);root.append(details);
 }
 root.append(el("div",{class:"toolbar"},btn("Generate assessment",()=>show("results"),"primary"),btn("Back to organisation",()=>show("profile"))));
}
function metric(label,value,sub){return el("div",{class:"metric"},el("span",{},label),el("b",{},value),el("small",{},sub));}
function download(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type}));
 const a=el("a",{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportJson(){download("nis2-assessment.json",JSON.stringify(reportData(profile,answers),null,2),"application/json");toast("Assessment exported. Keep it in a secure location.");}
function reportTable(headers,rows){
 return el("div",{class:"table-wrap"},el("table",{},el("thead",{},el("tr",{},headers.map(h=>el("th",{scope:"col"},h)))),el("tbody",{},rows.map(r=>el("tr",{},r.map(c=>el("td",{},c)))))));
}
function renderResults(){
 const root=$("results"), a=assess(profile,answers), s=a.scope,m=a.metrics;
 root.replaceChildren(...heading("Your NIS2 assessment", (profile.name.trim()||"Unnamed organisation")+" · "+(COUNTRIES[profile.country]||"Country not selected")+" · EU + national review"));
 root.append(el("p",{class:"print-only"},"Generated "+new Date().toLocaleDateString()+" · Ruleset "+a.ruleset));
 const choice=el("select",{id:"word-policy-choice","aria-label":"Choose individual policy"},individualPolicies(a).map((item,i)=>el("option",{value:i},item.title)));
 const safeExport=(name,make,type)=>{try{download(name,make(),type);toast("Export created locally. Keep it in a secure location.");}catch(error){toast("Could not create export. Try saving the assessment JSON first.");}};
 const officeBox=panel("Download documentation and registers",
  para("Editable Word and Excel files generated locally. The complete ZIP also contains individual policies and an importable assessment JSON. Exports may contain sensitive details; store securely.","help"),
  el("div",{class:"toolbar"},btn("Download complete package (ZIP)",()=>safeExport("nis2-documentation-package.zip",()=>completeDocumentationZip(a,answers),"application/zip"),"primary"),
  btn("Assessment report (Word)",()=>safeExport("nis2-assessment-report.docx",()=>assessmentDocx(a),DOCX_MIME)),
  btn("Assessment workbook (Excel)",()=>safeExport("nis2-assessment-workbook.xlsx",()=>assessmentXlsx(a),XLSX_MIME)),
  btn("Working documentation (Word)",()=>safeExport("nis2-draft-documentation.docx",()=>documentationDocx(a),DOCX_MIME)),
  btn("Policy suite (Word)",()=>safeExport("nis2-policy-suite.docx",()=>policySuiteDocx(a),DOCX_MIME)),
  btn("Management brief (Word)",()=>safeExport("nis2-management-brief.docx",()=>managementDocx(a),DOCX_MIME))),
  el("div",{class:"policy-download"},el("div",{class:"field"},el("label",{for:"word-policy-choice"},"Individual policy"),choice),btn("Download selected policy",()=>{const i=Number(choice.value);try{const item=policyDocx(a,i);download(item.name,item.data,DOCX_MIME);toast("Policy draft exported.");}catch{toast("Could not create the policy draft.");}}),btn("All individual policies (ZIP)",()=>safeExport("nis2-individual-policies.zip",()=>individualPoliciesZip(a),"application/zip"))));
 officeBox.classList.add("no-print");
 root.append(officeBox);
 root.append(el("div",{class:"toolbar no-print"},
  btn("Print / save PDF",()=>window.print(),"primary"),
  btn("Export actions CSV",()=>download("nis2-action-plan.csv",actionsCsv(a),"text/csv;charset=utf-8")),
  btn("Export evidence CSV",()=>download("nis2-evidence-checklist.csv",evidenceCsv(a),"text/csv;charset=utf-8")),
  btn("Export regulatory review",()=>download("nis2-regulatory-review.csv",regulatoryReviewCsv(a),"text/csv;charset=utf-8")),
  btn("Export regulatory crosswalk",()=>download("nis2-regulatory-crosswalk.csv",mappingCsv(a),"text/csv;charset=utf-8")),
  btn("Download draft documentation",()=>download("nis2-draft-documentation.md",documentationPack(a),"text/markdown;charset=utf-8")),
  btn("Download policy suite",()=>download("nis2-policy-suite.md",policyPack(a),"text/markdown;charset=utf-8")),
  btn("Export candidate risk register",()=>download("nis2-risk-register.csv",riskRegisterCsv(a),"text/csv;charset=utf-8")),
  btn("Download management brief",()=>download("nis2-management-brief.md",managementBrief(a),"text/markdown;charset=utf-8")),
  btn("Save JSON",exportJson)
 ));
 root.append(el("div",{class:"panel scope-card "+s.outcome},el("div",{class:"row"},el("h2",{},s.label),el("span",{class:"chip"},s.classification==="review"?"Not confirmed":s.classification)),
  para("EU-level screening only • "+(s.size.size==="unknown"?"Size unknown":s.size.size==="small"?"Micro/small-size screen":s.size.size+" enterprise-size screen")+(s.size.verified?"":" (unconfirmed)"),"help"),
  list(s.reasons),
  s.selected.length?el("div",{class:"selected-chips"},s.selected.map(x=>el("span",{class:"chip"},x.sector+" · "+x.ref))):null));
 root.append(el("div",{class:"metrics"},
  metric("Core readiness",a.layers.find(l=>l.id==="baseline").readiness+"%","34 baseline controls · self-reported"),
  metric("Assessment coverage",m.coverage+"%",m.answered+" of "+m.total+" controls assessed"),
  metric("Open actions",a.actions.length,a.actions.filter(r=>r.priority==="P1").length+" identified urgent gaps; "+(m.unknown+m.na)+" unanswered / unresolved N/A")
 ));
 root.append(el("div",{class:"warning"},"Not a compliance percentage or legal determination. Unknown and unvalidated not-applicable answers score zero; evidence references are self-reported and not verified. "+(s.outcome!=="likely"?"Controls may be used voluntarily while applicability is unresolved.":"Confirm applicable national rules.")));
 root.append(countryPanel(s));
 root.append(panel("Open action breakdown",reportTable(["Workstream","Open items"],a.workstreams.map(w=>[w.label,w.count]))));
 root.append(panel("Assessment layers",para("Separate indicators prevent a country-review or implementing-regulation answer from being confused with core readiness.","help"),reportTable(["Layer","Assessed","Readiness (not compliance)"],a.layers.map(l=>[({baseline:"EU core",detailed:"EU detailed",national:"National review","domain-registration":"Domain registration",implementing:"2024/2690 topic review"})[l.id],l.answered+"/"+l.total,l.readiness+"%"]))));
 root.append(panel("Readiness by requirement",...a.domains.map(d=>el("div",{class:"heat"},el("div",{class:"heat-label"},d.title,el("div",{class:"help"},legalText(d.ref)+" · "+d.assessed+"/"+d.total+" assessed")),el("progress",{value:d.score,max:100,"aria-label":d.title+" readiness"}),el("b",{},d.score+"%")))));
 root.append(panel("Verify before relying on scope",list(s.reviews),el("p",{class:"help"},el("a",{href:SOURCES.national.url,target:"_blank",rel:"noopener noreferrer"},"Official European Commission national implementation information"))));
 root.append(panel("Key obligations to validate",list(obligations(s))));
 const legalRows=a.actions.filter(r=>r.workstream==="regulatory"), otherRows=a.actions.filter(r=>r.workstream!=="regulatory");
 root.append(panel("Regulatory obligations — validate promptly",para("Confirm the competent authority, applicable requirements and statutory deadlines. Do not wait for the ordinary remediation schedule.","help"),
 legalRows.length?reportTable(["Control / reference","Status","Required validation","Suggested owner","Evidence"],legalRows.map(r=>[r.id+" · "+legalText(r.ref),STATUSES[r.status],r.action,r.owner,r.evidence])):para("No open regulatory checks in the supplied answers. Independently validate.")));
 const actionPanel=el("section",{class:"panel action-panel"},
  el("h2",{},"Prioritised remediation plan"),
  para("Illustrative targets from the assessment date, not legal deadlines. Review real risk, resources and statutory requirements with accountable owners.","help"),
  otherRows.length?reportTable(["Priority / target","Control & gap","Workstream","Recommended action","Suggested owner","Evidence required"],otherRows.map(r=>[
   el("div",{},el("span",{class:"priority "+r.priority},r.priority),el("div",{class:"help"},r.deadline)),
   el("div",{},el("strong",{},r.id+" · "+legalText(r.ref)),STATUSES[r.status]),
   WORKSTREAMS[r.workstream],r.action,r.owner,r.evidence
  ])):para("No unresolved items under these self-reported answers. Independently validate the implementation and evidence.")
 );
 root.append(actionPanel);
 root.append(el("section",{class:"panel action-panel"},el("h2",{},"Evidence checklist"),
  para(m.evidenceReferences+" of "+m.total+" controls have an implemented claim with a reference. References are not independent assurance.","help"),
  reportTable(["Control / reference","Current state","Expected evidence","Reference / notes"],a.rows.map(r=>[
   el("div",{},el("strong",{},r.id),legalText(r.ref)),STATUSES[r.status],r.evidence,r.note||"Not provided"
  ]))));
 root.append(panel("Legal sources & limitations",
  para("Ruleset "+a.ruleset+". EU screening with source-linked national review and conditional topic mapping. No national legal conclusion or exhaustive clause-by-clause assurance; verify current laws, sector provisions and evidence.","help"),
  el("div",{class:"sources"},Object.values(SOURCES).map(src=>el("a",{href:src.url,target:"_blank",rel:"noopener noreferrer"},src.title))),
  el("div",{class:"toolbar"},btn("Review answers",()=>show("controls")),btn("Edit organisation",()=>show("profile")))));
}
$("save").onclick=exportJson;
$("import").onclick=()=>$("file").click();
$("file").onchange=async e=>{
 const f=e.target.files[0];e.target.value="";if(!f)return;
 if(f.size>4*1024*1024){toast("File too large. Import a NIS2 assessment JSON of up to 4 MB.");return;}
 try{
  const data=importData(await f.text());
  if(!confirm("Replace your current in-memory assessment with the imported assessment?"))return;
  profile=data.profile;answers=data.answers;show("profile");toast("Assessment imported.");
 }catch{toast("Could not import. Select a valid NIS2 assessment JSON.");}
};
$("reset").onclick=()=>{if(confirm("Clear this assessment? Export it first if you need a copy.")){profile=initialProfile();answers={};openDomains=new Set(["gov"]);show("profile");toast("Assessment cleared.");}};
$("example").onclick=()=>{
 if(!confirm("Load a fictional example and replace current responses?"))return;
 profile={...initialProfile(),name:"Northstar Engineering (fictional)",country:"FI",eu:"yes",activities:["machinery"],awu:420,turnover:85,balance:63,aggregation:"confirmed",sizeStable:"confirmed",designation:"none",exemption:"none",sectorLaw:"none"};
 answers={"GOV-01":{status:"partial",note:"Example: oversight cadence not established"},"RISK-01":{status:"partial",note:"Example: IT risks listed; OT coverage pending"},"INC-01":{status:"implemented",note:"Example: incident response plan v1"},"BC-02":{status:"implemented",note:"Example: restore test record"},"SUP-01":{status:"missing",note:"Example: critical supplier inventory missing"},"COM-01":{status:"partial",note:"Example: remote MFA enabled; admin gaps"},"REP-02":{status:"missing",note:"Example: no tested regulator reporting process"}};
 show("results");toast("Fictional sample loaded.");
};
show("profile");
