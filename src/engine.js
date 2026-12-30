import {ACTIVITIES, CONTROLS, DOMAIN_ONLY_CONTROLS, DOMAINS, COUNTRIES, STATUSES, RELEASE, RULESET, SOURCES} from "./catalog.js";
import {countryPack,nationalControls,allNationalControls} from "./countries.js";
import {DETAIL_CONTROLS,IR_CONTROLS,EXTRA_DOMAINS,decorate} from "./mapping.js";
export const initialProfile = () => ({
 name:"",country:"",depth:"guided",securityRole:"",serviceContext:"",eu:"unknown",activities:[],awu:"",turnover:"",balance:"",
 aggregation:"unknown",sizeStable:"unknown",designation:"unknown",exemption:"unknown",sectorLaw:"unknown"
});
const oneOf = (value,values) => values.includes(value) ? value : "unknown";
const number = x => ((typeof x==="number"||typeof x==="string"&&x.trim()!=="") && Number.isFinite(Number(x)) && Number(x)>=0) ? Number(x) : null;
export function sanitizeProfile(value={}) {
 const v = value && typeof value === "object" ? value : {};
 return {
  name: typeof v.name==="string"?v.name.slice(0,160):"",
  country:typeof v.country==="string"&&Object.hasOwn(COUNTRIES,v.country)?v.country:"",
  depth:v.depth==="detailed"?"detailed":"guided",
  securityRole:typeof v.securityRole==="string"?v.securityRole.slice(0,160):"",
  serviceContext:typeof v.serviceContext==="string"?v.serviceContext.slice(0,600):"",
  eu:oneOf(v.eu,["yes","no","unknown"]),
  activities:Array.isArray(v.activities)?[...new Set(v.activities.filter(id=>ACTIVITIES.some(a=>a.id===id)))]:[],
  awu:number(v.awu)??"",turnover:number(v.turnover)??"",balance:number(v.balance)??"",
  aggregation:oneOf(v.aggregation,["confirmed","unknown","unadjusted"]),
  sizeStable:oneOf(v.sizeStable,["confirmed","unknown","changed"]),
  designation:oneOf(v.designation,["none","essential","important","cer","prior","possible","unknown"]),
  exemption:oneOf(v.exemption,["none","possible","unknown"]),
  sectorLaw:oneOf(v.sectorLaw,["none","possible","unknown"])
 };
}
// Three-valued Boolean logic preserves uncertainty where the relevant inputs are missing.
const AND=(a,b)=>a===false||b===false?false:a===true&&b===true?true:null;
const OR=(a,b)=>a===true||b===true?true:a===false&&b===false?false:null;
const LT=(x,y)=>x===null?null:x<y;
const LE=(x,y)=>x===null?null:x<=y;
export function enterpriseSize(raw) {
 const p=sanitizeProfile(raw), h=number(p.awu), t=number(p.turnover), b=number(p.balance);
 const small=AND(LT(h,50),OR(LE(t,10),LE(b,10)));
 const mediumCeiling=AND(LT(h,250),OR(LE(t,50),LE(b,43)));
 let size=small===true?"small":mediumCeiling===false?"large":small===false&&mediumCeiling===true?"medium":"unknown";
 const verified=p.aggregation==="confirmed"&&p.sizeStable==="confirmed";
 return {size,verified,small,mediumCeiling,reason: verified ? "Inputs marked as adjusted and stable (self-reported)." :
 "Check annual work units, partner/linked-company figures and the two-accounting-period rule (or new-enterprise estimate)."};
}
export function scope(raw) {
 const p=sanitizeProfile(raw), size=enterpriseSize(p), selected=ACTIVITIES.filter(a=>p.activities.includes(a.id)),
 annex=selected.filter(a=>a.annex>0), domainRegistration=selected.some(a=>a.domainOnly||a.id==="tld"),
 annexI=annex.some(a=>a.annex===1), special=annex.some(a=>a.always), other=selected.some(a=>a.id==="other"),
 designated=["essential","important","cer"].includes(p.designation);
 const reasons=[], reviews=[];
 let classification="review",label="More information needed", outcome="review";
 if(p.eu==="no") {
  outcome="unlikely";label="No EU activity reported";
  reasons.push("Article 2 generally requires services or activities within the EU. Verify cross-border and EU-directed services before relying on this result.");
  if(designated){outcome="review";label="Conflicting scope answers";reviews.push("A designation was reported despite no EU activity; verify with the competent authority.");}
 } else if(p.eu==="unknown") {
  reasons.push("Confirm whether the entity provides services or carries out activities within the EU.");
 } else if(p.designation==="cer"||p.designation==="essential") {
  classification="essential";outcome="likely";label="Likely essential entity";reasons.push("Reported critical-entity or essential designation (Art. 2–3); validate official determination.");
 } else if(p.designation==="important") {
  classification="important";outcome="likely";label="Likely important entity";reasons.push("Reported important-entity designation (Art. 2–3); validate official determination.");
  if(annex.some(a=>a.essential)||annexI&&size.size==="large"&&size.verified||annex.some(a=>a.mediumEssential)&&size.size==="medium"&&size.verified){
   classification="review";outcome="review";label="Conflicting entity classification";reviews.push("Reported important designation conflicts with a potential essential category.");
  }
 } else if(annex.some(a=>a.essential)) {
  classification="essential";outcome="likely";label="Likely essential entity";
  reasons.push("Selected entity type is essential independent of size under Article 3(1)(b)/(d).");
 } else if(annexI&&size.size==="large"&&size.verified){
  classification="essential";outcome="likely";label="Likely essential entity";reasons.push("Annex I activity and size above medium ceilings (Art. 3(1)(a)).");
 } else if(annex.some(a=>a.mediumEssential)&&size.size==="medium"&&size.verified){
  classification="essential";outcome="likely";label="Likely essential entity";reasons.push("Medium-sized public electronic communications provider (Art. 3(1)(c)).");
 } else if(special) {
  outcome="likely";
  if(size.verified&&size.size!=="unknown") {
   classification="important";label="Likely important entity";reasons.push("Public communications or trust services are in scope regardless of size; no essential trigger identified.");
  } else {classification="review";label="Likely in scope — classification pending";reasons.push("A size-independent activity triggers scope, but size may affect essential classification.");}
 } else if(annex.some(a=>a.publicAdmin)){
  outcome="review";label="Public administration — legal review";reasons.push("Regional public administration depends on national definitions and risk assessment under Article 2(2)(f)(ii).");
 } else if(annex.length&&size.verified&&["large","medium"].includes(size.size)){
  classification="important";outcome="likely";label="Likely important entity";reasons.push("Annex I/II activity meets the medium-or-larger size screen without an identified essential trigger.");
 } else if(["possible","prior"].includes(p.designation)){
  outcome="review";label="Potential designation — legal review";reasons.push("Possible special designation or previous essential-services status requires national verification.");
 } else if(annex.length&&size.verified&&size.size==="small"&&p.designation==="none"&&!other){
  outcome="unlikely";label="Below ordinary size threshold";reasons.push("Confirmed small size falls below the ordinary Annex I/II trigger; exceptions and national rules may still apply.");
 } else if(!annex.length&&domainRegistration){
  outcome="limited";label="Separate domain-registration obligations";reasons.push("Domain name registration services have distinct Article 28 duties irrespective of size (Art. 2(4)).");
 } else if(!annex.length&&other&&p.designation==="none"){
  outcome="unlikely";label="No confirmed Annex I or II activity";reasons.push("No listed activity was identified. Verify sector definitions, national extensions and special designations.");
 } else {
  reasons.push("Confirm the applicable type of entity, size and any applicable designation before classifying.");
 }
 if(p.country==="") reviews.push("Select the relevant EU Member State(s), including jurisdiction for cross-border activities.");
 else reviews.push("Use the "+COUNTRIES[p.country]+" national review pack to confirm current law, classification, authorities, scope extensions and deadlines. Local review is not a national legal determination.");
 if(!size.verified||size.size==="unknown") reviews.push(size.reason);
 if(other) reviews.push("The selected other/unsure activity is not an exclusion. Validate the legal type and NACE Rev. 2 where referenced.");
 if(["possible","prior","unknown"].includes(p.designation)) reviews.push("Check special designation, sole-provider/systemic/critical relevance, CER identification and prior NIS1 status.");
 if(p.designation==="possible"||p.designation==="prior"||p.designation==="unknown"){
  if(outcome==="unlikely"){outcome="review";label="Scope unresolved — designation check needed";}
  if(classification==="important"){classification="review";label="Likely in scope — classification pending";}
 }
 if(p.exemption!=="none"){
  reviews.push("Check Article 2(6–10), national-security/defence/public-security and permitted sector or entity exemptions; trust-service exceptions may apply.");
  if(p.exemption==="possible"){outcome="review";classification="review";label="Potential exemption — legal review";}
 }
 if(p.sectorLaw!=="none"||annex.some(a=>a.sectorAct)){
  reviews.push("Evaluate equivalent relevant sector-specific EU obligations under Art. 4, including DORA where applicable. Do not treat sector legislation as a blanket NIS2 exclusion.");
  if(p.sectorLaw==="possible"||annex.some(a=>a.sectorAct)) reviews.push("Review which risk-management, reporting and supervisory provisions are displaced; complete the baseline as a readiness view only.");
 }
 if(annex.some(a=>a.specialJurisdiction)||domainRegistration) reviews.push("Article 26 special jurisdiction may depend on main EU establishment or EU representative, not just headquarters.");
 if(annex.some(a=>a.telecom)) reviews.push("Public communications jurisdiction may follow the Member State(s) where services are provided.");
 if(annex.some(a=>a.publicAdmin)) reviews.push("Validate public administration definitions and national scope, including any local/education extensions.");
 const implementing=annex.some(a=>a.implementing);
 if(implementing) reviews.push("If in scope as a listed relevant entity, directly applicable Regulation (EU) 2024/2690 adds detailed measures and significance criteria. The supplemental topic prompts do not assess every subparagraph.");
 if(domainRegistration&&outcome==="unlikely"&&p.eu!=="no"){outcome="limited";label="Separate domain-registration obligations";}
 if(domainRegistration) reviews.push("Review specific Article 28 requirements and Article 27 registry/jurisdiction obligations.");
 return {outcome,classification,label,size,selected,reasons,reviews,implementing,domainRegistration,trust:annex.some(a=>a.trust),nationalVerified:false,national:countryPack(p.country,selected)};
}
export function applicableControls(raw) {
 const p=sanitizeProfile(raw),s=scope(p);
 // Always provide voluntary baseline controls, even if the ordinary scope trigger was not identified.
 return [...CONTROLS,...(p.depth==="detailed"?DETAIL_CONTROLS:[]),...(s.domainRegistration?DOMAIN_ONLY_CONTROLS:[]), ...nationalControls(s.national,s),...(s.implementing?IR_CONTROLS:[])].map(q=>decorate(q,s.national));
}
export function sanitizeAnswers(raw={}) {
 const out={};
 if (!raw||typeof raw!=="object") return out;
 for(const q of [...CONTROLS,...DOMAIN_ONLY_CONTROLS,...DETAIL_CONTROLS,...IR_CONTROLS,...allNationalControls()]) {
  if(!Object.hasOwn(raw,q.id))continue;
  const a=raw[q.id];
  if (!a||typeof a!=="object"||typeof a.status!=="string"||!Object.hasOwn(STATUSES,a.status))continue;
  out[q.id]={status:a.status,note:typeof a.note==="string"?a.note.slice(0,2000):""};
 }
 return out;
}
export const WORKSTREAMS={regulatory:"Regulatory review",implementation:"Implementation gap",validation:"Control validation",assurance:"Evidence collection",closed:"Maintain / validate evidence"};
export const regulatoryControl=q=>q.layer==="national"||["report","admin","domainonly"].includes(q.baseDomain||q.domain)||q.id==="IR-SIGNIFICANCE";
export function assess(profile,raw) {
 const p=sanitizeProfile(profile), answers=sanitizeAnswers(raw), s=scope(p), qs=applicableControls(p);
 const rows=qs.map(q=>{
  const a=answers[q.id]||{status:"unknown",note:""};
  const status=a.status, score=status==="implemented"?1:status==="partial"?0.5:0;
  const verified=status==="implemented"&&a.note.trim()!==""; // A reference is self-reported, not independent verification.
  const priority=status==="implemented"?(verified?"None":"Evidence"):status==="missing"&&q.priority===3?"P1":q.priority===3||status==="missing"?"P2":"P3";
  const regulatory=regulatoryControl(q);
  const workstream=priority==="None"?"closed":regulatory?"regulatory":status==="implemented"?"assurance":status==="partial"||status==="missing"?"implementation":"validation";
  const deadline=priority==="None"?"Maintain":regulatory?"Confirm promptly; statutory timing prevails":priority==="P1"?"0–30 days":priority==="P2"?"31–60 days":priority==="P3"?"61–90 days":priority==="Evidence"?"30 days":"Maintain";
  const action=status==="implemented"?(verified?"Maintain and validate referenced evidence":"Locate and review supporting evidence"):
  status==="unknown"?"Verify current implementation; if missing: "+q.action:
  status==="na"?"Validate and document non-applicability and compensating measures; if applicable: "+q.action:q.action;
  return {...q,status,note:a.note,score,priority,deadline,action,regulatory,workstream,hasEvidenceReference:verified};
 });
 const count=(status)=>rows.filter(r=>r.status===status).length;
 const total=rows.length, answered=rows.filter(r=>["implemented","partial","missing"].includes(r.status)).length;
 const percentage=n=>total?Math.round(n/total*100):0;
 const domains=[...DOMAINS,...EXTRA_DOMAINS].filter(d=>rows.some(r=>r.domain===d.id)).map(d=>{
  const rs=rows.filter(r=>r.domain===d.id);
  return {...d,total:rs.length,score:Math.round((rs.reduce((n,r)=>n+r.score,0)/rs.length)*100),
   assessed:rs.filter(r=>["implemented","partial","missing"].includes(r.status)).length};
 });
 const layers=[...new Set(rows.map(r=>r.layer))].map(id=>{
  const rs=rows.filter(r=>r.layer===id), n=rs.filter(r=>["implemented","partial","missing"].includes(r.status)).length;
  return {id,total:rs.length,answered:n,coverage:Math.round(n/rs.length*100),readiness:Math.round(rs.reduce((sum,r)=>sum+r.score,0)/rs.length*100)};
 });
 const rank={P1:0,P2:1,P3:2,Evidence:3,None:4};
 const actions=rows.filter(r=>r.priority!=="None").sort((a,b)=>rank[a.priority]-rank[b.priority]||a.id.localeCompare(b.id));
 const workstreams=Object.keys(WORKSTREAMS).filter(k=>k!=="closed").map(id=>({id,label:WORKSTREAMS[id],count:actions.filter(r=>r.workstream===id).length}));
 return {version:RELEASE,ruleset:RULESET,profile:p,scope:s,rows,domains,layers,actions,workstreams,
 metrics:{total,answered,coverage:percentage(answered),readiness:percentage(rows.reduce((n,r)=>n+r.score,0)),implemented:count("implemented"),partial:count("partial"),missing:count("missing"),unknown:count("unknown"),na:count("na"),evidenceReferences:rows.filter(r=>r.hasEvidenceReference).length}};
}
export function reportData(profile,answers) {
 const a=assess(profile,answers);
 return {schemaVersion:2,generatedAt:new Date().toISOString(),notice:"Self-assessment only; not a legal determination, independent audit or compliance certification.",sources:{...SOURCES,...(a.scope.national?{country:a.scope.national.sources}: {})},profile:a.profile,answers:sanitizeAnswers(answers),result:a};
}
export function importData(text) {
 if(typeof text!=="string"||text.length>4*1024*1024)throw new Error("Assessment file is too large.");
 const x=JSON.parse(text);
 if(!x||![1,2].includes(x.schemaVersion)||!x.profile||!x.answers||typeof x.profile!=="object"||typeof x.answers!=="object"||Array.isArray(x.profile)||Array.isArray(x.answers))throw new Error("Unsupported assessment file.");
 return {profile:sanitizeProfile(x.profile),answers:sanitizeAnswers(x.answers)};
}
const cell=v=>{
 // Neutralise spreadsheet formula injection, including whitespace before a formula.
 let s=String(v??"");
 if(/^[\s\u0000-\u001f\u007f\uFEFF]*[=+\-@]/u.test(s)||/^[\t\r\n]/u.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
};
export function csv(rows) {return rows.map(r=>r.map(cell).join(",")).join("\r\n");}
export function actionsTable(a) {
 return [["Control","Reference","Status","Workstream","Priority","Suggested target (not statutory)","Suggested owner (confirm)","Action","Evidence to collect","Evidence reference / note"],...a.actions.map(r=>[r.id,r.ref,STATUSES[r.status],WORKSTREAMS[r.workstream],r.priority,r.deadline,r.owner,r.action,r.evidence,r.note])];
}
export function actionsCsv(a) {return csv(actionsTable(a));}
export function regulatoryReviewTable(a) {
 return [["Control","Reference","National cross-reference","Source","National source","Status","Action / validation","Owner (confirm)","Evidence","Statutory trigger or deadline (validate)","Self-reported reference"],...a.rows.filter(r=>r.regulatory).map(r=>[r.id,r.ref,r.nationalRef,r.source?.url,r.nationalSource?.url,STATUSES[r.status],r.action,r.owner,r.evidence,"Confirm applicable requirement, trigger date and legal deadline; do not rely on generic remediation targets.",r.note])];
}
export function regulatoryReviewCsv(a) {return csv(regulatoryReviewTable(a));}
export function evidenceTable(a) {
 return [["Control","Reference","Status","Expected evidence","Suggested owner","Self-reported reference / note","Verification status"],...a.rows.map(r=>[r.id,r.ref,STATUSES[r.status],r.evidence,r.owner,r.note,r.hasEvidenceReference?"Reference supplied; unverified":"Review needed"])];
}
export function evidenceCsv(a) {return csv(evidenceTable(a));}
export function mappingTable(a) {
 return [["Control","Layer","EU or national reference","National cross-reference (conditional)","Source","National source","Status","Evidence expected","Self-reported evidence"],...a.rows.map(r=>[r.id,r.layer,r.ref,r.nationalRef,r.source?.url,r.nationalSource?.url,STATUSES[r.status],r.evidence,r.note])];
}
export function mappingCsv(a) {return csv(mappingTable(a));}
export function obligations(s) {return [
 "Verify Member State scope, competent authority, registration and update duties before relying on this result.",
 "For essential and important entities, obtain management approval, oversight and training (Art. 20), and implement proportionate all-hazards measures (Art. 21).",
 "For significant incidents, early warning without undue delay and within 24 hours of awareness; notification without undue delay and within "+(s.trust?"24 hours for significant incidents affecting trust services (otherwise 72 hours)":"72 hours of awareness")+"; interim report on request; final report within one month of notification. For ongoing incidents, provide progress at that point and final report within one month of handling (Art. 23(4)).",
 "Confirm significant-incident thresholds, recipient communications, authority channels and any sector-specific requirements.",
 ...(s.implementing?["Review Regulation (EU) 2024/2690 technical measures and entity-specific significance thresholds. The topic-level prompts are not full clause-level assurance."]:[]),
 ...(s.domainRegistration?["Review domain registration data and lawful access obligations under Art. 28 and registry obligations under Art. 27."]:[]),
 ...(s.national?["National review: "+s.national.law+". Validate conditions before using any timelines."]:[])
];}
export function starterPack(a) {
 const p=a.profile,s=a.scope;
 const clean=v=>String(v??"").replace(/[\r\n<>\[\]#*_`|\\]/g," ").slice(0,180);
 return [
 "# NIS2 working documentation pack", "",
 "Organisation: "+(clean(p.name)||"[legal entity name]"),
 "Country: "+(COUNTRIES[p.country]||"[confirm jurisdiction]"),
 "Ruleset: "+RULESET,"",
 "**DRAFT — requires validation and accountable approval.** These templates are not approved policies, factual risk statements or legal submissions. Replace placeholders, validate national obligations and attach evidence.","",
 "## 1. Applicability decision record", "",
 "- Screening outcome: "+s.label,
 "- Selected entity types: "+(s.selected.map(x=>x.label+" ("+x.ref+")").join("; ")||"[confirm]"),
 "- Size screen: "+s.size.size+"; adjusted and size status confirmed by respondent: "+(s.size.verified?"yes":"no"),
 "- Screening basis: "+s.reasons.join(" "),
 "- Legal entity ID / jurisdiction: [confirm]",
 "- Competent authority candidates: "+(s.national?.candidates.length?s.national.candidates.join("; "):s.national?.authority||"[confirm]")+" [confirm]; registration status: [validate]",
 "- National implementing law: "+(s.national?.law||"[confirm]")+" [verify exact applicable sections]",
 "- Sector-specific provisions/exemptions: [confirm]",
 "- Legal review owner and final decision: [name / decision / date]",
 "", "National review notes (conditional, verify current law):", ...(s.national?.notes||["[select country]"]).map(n=>"- "+n),"", "Open validation actions:", ...s.reviews.map(r=>"- "+r),"",
 "## 2. Management accountability charter (draft)", "",
 "Purpose: Agree on proportionate cybersecurity measures for the entity's critical services, oversee their implementation and review significant risks. Management retains accountability under the applicable national framework.","",
 "- Accountable management body: [name / body]",
 "- Security programme owner: "+(clean(p.securityRole)||"[role / name]")+" [confirm assignment]",
 "- Critical services: "+(clean(p.serviceContext)||"[list]")+"; service owners: [assign]",
 "- Risk acceptance authority and limits: [define]",
 "- Reporting and review cadence: [define]",
 "- Management cybersecurity training: [plan / date / evidence]",
 "- Resources and approved priorities: [budget / people / decision]",
 "- Approval: [management signature / date]","",
 "## 3. Risk and corrective-action register (draft structure)", "",
 "Do not interpret missing controls as measured risk levels. Validate service impact, likelihood, residual risk, existing safeguards and ownership before risk acceptance.","",
 "Fields to capture: risk ID; critical service; threat/scenario; impact; likelihood; current controls; residual risk; treatment; named owner; target date; acceptance approval; review date; evidence.","",
 ...a.actions.slice(0,10).map(r=>"- Candidate action "+r.id+" ("+r.ref+"): "+r.action+" Suggested owner: "+r.owner+"; proposed target: "+r.deadline+"; risk assessment: [pending]."),
 "", "Use the exported action plan for the complete list.","",
 "## 4. Incident reporting runbook (draft)", "",
 "- Primary and backup incident coordinators: [confirm]",
 "- Competent authority / CSIRT candidate: "+(s.national?.candidates.length?s.national.candidates.join("; "):s.national?.authority||"[confirm]")+"; authorised submission channel: [confirm]",
 "- National and sector-specific significance thresholds: [confirm]",
 "- Incident awareness time, timezone, decision owner: [record immediately]",
 "- Assess operational disruption, financial loss and material/non-material harm to others; apply relevant significance criteria.",
 ...obligations(s).map(r=>"- "+r),
 "", "Early warning: [entity contact; awareness time; suspected malicious/unlawful cause; possible cross-border impact]",
 "Incident notification: [initial severity, impact and indicators where available; updated early warning; response actions]",
 "Intermediate report on request: [status and relevant changes]",
 "Final report: [description, severity, impact, likely cause/type of threat, mitigation, cross-border impact where relevant]",
 "Ongoing incident: [progress report and final report after handling as required]",
 "", "Do not submit until authorised and checked against the applicable reporting channel. Do not wait for a completed investigation when a statutory report is due.","",
 "## 5. Evidence register", "",
 "Use the evidence CSV to assign owners, verify artifacts and record review outcomes. An evidence reference is not independent assurance.","",
 "## Official sources", ...Object.values(SOURCES).map(r=>"- "+r.title+": "+r.url),...(s.national?.sources||[]).map(r=>"- "+r.title+": "+r.url)
 ].join("\n");
}
