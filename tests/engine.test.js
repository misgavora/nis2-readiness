import test from "node:test";
import assert from "node:assert/strict";
import {applicableControls,initialProfile,enterpriseSize,scope,assess,actionsCsv,evidenceCsv,importData,reportData,csv,sanitizeProfile,obligations} from "../src/engine.js";
import {ACTIVITIES,CONTROLS,DOMAINS,COUNTRIES,DOMAIN_ONLY_CONTROLS} from "../src/catalog.js";
const p=(o={})=>({...initialProfile(),country:"FI",eu:"yes",activities:["machinery"],awu:49,turnover:10,balance:10,aggregation:"confirmed",sizeStable:"confirmed",designation:"none",exemption:"none",sectorLaw:"none",...o});
test("EU 27 and 18 primary sectors represented",()=>{
 assert.equal(Object.keys(COUNTRIES).length,27);
 assert.equal(new Set(ACTIVITIES.filter(a=>a.annex>0).map(a=>a.sector)).size,18);
 assert.equal(new Set(ACTIVITIES.map(a=>a.id)).size,ACTIVITIES.length);
});
test("all legal control domains covered; IDs unique",()=>{
 for(const d of DOMAINS)assert.ok(CONTROLS.some(c=>c.domain===d.id));
 const ids=[...CONTROLS,...DOMAIN_ONLY_CONTROLS].map(c=>c.id);
 assert.equal(ids.length,new Set(ids).size);
});
test("small enterprise boundary: either financial measure satisfies limit",()=>{
 assert.equal(enterpriseSize(p({awu:49,turnover:11,balance:10})).size,"small");
 assert.equal(enterpriseSize(p({awu:49,turnover:10,balance:11})).size,"small");
 assert.equal(enterpriseSize(p({awu:49,turnover:10.01,balance:10.01})).size,"medium");
 assert.equal(enterpriseSize(p({awu:50,turnover:1,balance:1})).size,"medium");
});
test("large boundary: headcount OR both financial measures above medium limits",()=>{
 assert.equal(enterpriseSize(p({awu:250,turnover:1,balance:1})).size,"large");
 assert.equal(enterpriseSize(p({awu:249,turnover:50,balance:44})).size,"medium");
 assert.equal(enterpriseSize(p({awu:249,turnover:51,balance:43})).size,"medium");
 assert.equal(enterpriseSize(p({awu:249,turnover:51,balance:43.01})).size,"large");
});
test("blank/negative input is unknown, not zero",()=>{
 assert.equal(enterpriseSize(p({awu:"",turnover:"",balance:""})).size,"unknown");
 assert.equal(enterpriseSize(p({awu:49,turnover:11,balance:""})).size,"unknown");
 assert.equal(sanitizeProfile({awu:-1,balance:" ",turnover:Infinity}).awu,"");
});
test("partial data can establish size when sufficient",()=>{
 assert.equal(enterpriseSize(p({awu:250,turnover:"",balance:""})).size,"large");
 assert.equal(enterpriseSize(p({awu:49,turnover:5,balance:""})).size,"small");
});
test("small ordinary manufacturer likely below threshold",()=>assert.equal(scope(p()).outcome,"unlikely"));
test("large Annex II manufacturer important, not essential by size",()=>assert.equal(scope(p({awu:700})).classification,"important"));
test("medium Annex I entity important",()=>assert.equal(scope(p({activities:["electricity"],awu:120})).classification,"important"));
test("large Annex I entity essential",()=>assert.equal(scope(p({activities:["electricity"],awu:300})).classification,"essential"));
test("multiple activities apply highest identified classification",()=>assert.equal(scope(p({activities:["machinery","cloud"],awu:700})).classification,"essential"));
test("unadjusted group figures don't produce an ordinary in/out determination",()=>{
 assert.equal(scope(p({aggregation:"unadjusted"})).outcome,"review");
 assert.equal(scope(p({awu:700,aggregation:"unknown"})).outcome,"review");
});
test("recent size change requires review",()=>assert.equal(scope(p({sizeStable:"changed"})).outcome,"review"));
test("small DNS, TLD and qualified trust are size-independent essential",()=>{
 for(const id of ["dns","tld","qualified-trust"])assert.equal(scope(p({activities:[id]})).classification,"essential");
});
test("small other trust provider is important",()=>assert.equal(scope(p({activities:["trust"]})).classification,"important"));
test("small public communications provider important and medium essential",()=>{
 assert.equal(scope(p({activities:["telecom"]})).classification,"important");
 assert.equal(scope(p({activities:["telecom"],awu:50})).classification,"essential");
});
test("size-independent activity remains scoped with unknown size",()=>{
 const s=scope(p({activities:["telecom"],awu:"",aggregation:"unknown"}));
 assert.equal(s.outcome,"likely");assert.equal(s.classification,"review");
});
test("central public administration essential; regional needs review",()=>{
 assert.equal(scope(p({activities:["central"]})).classification,"essential");
 assert.equal(scope(p({activities:["regional"]})).outcome,"review");
});
test("CER status and specific designations assessed independent of size",()=>{
 assert.equal(scope(p({activities:["other"],designation:"cer"})).classification,"essential");
 assert.equal(scope(p({designation:"important"})).classification,"important");
 assert.equal(scope(p({designation:"possible"})).outcome,"review");
});
test("prior and unknown special designation prevent ordinary out conclusion",()=>{
 for(const designation of ["unknown","prior","possible"])assert.equal(scope(p({designation})).outcome,"review");
});
test("contradictory designation flagged",()=>{
 assert.equal(scope(p({activities:["dns"],designation:"important"})).outcome,"review");
 assert.equal(scope(p({eu:"no",designation:"cer"})).outcome,"review");
});
test("possible exemption forces review",()=>assert.equal(scope(p({activities:["dns"],exemption:"possible"})).outcome,"review"));
test("DORA flagged for banks without falsely excluding",()=>{
 const s=scope(p({activities:["banking"],awu:120}));
 assert.equal(s.outcome,"likely");assert.ok(s.reviews.some(x=>x.includes("DORA")));
});
test("Article 28 separate obligations and supplementary questions",()=>{
 const s=scope(p({activities:["domain-registration"]}));
 assert.equal(s.outcome,"limited");assert.ok(s.domainRegistration);
 assert.equal(assess(p({activities:["domain-registration"]}),{}).rows.filter(r=>r.layer==="domain-registration").length,2);
});
test("2024/2690 and Article 26 special jurisdiction flagged, not scored as full coverage",()=>{
 const s=scope(p({activities:["mssp"],awu:120}));
 assert.ok(s.implementing);assert.ok(s.reviews.some(x=>x.includes("2024/2690")));assert.ok(s.reviews.some(x=>x.includes("Article 26")));
 assert.equal(s.nationalVerified,false);
});
test("trust provider notification exception stays visible",()=>{
 assert.ok(obligations(scope(p({activities:["qualified-trust"]}))).some(x=>x.includes("24 hours for significant incidents affecting trust services")));
});
test("blank evaluation gives zero coverage and zero self-reported readiness",()=>{
 const a=assess(initialProfile(),{});
 assert.equal(a.metrics.coverage,0);assert.equal(a.metrics.readiness,0);assert.equal(a.metrics.unknown,a.metrics.total);assert.equal(a.actions.length,a.metrics.total);
});
test("partial, implemented, missing and N/A scoring is conservative",()=>{
 const a=assess(p(),{"GOV-01":{status:"implemented",note:"reference"},"GOV-02":{status:"partial"},"RISK-01":{status:"missing"},"RISK-02":{status:"na"}});
 assert.equal(a.metrics.answered,3);assert.equal(a.metrics.evidenceReferences,1);
 assert.equal(a.metrics.readiness,Math.round(1.5/a.metrics.total*100));
 assert.equal(a.rows.find(r=>r.id==="RISK-02").score,0);
 assert.ok(a.actions.find(r=>r.id==="RISK-02"));
 assert.equal(a.actions[0].priority,"P1");
});
test("implemented without evidence creates evidence action",()=>{
 const a=assess(p(),{"GOV-01":{status:"implemented"}});
 assert.equal(a.actions.find(r=>r.id==="GOV-01").priority,"Evidence");
});
test("unknown and missing always appear in action and evidence exports",()=>{
 const a=assess(p(),{"GOV-01":{status:"missing",note:"=HYPERLINK(\"bad\")"}});
 assert.ok(actionsCsv(a).includes("GOV-01"));assert.ok(evidenceCsv(a).includes("GOV-01"));
 assert.ok(actionsCsv(a).includes("'=HYPERLINK"));
 assert.equal(csv([["  +cmd","quote\"","new\nline"]]),"\"'  +cmd\",\"quote\"\"\",\"new\nline\"");
});
test("import strips untrusted extra data and rejects unsupported schema",()=>{
 const x=reportData(p(),{"GOV-01":{status:"partial",note:"test"}});
 const y=importData(JSON.stringify(x));assert.equal(y.profile.awu,49);assert.equal(y.answers["GOV-01"].status,"partial");
 assert.throws(()=>importData('{"schemaVersion":2}'));
 assert.deepEqual(importData('{"schemaVersion":1,"profile":{"country":"__proto__","activities":["bogus"]},"answers":{"__proto__":{"status":"implemented"}}}').answers,{});
});
test("no EU activity does not claim definitive legal exclusion",()=>assert.equal(scope(p({eu:"no"})).outcome,"unlikely"));
test("all implemented is self-reported 100%, not audited",()=>{
 const all=Object.fromEntries(applicableControls(p()).map(q=>[q.id,{status:"implemented",note:"ref"}]));
 const a=assess(p(),all);assert.equal(a.metrics.readiness,100);assert.equal(a.metrics.coverage,100);assert.equal(a.actions.length,0);
 assert.ok(reportData(p(),all).notice.includes("not a legal determination"));
});
test("draft documentation preserves placeholders and labels self-assessment",async()=>{
 const {starterPack}=await import("../src/engine.js");
 const doc=starterPack(assess(p({name:"Example Oy"}),{}));
 assert.ok(doc.includes("Example Oy"));assert.ok(doc.includes("DRAFT — requires validation"));
 assert.ok(doc.includes("[confirm jurisdiction]")||doc.includes("Finland"));assert.ok(doc.includes("Incident reporting runbook"));
});
