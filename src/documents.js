import {COUNTRIES,STATUSES,RULESET} from "./catalog.js";
import {csv,obligations,starterPack,WORKSTREAMS} from "./engine.js";
// User values are plain content, not executable markup or document directives.
const plain=(v,fallback)=>typeof v==="string"&&v.trim()?v.trim().replace(/[\r\n\t]/g," ").replace(/[<>&\[\]#*_`|\\]/g," ").slice(0,600):fallback;
const org=a=>plain(a.profile.name,"[legal entity name]");
const role=a=>plain(a.profile.securityRole,"[security programme owner]");
const services=a=>plain(a.profile.serviceContext,"[identify services, dependencies and information systems]");
const header=(a,title)=>["# "+title,"","Misgavora · NIS2 Readiness | "+RULESET,"","**DRAFT — requires validation, tailoring and accountable approval.** No policy is approved by this tool. No implementation or evidence is certified.","","Entity: "+org(a),"Jurisdiction: "+(COUNTRIES[a.profile.country]||"[confirm]"),"Services: "+services(a),"Security programme owner: "+role(a),"Document owner: [assign]","Version: 0.1 draft | Effective date: [after approval] | Review date: [set]","Approval: [management body / date]",""];
const policies=[
 ["Information security and governance","gov,risk,admin",["Maintain an approved risk-based security programme for the relevant service boundaries, including physical, digital and supply-chain dependencies.","Management shall approve the risk methodology, risk treatment priorities and exceptions; the security owner shall maintain a requirements register and report material risks.","Service owners shall identify dependencies, assets and applicable obligations. Legal shall validate scope, competent authority and registrations for each relevant jurisdiction.","Review on material change, incident or the agreed periodic schedule [define]. Record decisions, resources, approvals and training."]],
 ["Cybersecurity risk management","risk,assure",["Identify critical services and associated assets, information, third parties and hazards. Assess likelihood and consequences using agreed criteria [define scale].","Assign accountable risk owners; select controls and treatment actions, validate residual risk and obtain risk acceptance by the authorised role [define limits].","Maintain evidence-backed risk and treatment registers. Reassess on significant change and at defined intervals, and escalate risks outside tolerance."]],
 ["Incident response and regulatory reporting","inc,report",["Provide an accessible reporting route [contact] and an on-call escalation arrangement [confirm]. Preserve incident timestamps, evidence and decision records.","Incident lead shall coordinate triage, containment, investigation, recovery and communication. Legal and security shall assess significance and applicable reporting requirements.","For significant incidents subject to NIS2, use the validated competent authority/CSIRT route [confirm]; start the legal clock from awareness as applicable, do not delay required notices pending full investigation.","Run exercises using realistic but fictional scenarios; never submit test notices to live authorities without permission. Record corrective actions." ]],
 ["Business continuity, backup and crisis management","bc",["Service owners shall complete a business impact analysis and agree recovery time and recovery point objectives [set per service].","Protect backup copies and recovery credentials from common compromise; validate restore integrity and actual recovery times.","Maintain continuity, disaster recovery and crisis communication plans, including fallback channels, supplier dependencies and authorised emergency access. Test on a risk-based cadence [define]."]],
 ["Supplier and third-party security","supply",["Procurement and service owners shall maintain a register of direct suppliers and critical dependencies, assess security before selection and periodically reassess.","Define proportionate contract requirements for incident cooperation, vulnerability management, access, continuity, assurance and exit. Track deviations with approved treatment.","Review subcontractor and concentration risks where relevant, supplier changes, and termination including data return and access revocation."]],
 ["Secure acquisition, development and vulnerability management","tech",["Specify security acceptance criteria for acquired and developed systems, including components and operational support. Test and approve before release.","Maintain secure configuration standards, controlled changes and rollback plans; track vulnerabilities, exposure and relevant vendor advisories.","Remediate by assigned risk-based targets [set]. Document exceptions, compensating controls, expiry dates and vulnerability disclosure channels. Test security only with authorisation and safe scope."]],
 ["Security awareness and personnel security","train,gov,access",["Assign cybersecurity responsibilities and confidentiality obligations during onboarding. Apply lawful, proportionate personnel security measures based on role and risk.","Deliver onboarding, periodic and specialist training, including management training and incident reporting. Track effectiveness and actions.","Coordinate joiners, movers and leavers with HR and system owners; revoke access, recover assets and document completion."]],
 ["Identity, access and secure communications","access,comm",["Grant access through approved role-based requests and least privilege. Maintain identifiable accounts, review access regularly and promptly remove unnecessary access.","Control privileged, service and emergency identities separately; require appropriate strong authentication and monitor use. Document justified exceptions with expiry and compensating measures.","Protect voice, video, text and emergency communications according to risk; maintain tested alternatives when normal services fail."]],
 ["Cryptography and key management","crypto",["Define approved cryptographic mechanisms according to risk, legal requirements and data sensitivity [specify standards]. Protect data in transit and at rest as appropriate.","Assign key and certificate owners, restrict access, track expiry, rotation, backup, revocation and recovery. Document and time-limit exceptions."]],
 ["Asset, physical and environmental security","access,risk,bc",["Maintain owned and classified inventories of hardware, software, cloud, information and operational assets. Define authorised handling, transfer, return and disposal.","Assess physical access, environmental hazards and supporting utilities for critical sites. Implement appropriate safeguards and review access, maintenance and resilience evidence.","Control removable media and disposal according to classification and record verified destruction or return when required."]],
 ["Control assurance and continuous improvement","assure",["Maintain a control effectiveness programme with owners, test methods, test frequency and evidence requirements [define].","Conduct risk-based reviews, exercises and authorised testing; evaluate results and record gaps, corrective actions, target dates and accountable owners.","Escalate overdue or material gaps to management. Obtain appropriate independent review and validate closure evidence; a self-assessment score is not assurance."]]
];
function related(a,domains){const set=new Set(domains.split(","));return a.rows.filter(r=>set.has(r.baseDomain||r.domain))}
export function policyPack(a){
 const lines=header(a,"Cybersecurity policy suite");
 lines.push("## Document use","", "These are proposed policy commitments, not statements of existing practices. Confirm actual processes, roles, scope, review cadence and legal requirements before approval. Unknown, partial and unvalidated N/A controls are open validation items. Self-reported notes are intentionally excluded from draft policy text.","");
 for(const [i,[name,domains,requirements]] of policies.entries()){
  const rows=related(a,domains), gaps=rows.filter(r=>r.priority!=="None");
  lines.push("## "+(i+1)+". "+name,"","Purpose and scope: protect the relevant services and supporting systems within the approved entity scope.","","Policy requirements:",...requirements.map(r=>"- "+r),"","Exceptions: obtain documented risk approval, compensating safeguards, expiry and review.","","Evidence to retain:",...new Set(rows.filter(r=>r.layer==="baseline").map(r=>"- "+r.evidence)),"","Mapped controls: "+rows.map(r=>r.id+" ("+r.ref+")").join("; "), "","Open validation/actions ("+gaps.length+"): ",...gaps.map(r=>"- "+r.id+" — "+STATUSES[r.status]+": "+r.action+" Suggested owner: "+r.owner+"."),"","Policy owner: [assign] | Approval: [management] | Review cadence: [set]","");
 }
 lines.push("## Local-law validation","",...(a.scope.national?[a.scope.national.law,...a.scope.national.notes.map(n=>"- "+n),...a.scope.national.sources.map(s=>"- "+s.title+": "+s.url)]:["[Select and verify Member State]"]),"","National and regulatory review controls (confirm scope and applicable legal deadlines):",...a.rows.filter(r=>r.regulatory).map(r=>"- "+r.id+" ("+r.ref+"): "+STATUSES[r.status]+". "+r.action+" Evidence: "+r.evidence+". Suggested owner: "+r.owner+"."),"","## Incident and legal obligations to validate","",...obligations(a.scope).map(x=>"- "+x));
 return lines.join("\n");
}
const riskScenarios={
 gov:"Unclear governance or inadequate oversight could delay risk decisions and corrective action.",
 risk:"Unrecognised service dependencies or threats could lead to unmanaged operational or information-security exposure.",
 inc:"Delayed incident detection, escalation or containment could increase disruption and harm.",
 bc:"A disruption could exceed recovery objectives or result in unrecoverable information if resilience measures are ineffective.",
 supply:"A supplier security failure or service outage could disrupt dependent operations or expose information.",
 tech:"An insecure change, vulnerable component or configuration weakness could permit compromise or service disruption.",
 assure:"Ineffective controls may remain undetected and material weaknesses may persist.",
 train:"Personnel may fail to recognise or respond to security threats, increasing the chance of error or compromise.",
 crypto:"Inadequate cryptographic protection or key lifecycle management could expose or compromise protected information.",
 access:"Inappropriate access, untracked assets or physical compromise could cause unauthorised changes, disclosure or disruption.",
 comm:"Weak authentication or compromised communications could enable account misuse or loss of trusted communications."
};
export function riskRegisterTable(a){
 const candidates=a.actions.filter(r=>["implementation","validation"].includes(r.workstream));
 return [["Candidate ID","Control","Trigger / status","Candidate scenario to assess (not established fact)","Control question to validate","Service / asset (complete)","Existing safeguards (confirm)","Likelihood (assess)","Impact (assess)","Residual risk (assess)","Proposed treatment","Proposed owner","Target (not legal deadline)","Acceptance / approval","Validation status"],...candidates.map(r=>["CAND-"+r.id,r.id,STATUSES[r.status],riskScenarios[r.baseDomain||r.domain]||"An ineffective security measure could expose a relevant service; validate the specific threat and impact.",r.question,plain(a.profile.serviceContext,"[identify]"),"[confirm]","[assess]","[assess]","[assess]",r.action,r.owner,r.deadline,"[pending]","Candidate — validate"])];
}
export function riskRegisterCsv(a){return csv(riskRegisterTable(a));}
export function managementBrief(a){
 const legal=a.actions.filter(r=>r.workstream==="regulatory");
 const gaps=a.actions.filter(r=>r.workstream==="implementation");
 return [...header(a,"Management decision and compliance roadmap"),
 "## Decision required","", "EU screening: "+a.scope.label,"National legal conclusion: pending independent review.",
 "Competent authority candidates: "+(a.scope.national?.candidates.length?a.scope.national.candidates.join("; "):a.scope.national?.authority||"[confirm]")+" [confirm]",
 "Scope basis: "+a.scope.reasons.join(" "), "", "## Self-reported progress","",
 ...a.layers.map(l=>"- "+l.id+": "+l.answered+"/"+l.total+" assessed; "+l.readiness+"% readiness indicator (not compliance)."),
 "", "Open actions: "+a.actions.length+"; P1 suggested actions: "+a.actions.filter(r=>r.priority==="P1").length+". Urgency of unanswered controls remains unknown.",
 ...a.workstreams.map(w=>"- "+w.label+": "+w.count),"",
 "## Regulatory review — establish applicable deadlines promptly","",
 ...(legal.length?legal.map(r=>"- "+r.id+" ("+r.ref+") | "+r.action+" | proposed owner: "+r.owner+" | statutory trigger and deadline: [confirm]"):["No open regulatory checks under the supplied answers. Independently validate applicability and supporting evidence."]),
 "", "## Implementation gaps for review","",
 ...(gaps.length?gaps.slice(0,15).map(r=>"- "+r.id+" | "+r.priority+" | "+r.action+" | proposed owner: "+r.owner):["No implementation gaps identified from assessed responses; unassessed controls are not evidence of readiness."]),
 "", "## Management decisions to record","","- Validate national applicability and competent authority [owner / date].","- Approve actual risk criteria, service scope, policy owners and funding [decision].","- Approve treatment plan after risk evaluation; do not equate suggested action priority with measured risk.","- Schedule management training, independent review and incident exercises [dates].","","## Sign-off","", "Accountable management body: [name / decision / date]","Compliance/legal review: [name / decision / date]","Security programme owner: "+role(a)+" [decision / date]"].join("\n");
}
export function individualPolicies(a){
 const text=policyPack(a), sections=text.split(/\n(?=## \d+\. )/);
 return policies.map(([name],i)=>{
  const current=sections[i+1]||"";
  const body=current.split("\n## Local-law validation")[0].replace(/^## \d+\. [^\n]+\n/,"");
  const fileName="policy-"+String(i+1).padStart(2,"0")+"-"+name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"")+".docx";
  return {title:name,fileName,markdown:[...header(a,name),body,"","## Local legal review","","Verify applicable national law and regulatory obligations using the separate regulatory review register before approval. This individual draft is part of the Misgavora cybersecurity policy suite."].join("\n")};
 });
}
export function documentationPack(a){
 return [starterPack(a),policyPack(a),managementBrief(a)].join("\n\n---\n\n");
}
