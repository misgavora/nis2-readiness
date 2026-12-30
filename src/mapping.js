// Practical assessment prompts, not verbatim legal text or a clause-by-clause legal opinion.
import {SOURCES,DOMAINS} from "./catalog.js";
const make=(id,domain,ref,question,evidence,action,owner="Security / IT",priority=2)=>({id,domain,ref,question,evidence,action,owner,priority,layer:"detailed",source:SOURCES.directive});
export const DETAIL_CONTROLS=[
 make("DET-01","gov","Art. 20(1)","Is management approval traceable to specific risk decisions and funded treatment actions?","Decision register, minutes, budget","Record management decisions and track completion.","Management",3),
 make("DET-02","risk","Art. 21(1)","Are digital, physical, environmental and operational hazards assessed together?","All-hazards assessment, service map","Model hazards and cascading dependencies."),
 make("DET-03","risk","Art. 21(2)(a)","Are risk criteria, thresholds and exception expiry dates defined?","Risk criteria, exception register","Define thresholds and review expired exceptions."),
 make("DET-04","inc","Art. 21(2)(b)","Are logs protected against alteration and are detection use cases tested?","Log access settings, detection test records","Validate logging integrity and simulate alerts safely.","SOC / IT",3),
 make("DET-05","inc","Art. 21(2)(b)","Can responders preserve relevant evidence and document decisions?","Evidence handling SOP, incident timeline","Specify preservation, access and chain-of-custody procedures."),
 make("DET-06","bc","Art. 21(2)(c)","Are service recovery targets validated against actual recovery tests?","RTO/RPO targets, recovery exercise results","Measure recovery performance and address gaps.","Continuity / IT",3),
 make("DET-07","bc","Art. 21(2)(c)","Are crisis alternatives available if normal identity or communications fail?","Offline contact tree and exercise","Exercise fallback communications and access."),
 make("DET-08","supply","Art. 21(2)(d), 21(3)","Are supplier assurance and concentration risk assessed before contracting?","Due diligence, dependency risk reviews","Assess critical direct suppliers and alternative options.","Procurement / Security"),
 make("DET-09","supply","Art. 21(2)(d)","Are supplier offboarding and emergency access revocation tested?","Exit plan, access review","Plan secure exit, data return and revocation.","Procurement / IAM"),
 make("DET-10","tech","Art. 21(2)(e)","Are patch exceptions time-limited and risk-approved, including OT constraints?","Patch reports, exception approvals","Set risk-based patch workflow and compensating measures.","IT / OT",3),
 make("DET-11","tech","Art. 21(2)(e)","Are configuration changes independently reviewed, tested and reversible?","Change tickets, rollback tests","Implement testing, approval and rollback gates."),
 make("DET-12","tech","Art. 21(2)(e)","Are critical network trust boundaries and remote connections reviewed?","Network diagrams, segmentation validation","Review and test segmentation with authorised methods.","Network / OT",3),
 make("DET-13","tech","Art. 21(2)(e)","Are software components and product vulnerability notices tracked?","Component inventory, advisory workflow","Maintain component records and evaluate relevant advisories."),
 make("DET-14","assure","Art. 21(2)(f)","Do independent or suitably separated reviewers validate high-risk control evidence?","Assessment scope, findings","Arrange risk-based independent assurance and record follow-up."),
 make("DET-15","assure","Art. 21(2)(f)","Are control failure trends, exceptions and overdue actions escalated?","Metrics, escalation records","Define escalation criteria and management review."),
 make("DET-16","train","Art. 21(2)(g)","Are training effectiveness and role-specific competence checked?","Training results, improvement plan","Evaluate outcomes and adjust role-specific training.","HR / Security"),
 make("DET-17","crypto","Art. 21(2)(h)","Are insecure protocols, stale certificates and compromised keys handled?","Crypto inventory, incident and rotation procedure","Check approved protocols and test revocation."),
 make("DET-18","access","Art. 21(2)(i)","Are service accounts and non-human identities inventoried and access-reviewed?","Service identities, credential lifecycle","Assign ownership, limit privilege and review secrets.","IAM / IT",3),
 make("DET-19","access","Art. 21(2)(i)","Are critical facilities protected against unauthorised access and environmental hazards?","Facility risk review, alarm and maintenance evidence","Evaluate physical safeguards, power and environmental resilience.","Facilities / OT"),
 make("DET-20","access","Art. 21(2)(i)","Are asset transfer, removable media and disposal controlled?","Media standard, disposal records","Apply classification-based handling and secure disposal."),
 make("DET-21","comm","Art. 21(2)(j)","Are emergency authentication exceptions and break-glass accounts monitored and tested?","Break-glass inventory, exercise records","Test controlled emergency access and monitor use.","IAM / Security",3),
 make("DET-22","report","Art. 23(4)","Is the incident reporting timeline rehearsed with legal, management and service owners?","Tabletop decision log, sample notifications","Rehearse all relevant reporting stages and escalation.","Legal / SOC",3),
 make("DET-23","admin","Art. 26–27","Are cross-border establishments and relevant EU representative obligations documented?","Jurisdiction memo, regulator contacts","Validate jurisdiction and registrations for each relevant state.","Legal"),
 make("DET-24","report","Art. 23(1–3)","Are potentially affected customers, cross-border effects and communication decisions assessed?","Significance criteria, communications log","Assess impacts and document required communications.","Legal / Communications")
];
const topics=[
 ["1.1","Policy on network and information system security","Approved policy, communication and review records","Establish scope, approval and review triggers","risk"],
 ["1.2","Roles, responsibilities and authorities","Role matrix, delegation records","Assign accountable and operational roles","gov"],
 ["2.1","Risk management framework","Risk methodology, register, treatment decisions","Document and operate risk assessment and treatment","risk"],
 ["2.2","Compliance monitoring","Requirements register, monitoring records","Track relevant obligations and corrective actions","assure"],
 ["2.3","Independent review","Review report, impartiality record","Arrange suitably independent review and follow-up","assure"],
 ["3.1","Incident handling policy","Approved plan, responsibilities","Define response stages and escalation","inc"],
 ["3.2","Monitoring and logging","Logging inventory, detection and retention tests","Validate detection and protected logs","inc"],
 ["3.3","Event reporting","Internal reporting channel, communications","Provide and test ways to report suspicious events","inc"],
 ["3.4","Event assessment and classification","Severity model, triage tickets","Assess and classify events consistently","inc"],
 ["3.5","Incident response","Playbooks, exercise record","Test containment, recovery and communication","inc"],
 ["3.6","Post-incident review","Lessons learned, corrective actions","Review causes and track improvements","inc"],
 ["4.1","Business continuity and disaster recovery","BIA, recovery plans, exercise","Set service recovery objectives and test plans","bc"],
 ["4.2","Backup and redundancy","Backup inventory, restore tests","Protect backups and validate redundancy","bc"],
 ["4.3","Crisis management","Crisis roles, exercises","Exercise crisis coordination and fallback communication","bc"],
 ["5.1","Supply chain security policy","Supplier criteria, agreements","Set and review security expectations for direct suppliers","supply"],
 ["5.2","Directory of suppliers and service providers","Supplier directory, contact and service data","Maintain direct supplier and dependency records","supply"],
 ["6.1","Secure ICT acquisition","Acceptance criteria, evaluation records","Assess and document security at acquisition","tech"],
 ["6.2","Secure development","SDLC standard, security test results","Embed security in development lifecycle","tech"],
 ["6.3","Configuration management","Approved baselines, drift results","Maintain and review secure configurations","tech"],
 ["6.4","Change management","Change requests, test and approvals","Control changes and emergency exceptions","tech"],
 ["6.5","Security testing","Authorised test plan, findings","Test relevant systems and track remediation","tech"],
 ["6.6","Security patch management","Patch inventory, deployment and exceptions","Prioritise patches and document risk exceptions","tech"],
 ["6.7","Network security","Network architecture, firewall and monitoring records","Maintain risk-based network protection","tech"],
 ["6.8","Network segmentation","Boundary diagrams, validation tests","Segment relevant networks and review trust boundaries","tech"],
 ["6.9","Protection against malicious and unauthorised software","Endpoint controls, alert and coverage tests","Detect and restrict unauthorised software","tech"],
 ["6.10","Vulnerability handling and disclosure","Vulnerability register, disclosure channel","Track, prioritise and coordinate vulnerability handling","tech"],
 ["7","Assessment of effectiveness","Test schedule, results and actions","Evaluate security measure effectiveness","assure"],
 ["8.1","Awareness and basic hygiene","Awareness and hygiene records","Deliver awareness and minimum hygiene practices","train"],
 ["8.2","Security training","Role-based curriculum, training results","Train personnel according to responsibilities","train"],
 ["9","Cryptography","Crypto policy, key inventory","Manage cryptographic mechanisms and keys by risk","crypto"],
 ["10.1","Human resources security","HR security responsibilities, records","Define and communicate personnel responsibilities","access"],
 ["10.2","Background verification","Risk-based screening procedure","Set proportionate lawful verification criteria","access"],
 ["10.3","Termination or change of employment","Offboarding records, transfer checklist","Remove or adjust access and recover assets","access"],
 ["10.4","Disciplinary process","HR process, policy acknowledgement","Document and communicate appropriate consequences","access"],
 ["11.1","Access control policy","Access standard, approvals","Define access rules based on service and data risks","access"],
 ["11.2","Access rights","Access review, provisioning workflow","Grant, review and revoke access rights","access"],
 ["11.3","Privileged accounts","Privileged inventory and usage logs","Restrict and monitor privileged accounts","access"],
 ["11.4","Administration systems","Admin boundary and workstation settings","Secure administration tools and paths","access"],
 ["11.5","Identification","Identity register, uniqueness checks","Maintain identifiable user and system identities","access"],
 ["11.6","Authentication","Authentication standard, configuration evidence","Apply appropriate authentication and credential controls","comm"],
 ["11.7","Multi-factor authentication","MFA settings and exceptions","Apply risk-based MFA and review exceptions","comm"],
 ["12.1","Asset classification","Classification scheme, sample records","Classify assets according to security needs","access"],
 ["12.2","Handling of assets","Handling standard, evidence","Protect assets throughout their lifecycle","access"],
 ["12.3","Removable media","Media controls and exceptions","Control use and transport of removable media","access"],
 ["12.4","Asset inventory","Current inventory and ownership","Maintain a complete relevant asset inventory","access"],
 ["12.5","Return or deletion of assets","Return and deletion records","Recover or securely dispose of assets","access"],
 ["13.1","Supporting utilities","Maintenance and failover testing","Protect critical supporting utilities","bc"],
 ["13.2","Physical and environmental protection","Facility risk review and environmental controls","Address physical and environmental hazards","access"],
 ["13.3","Perimeter and physical access","Access records, site reviews","Manage and review physical access boundaries","access"]
];
export const IR_DOMAINS=["Security policy and roles","Risk management","Incident handling","Continuity and crisis","Supply chain","ICT lifecycle","Effectiveness","Awareness and training","Cryptography","Human resources","Access controls","Asset management","Physical security"].map((title,i)=>({id:"ir-"+(i+1),title:"2024/2690 · "+title,ref:"Annex §"+(i+1)}));
export const IR_CONTROLS=topics.map(([section,title,evidence,action,baseDomain])=>({
 id:"IR-"+section.replace(".","-"),domain:"ir-"+section.split(".")[0],baseDomain,ref:"2024/2690 Annex §"+section,question:"Has the organisation documented, implemented and tested the relevant detailed requirements for "+title.toLowerCase()+"?",evidence,action:action+"; validate every relevant subparagraph in the official Annex.",owner:"Security / relevant control owner",priority:2,layer:"implementing",source:SOURCES.implementing
})).concat([{id:"IR-SIGNIFICANCE",domain:"ir-3",baseDomain:"report",ref:"2024/2690 Arts. 3–14",question:"Have the relevant general and entity-type-specific significant incident criteria been mapped and rehearsed?",action:"Identify all applicable service types and validate thresholds directly against Articles 3–14; test reporting decisions.",evidence:"Service-specific significance matrix and exercise",owner:"Security / Legal",priority:3,layer:"implementing",source:SOURCES.implementing}]);
const fi={gov:"§10",risk:"§§7–8; §9(2) points 1, 2, 5",inc:"§9(2) point 9",bc:"§9(2) points 10, 12",supply:"§9(2) point 4",tech:"§9(2) points 3, 11",assure:"§9(2) point 1",train:"§9(2) points 6, 11",crypto:"§9(2) point 8",access:"§9(2) points 5, 6, 7, 12",comm:"§9(2) points 7, 8, 10",report:"§§11–14",admin:"§41"};
const de={gov:"§38",risk:"§30",inc:"§30",bc:"§30",supply:"§30",tech:"§30",assure:"§30",train:"§30",crypto:"§30",access:"§30",comm:"§30",report:"§32",admin:"§33"};
export function decorate(q,pack){
 const layer=q.layer|| (q.domain==="domainonly"?"domain-registration":"baseline");
 const d=q.baseDomain||q.domain;
 const ref=layer==="national"?q.ref:pack?.code==="FI"&&fi[d]?"124/2025 "+fi[d]+" (private-sector cross-reference; verify sector law)":pack?.code==="DE"&&de[d]?"BSIG "+de[d]+" (verify applicability)":"";
 return {...q,layer,source:q.source||SOURCES.directive,nationalRef:ref,nationalSource:ref?pack?.sources[0]:null};
}
export const EXTRA_DOMAINS=[{id:"domainonly",title:"Domain registration",ref:"Art. 28"},{id:"national",title:"National legal review",ref:"Selected Member State"},...IR_DOMAINS];
