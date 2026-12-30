import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {COUNTRIES,CONTROLS,ACTIVITIES,STATUSES} from "../src/catalog.js";
import {COUNTRY_PACKS,countryPack,allNationalControls} from "../src/countries.js";
import {DETAIL_CONTROLS,IR_CONTROLS,IR_DOMAINS} from "../src/mapping.js";
import {initialProfile,scope,assess,applicableControls,importData,reportData,sanitizeProfile,sanitizeAnswers,mappingCsv,csv} from "../src/engine.js";
import {policyPack,riskRegisterCsv,managementBrief,documentationPack} from "../src/documents.js";
const p=(over={})=>({...initialProfile(),country:"FI",eu:"yes",activities:["machinery"],awu:500,turnover:80,balance:58,aggregation:"confirmed",sizeStable:"confirmed",designation:"none",exemption:"none",sectorLaw:"none",...over});
test("all 27 national packs have metadata, official HTTPS references and review prompts",()=>{
 assert.deepEqual(Object.keys(COUNTRY_PACKS).sort(),Object.keys(COUNTRIES).sort());
 for(const [code,pack] of Object.entries(COUNTRY_PACKS)){
  assert.ok(pack.law&&pack.authority&&pack.notes.length&&pack.checks.length&&pack.reviewed&&pack.legalReview);
  assert.ok(pack.sources.length>=2,code);
  for(const s of pack.sources){assert.equal(new URL(s.url).protocol,"https:");assert.ok(s.title)}
  for(const q of pack.checks){assert.ok(q.question&&q.evidence&&q.action&&q.ref);assert.ok(pack.sources[q.source],code)}
  const a=assess(p({country:code}),{});assert.ok(a.rows.find(r=>r.id==="NAT-"+code+"-SCOPE"));
  assert.equal(a.scope.nationalVerified,false);
 }
});
test("every control ID is unique across all layers and countries",()=>{
 const ids=[...CONTROLS,...DETAIL_CONTROLS,...IR_CONTROLS,...allNationalControls(),{id:"DNS-01"},{id:"DNS-02"}].map(q=>q.id);
 assert.equal(new Set(ids).size,ids.length);
});
test("guided and detailed controls preserve core responses",()=>{
 const a=assess(p(),{"DET-01":{status:"implemented",note:"ref"},"GOV-01":{status:"partial"}});
 const b=assess(p({depth:"detailed"}),sanitizeAnswers({"DET-01":{status:"implemented",note:"ref"},"GOV-01":{status:"partial"}}));
 assert.equal(a.layers.find(l=>l.id==="baseline").total,34);
 assert.equal(b.layers.find(l=>l.id==="detailed").total,24);
 assert.equal(b.rows.find(q=>q.id==="DET-01").status,"implemented");
 assert.deepEqual(a.layers.find(l=>l.id==="baseline"),b.layers.find(l=>l.id==="baseline"));
});
test("Finland manufacturing gets Tukes and private-sector model and registration prompts",()=>{
 const a=assess(p(),{});assert.ok(a.scope.national.candidates.includes("Tukes"));
 for(const id of ["REG","MODEL","UPDATE","PHYS"])assert.ok(a.rows.some(q=>q.id==="NAT-FI-"+id));
 assert.ok(a.rows.find(r=>r.id==="SUP-01").nationalRef.includes("point 4"));
 assert.equal(a.scope.national.effective,"2025-04-08");
});
test("Finland public-only review does not apply private transitional prompts",()=>{
 const a=assess(p({activities:["central"]}),{});assert.ok(a.rows.some(r=>r.id==="NAT-FI-PUB"));
 assert.ok(!a.rows.some(r=>r.id==="NAT-FI-REG"));
});
test("Finland mixed and ambiguous sectors retain authority candidates",()=>{
 const a=assess(p({activities:["gas","machinery","health","telecom"]}),{});
 assert.ok(a.scope.national.candidates.some(x=>x.includes("Energy Authority or Tukes")));
 assert.ok(a.scope.national.candidates.some(x=>x.includes("Fimea")));
 assert.ok(a.scope.national.candidates.includes("Tukes"));
 assert.ok(a.rows.some(r=>r.id==="NAT-FI-MODEL"));
});
test("Belgium essential conformity review is conditional",()=>{
 assert.ok(assess(p({country:"BE",activities:["electricity"]}),{}).rows.some(r=>r.id==="NAT-BE-CONFORM"));
 assert.ok(!assess(p({country:"BE"}),{}).rows.some(r=>r.id==="NAT-BE-CONFORM"));
});
test("country layer does not override EU preliminary classification",()=>{
 for(const country of Object.keys(COUNTRIES))assert.equal(scope(p({country})).classification,"important");
});
test("all implementing regulation topic prompts have a unique legal reference and 13 groups",()=>{
 assert.equal(IR_CONTROLS.length,50);assert.equal(IR_DOMAINS.length,13);
 assert.equal(new Set(IR_CONTROLS.map(q=>q.ref)).size,50);
 for(const d of IR_DOMAINS)assert.ok(IR_CONTROLS.some(r=>r.domain===d.id));
});
test("special digital activities activate implementing prompts; telecom alone does not",()=>{
 for(const id of ACTIVITIES.filter(a=>a.implementing).map(a=>a.id))assert.equal(assess(p({activities:[id]}),{}).layers.find(l=>l.id==="implementing").total,50);
 assert.ok(!assess(p({activities:["telecom"]}),{}).layers.find(l=>l.id==="implementing"));
});
test("small mixed ordinary and domain registration retains separate obligations",()=>{
 const s=scope(p({activities:["machinery","domain-registration"],awu:12,turnover:2,balance:2}));
 assert.equal(s.outcome,"limited");assert.equal(s.domainRegistration,true);
});
test("national answers survive country changes without leaking into other reports",()=>{
 const a={"NAT-FI-MODEL":{status:"implemented",note:"reference"}};
 assert.ok(assess(p(),a).rows.find(r=>r.id==="NAT-FI-MODEL").hasEvidenceReference);
 assert.ok(!assess(p({country:"DE"}),a).rows.some(r=>r.id==="NAT-FI-MODEL"));
 assert.ok(importData(JSON.stringify(reportData(p({country:"DE"}),a))).answers["NAT-FI-MODEL"]);
});
test("malformed profile and answer values cannot throw object coercion errors",()=>{
 assert.equal(sanitizeProfile({country:{toString:null},awu:{toString:null},depth:"x"}).country,"");
 assert.deepEqual(sanitizeAnswers({"GOV-01":{status:{toString:null}}}),{});
 assert.equal(countryPack({toString:null}),null);
 assert.equal(sanitizeProfile({name:"a".repeat(400)}).name.length,160);
});
test("legacy imports migrate and provided results never override calculated state",()=>{
 const a=importData(JSON.stringify({schemaVersion:1,profile:p(),answers:{"GOV-01":{status:"partial"}},result:{metrics:{readiness:100}}}));
 assert.equal(a.profile.depth,"guided");assert.ok(assess(a.profile,a.answers).metrics.readiness<100);
 assert.throws(()=>importData('{"schemaVersion":2,"profile":null,"answers":{}}'));
 assert.throws(()=>importData(" ".repeat(4*1024*1024+1)));
});
test("CSV formulas, whitespace, control prefixes, quotes and newlines are handled",()=>{
 for(const x of ["=1","+CMD","-1","@A"," \t=1","\uFEFF=1","\u0001=1"])assert.ok(csv([[x]]).startsWith("\"'"));
 assert.equal(csv([['a"b']]),'"a""b"');
});
test("crosswalk carries legal references and applicability layer",()=>{
 const a=assess(p({depth:"detailed",activities:["msp"]}),{});
 const out=mappingCsv(a);assert.ok(out.includes("2024/2690 Annex §6.10"));assert.ok(out.includes("124/2025"));assert.ok(out.includes("NAT-FI-SCOPE"));assert.ok(out.includes("detailed"));
});
test("documents use supplied details, remain drafts, and generate complete candidate risks",()=>{
 const a=assess(p({name:"Example Oy",securityRole:"CISO",serviceContext:"Factory and ERP"}),{"GOV-01":{status:"implemented",note:"<script>secret-note</script>"}});
 const doc=policyPack(a);assert.ok(doc.includes("Example Oy")&&doc.includes("CISO")&&doc.includes("Factory and ERP"));
 assert.ok(doc.includes("DRAFT")&&doc.includes("11. Control assurance"));assert.ok(!doc.includes("secret-note"));
 assert.ok(riskRegisterCsv(a).includes("Candidate — validate"));assert.ok(managementBrief(a).includes("pending independent review"));
 assert.ok(documentationPack(a).includes("Incident reporting runbook"));
});
test("untrusted profile values cannot become HTML in generated draft",()=>{
 const doc=documentationPack(assess(p({name:"<script>alert(1)</script>",securityRole:"<img src=x>",serviceContext:"[evil](javascript:x)"}),{}));
 assert.ok(!doc.includes("<script>"));assert.ok(!doc.includes("<img"));assert.ok(!doc.includes("[evil]"));
});
test("all-country × activity × size applicability regression matrix",()=>{
 let cases=0;
 for(const country of Object.keys(COUNTRIES))for(const a of ACTIVITIES)for(const awu of [12,100,300]){
  const pr=p({country,activities:[a.id],awu,turnover:1,balance:1}), s=scope(pr);
  assert.ok(["likely","unlikely","review","limited"].includes(s.outcome));
  if(a.essential)assert.equal(s.classification,"essential");
  else if(a.domainOnly)assert.equal(s.outcome,"limited");
  else if(a.annex>0&&!a.publicAdmin&&!a.always)assert.equal(s.outcome,awu<50?"unlikely":"likely");
  assert.equal(s.national.code,country);
  if(a.implementing)assert.equal(s.implementing,true);
  cases++;
 }
 assert.equal(cases,27*ACTIVITIES.length*3);
});
test("static runtime uses text DOM APIs and restrictive CSP, no remote scripts",()=>{
 const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
 const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.ok(html.includes("connect-src 'none'"));assert.ok(html.includes("script-src 'self'"));
 assert.ok(!/<script[^>]*src=["']https?:/i.test(html));assert.ok(!/\.innerHTML\s*=|\.outerHTML\s*=|\beval\(/.test(app));assert.ok(app.includes("createTextNode"));
});

test("Finnish risk mappings cite the correct subsection of Section 9",()=>{
 const a=assess(p({depth:"detailed"}),{});
 for(const id of ["RISK-01","RISK-02","RISK-03","DET-02","DET-03"]){
  const row=a.rows.find(r=>r.id===id);
  assert.ok(row.nationalRef.includes("§9(2)"),id);
  assert.ok(!row.nationalRef.includes("9(1)"),id);
 }
});
test("open actions split into disjoint implementation, verification, evidence and regulatory streams",()=>{
 const a=assess(p(),{"GOV-01":{status:"implemented"},"GOV-02":{status:"partial"}});
 assert.equal(a.rows.find(r=>r.id==="GOV-01").workstream,"assurance");
 assert.equal(a.rows.find(r=>r.id==="GOV-02").workstream,"implementation");
 assert.equal(a.rows.find(r=>r.id==="RISK-01").workstream,"validation");
 assert.equal(a.rows.find(r=>r.id==="NAT-FI-REG").workstream,"regulatory");
 assert.equal(a.actions.length,a.workstreams.reduce((sum,w)=>sum+w.count,0));
});
test("regulatory work items never receive ordinary 30–90 day remediation targets",async()=>{
 const {regulatoryReviewCsv}=await import("../src/engine.js");
 const a=assess(p({depth:"detailed"}),{});
 const legal=a.rows.filter(r=>r.regulatory);
 assert.ok(legal.length>6);
 for(const r of legal)assert.ok(r.deadline.includes("statutory timing prevails"),r.id);
 const result=regulatoryReviewCsv(a);
 assert.ok(result.includes("NAT-FI-REG")&&result.includes("REP-02")&&result.includes("Statutory trigger"));
 assert.ok(!result.includes('"GOV-01"'));
});
test("risk candidates exclude evidence-only and regulatory tasks; IDs remain stable",()=>{
 const a=assess(p(),{"GOV-01":{status:"implemented"},"RISK-01":{status:"partial"}});
 const out=riskRegisterCsv(a), b=riskRegisterCsv(assess(p(),{"GOV-01":{status:"implemented"},"RISK-01":{status:"missing"}}));
 assert.ok(!out.includes('"GOV-01"'));assert.ok(!out.includes('"NAT-FI-REG"'));
 assert.ok(out.includes('"CAND-RISK-01"')&&b.includes('"CAND-RISK-01"'));
 assert.ok(out.includes("Existing safeguards (confirm)")&&out.includes("[assess]"));
});
test("draft charter reuses known profile and national authority information",()=>{
 const a=assess(p({name:"Example Oy",securityRole:"CISO",serviceContext:"Factory and ERP"}),{});
 const doc=documentationPack(a);
 assert.ok(doc.includes("Security programme owner: CISO [confirm assignment]"));
 assert.ok(doc.includes("Critical services: Factory and ERP"));
 assert.ok(doc.includes("Competent authority candidates: Tukes [confirm]"));
 assert.ok(doc.includes("National implementing law: Cybersecurity Act 124/2025"));
 assert.ok(doc.includes("Finlex — Cybersecurity Act 124/2025"));
});
test("policy suite and management brief include explicit national control decisions",()=>{
 const a=assess(p(),{});
 const d=policyPack(a), m=managementBrief(a);
 for(const r of a.rows.filter(r=>r.layer==="national")){
  assert.ok(d.includes(r.id),r.id);
  assert.ok(m.includes(r.id),r.id);
 }
 assert.ok(m.includes("statutory trigger and deadline: [confirm]"));
});
