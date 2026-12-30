// Original assessment prompts and guidance; legal references are identifiers, not reproduced legislation.
export const RELEASE = "0.3.0";
export const RULESET = "EU-national-2026-12-30";
export const SOURCES = {
  directive: {title:"Directive (EU) 2022/2555",url:"https://eur-lex.europa.eu/eli/dir/2022/2555/oj/eng"},
  sme: {title:"Commission Recommendation 2003/361/EC",url:"https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32003H0361"},
  national: {title:"European Commission: NIS2 national transposition",url:"https://digital-strategy.ec.europa.eu/en/policies/nis-transposition"},
  implementing: {title:"Implementing Regulation (EU) 2024/2690",url:"https://eur-lex.europa.eu/eli/reg_impl/2024/2690/oj/eng"},
  cer: {title:"Critical Entities Resilience Directive (EU) 2022/2557",url:"https://eur-lex.europa.eu/eli/dir/2022/2557/oj"},
  dora: {title:"Digital Operational Resilience Act (EU) 2022/2554",url:"https://eur-lex.europa.eu/eli/reg/2022/2554/oj"}
};
export const COUNTRIES = Object.freeze(Object.fromEntries([
 ["AT","Austria"],["BE","Belgium"],["BG","Bulgaria"],["HR","Croatia"],["CY","Cyprus"],["CZ","Czechia"],["DK","Denmark"],["EE","Estonia"],["FI","Finland"],["FR","France"],["DE","Germany"],["GR","Greece"],["HU","Hungary"],["IE","Ireland"],["IT","Italy"],["LV","Latvia"],["LT","Lithuania"],["LU","Luxembourg"],["MT","Malta"],["NL","Netherlands"],["PL","Poland"],["PT","Portugal"],["RO","Romania"],["SK","Slovakia"],["SI","Slovenia"],["ES","Spain"],["SE","Sweden"]
]));
const a = (id,sector,label,annex,ref,flags={}) => ({id,sector,label,annex,ref,...flags});
export const ACTIVITIES = [
 a("electricity","Energy","Electricity: supply, generation, transmission, distribution, market operation, aggregation, demand response, storage or charging-point operation",1,"Annex I.1(a)"),
 a("district","Energy","District heating or cooling operators",1,"Annex I.1(b)"),
 a("oil","Energy","Oil pipelines, production, refining, storage, transmission or central stockholding",1,"Annex I.1(c)"),
 a("gas","Energy","Natural gas supply, transmission, distribution, storage, LNG, production or processing",1,"Annex I.1(d)"),
 a("hydrogen","Energy","Hydrogen production, storage or transmission",1,"Annex I.1(e)"),
 a("air","Transport","Air carriers, airports or air traffic management",1,"Annex I.2(a)"),
 a("rail","Transport","Rail infrastructure managers or railway undertakings",1,"Annex I.2(b)"),
 a("water-transport","Transport","Water transport companies, port management or vessel traffic services",1,"Annex I.2(c)"),
 a("road","Transport","Road traffic control authorities or intelligent transport systems operators",1,"Annex I.2(d)"),
 a("banking","Banking","Credit institutions",1,"Annex I.3",{sectorAct:true}),
 a("finance","Financial market infrastructure","Trading venues or central counterparties",1,"Annex I.4",{sectorAct:true}),
 a("health","Health","Healthcare providers, EU reference laboratories, medicinal-product R&D or pharmaceutical manufacturers",1,"Annex I.5"),
 a("critical-med","Health","Manufacturers of devices on the public-health-emergency critical devices list",1,"Annex I.5"),
 a("drinking","Drinking water","Suppliers/distributors of drinking water (water distribution not incidental)",1,"Annex I.6"),
 a("wastewater","Waste water","Collection, disposal or treatment of wastewater (not incidental)",1,"Annex I.7"),
 a("ixp","Digital infrastructure","Internet exchange point providers",1,"Annex I.8"),
 a("dns","Digital infrastructure","DNS providers (excluding root name server operators)",1,"Annex I.8",{always:true,essential:true,implementing:true,specialJurisdiction:true}),
 a("tld","Digital infrastructure","Top-level domain name registries",1,"Annex I.8",{always:true,essential:true,implementing:true,specialJurisdiction:true}),
 a("cloud","Digital infrastructure","Cloud computing service providers",1,"Annex I.8",{implementing:true,specialJurisdiction:true}),
 a("datacentre","Digital infrastructure","Data centre service providers",1,"Annex I.8",{implementing:true,specialJurisdiction:true}),
 a("cdn","Digital infrastructure","Content delivery network providers",1,"Annex I.8",{implementing:true,specialJurisdiction:true}),
 a("qualified-trust","Digital infrastructure","Qualified trust service providers",1,"Annex I.8",{always:true,essential:true,implementing:true,trust:true}),
 a("trust","Digital infrastructure","Other trust service providers",1,"Annex I.8",{always:true,implementing:true,trust:true}),
 a("telecom","Digital infrastructure","Public electronic communications networks or publicly available electronic communications services",1,"Annex I.8",{always:true,mediumEssential:true,telecom:true}),
 a("msp","ICT service management (B2B)","Managed service providers",1,"Annex I.9",{implementing:true,specialJurisdiction:true}),
 a("mssp","ICT service management (B2B)","Managed security service providers",1,"Annex I.9",{implementing:true,specialJurisdiction:true}),
 a("central","Public administration","Central government public administration (as defined in national law)",1,"Annex I.10",{always:true,essential:true,publicAdmin:true}),
 a("regional","Public administration","Regional public administration",1,"Annex I.10",{publicAdmin:true}),
 a("space","Space","Ground infrastructure supporting space-based services (excluding public communications networks)",1,"Annex I.11"),
 a("postal","Postal and courier","Postal and courier service providers",2,"Annex II.1"),
 a("waste","Waste management","Waste management as principal economic activity",2,"Annex II.2"),
 a("chem","Chemicals","Manufacture/distribution of REACH substances or mixtures, or production of articles from them",2,"Annex II.3"),
 a("food","Food","Wholesale food distribution or industrial food production/processing",2,"Annex II.4"),
 a("med","Manufacturing","Medical devices and in-vitro diagnostics (other than Annex I critical devices)",2,"Annex II.5(a)"),
 a("electronics","Manufacturing","Computers, electronics and optical products (NACE Rev. 2 C26)",2,"Annex II.5(b)"),
 a("electrical","Manufacturing","Electrical equipment (NACE Rev. 2 C27)",2,"Annex II.5(c)"),
 a("machinery","Manufacturing","Machinery and equipment n.e.c. (NACE Rev. 2 C28)",2,"Annex II.5(d)"),
 a("vehicles","Manufacturing","Motor vehicles, trailers and semi-trailers (NACE Rev. 2 C29)",2,"Annex II.5(e)"),
 a("transport-equipment","Manufacturing","Other transport equipment (NACE Rev. 2 C30)",2,"Annex II.5(f)"),
 a("marketplace","Digital providers","Online marketplace providers",2,"Annex II.6",{implementing:true,specialJurisdiction:true}),
 a("search","Digital providers","Online search engine providers",2,"Annex II.6",{implementing:true,specialJurisdiction:true}),
 a("social","Digital providers","Social networking service platform providers",2,"Annex II.6",{implementing:true,specialJurisdiction:true}),
 a("research","Research","Research organisations within Article 6(41)",2,"Annex II.7"),
 a("domain-registration","Separate obligations","Domain name registration services (registrars/resellers; not necessarily registries)",0,"Art. 2(4), 28",{domainOnly:true,specialJurisdiction:true}),
 a("other","Other / unsure","Other activity or no confirmed Annex I/II match",0,"Art. 2")
];
export const DOMAINS = [
 {id:"gov",title:"Management accountability",ref:"Art. 20"},
 {id:"risk",title:"Risk management and policies",ref:"Art. 21(2)(a)"},
 {id:"inc",title:"Incident handling",ref:"Art. 21(2)(b)"},
 {id:"bc",title:"Business continuity and crisis management",ref:"Art. 21(2)(c)"},
 {id:"supply",title:"Supply chain security",ref:"Art. 21(2)(d), 21(3)"},
 {id:"tech",title:"Secure acquisition, development and maintenance",ref:"Art. 21(2)(e)"},
 {id:"assure",title:"Control effectiveness",ref:"Art. 21(2)(f)"},
 {id:"train",title:"Cyber hygiene and training",ref:"Art. 21(2)(g)"},
 {id:"crypto",title:"Cryptography and encryption",ref:"Art. 21(2)(h)"},
 {id:"access",title:"Personnel, access and assets",ref:"Art. 21(2)(i)"},
 {id:"comm",title:"Authentication and secure communications",ref:"Art. 21(2)(j)"},
 {id:"report",title:"Regulatory incident reporting",ref:"Art. 23"},
 {id:"admin",title:"Registration and jurisdiction",ref:"Art. 3(3–4), 26–27"}
];
const c=(id,domain,question,action,evidence,owner,priority=2,ref=null)=>({id,domain,question,action,evidence,owner,priority,ref:ref||DOMAINS.find(d=>d.id===domain).ref});
export const CONTROLS = [
 c("GOV-01","gov","Has leadership formally approved cybersecurity risk measures, named accountable owners and arranged regular oversight?","Approve a cybersecurity governance charter, assign accountable owners and schedule leadership reviews.","Approved policy, board minutes, RACI and review schedule","Management / Security",3),
 c("GOV-02","gov","Do management-body members receive cybersecurity risk and resilience training?","Arrange role-specific management training and retain attendance and learning outcomes.","Training content, attendance, management review minutes","Management / HR",2,"Art. 20(2)"),
 c("RISK-01","risk","Do you maintain a documented cybersecurity risk assessment and treatment register covering critical services and an all-hazards approach?","Identify critical services, assess threats and physical/digital risks, assign treatment owners and approval of residual risk.","Risk methodology, signed risk register, treatment plan","Security / Risk",3,"Art. 21(1), 21(2)(a)"),
 c("RISK-02","risk","Are information and network security policies approved, communicated and periodically updated?","Create a policy set aligned with business risk; assign owners and define review triggers.","Policy register, approvals, communication record","Security",2),
 c("RISK-03","risk","Are service dependencies, protected information and critical IT/OT systems identified?","Document service boundaries and dependencies including plant/OT, physical hazards and third parties where relevant.","Service inventory, dependency maps, classification records","IT / Operations",2),
 c("INC-01","inc","Do you have an incident response plan with severity criteria, responsibilities and escalation contacts?","Create and exercise an incident-response plan, with after-hours escalation and incident command.","Incident plan, call tree, playbooks, exercise record","Security / SOC",3),
 c("INC-02","inc","Are security events monitored and triaged across critical systems, with retained logs and an escalation process?","Define logging sources and retention by risk; implement alert triage and incident escalation.","Monitoring coverage, logs, SOC workflow, alert test","IT / SOC",3),
 c("INC-03","inc","Are incidents recorded, investigated, contained and reviewed for lessons learned?","Standardise incident records, containment decisions, communications and post-incident reviews.","Incident tickets, decision logs, lessons learned","Security / IT",2),
 c("BC-01","bc","Do critical services have documented recovery needs, continuity strategies and crisis roles?","Run a business impact analysis and establish service-specific recovery and continuity plans.","BIA, recovery targets, DR and crisis plans","Business continuity / IT",3),
 c("BC-02","bc","Are backups protected from compromise and regularly restored in tests?","Protect critical backups using isolation and access controls; test restores against recovery requirements.","Backup configuration, restore test reports","IT / Operations",3),
 c("BC-03","bc","Have you exercised disruption and crisis scenarios involving leadership and relevant suppliers?","Run tabletop and recovery exercises and track corrective actions.","Exercise scenarios, test results, action tracker","Business continuity",2),
 c("SUP-01","supply","Do you know which suppliers directly support critical services and assess their security risks?","Inventory direct suppliers, identify critical dependencies and assess product/service security and supplier practices.","Supplier register, risk assessments, dependency list","Procurement / Security",3),
 c("SUP-02","supply","Are relevant security, incident notification, access, continuity and assurance requirements included in supplier agreements?","Set risk-based security contract requirements and review supplier evidence periodically.","Contract clauses, security reviews, supplier monitoring","Procurement / Legal",2),
 c("SUP-03","supply","Are risks from supplier changes, subcontractors and vulnerabilities addressed?","Establish supplier change and vulnerability escalation; consider coordinated supply-chain risk assessments where relevant.","Supplier review logs, escalation process, risk updates","Procurement / Security",2),
 c("TEC-01","tech","Do you identify and remediate vulnerabilities on critical systems according to risk, including exceptions?","Maintain vulnerability coverage, risk-based remediation targets and documented exception approval.","Scan coverage, remediation tickets, exception register","IT / Security",3),
 c("TEC-02","tech","Do you apply secure configuration and change control to critical systems, including cloud and OT where relevant?","Define secure configurations and controlled changes; monitor drift and exceptions.","Baseline standards, change approvals, configuration evidence","IT / OT",2),
 c("TEC-03","tech","Are security requirements, testing and vulnerability disclosure built into acquisition, development and maintenance?","Create security acceptance criteria, change and testing gates, and a vulnerability intake/handling channel.","Secure procurement and SDLC procedures, disclosure process, test results","Engineering / IT",2),
 c("ASS-01","assure","Do you periodically test security controls and track corrective actions?","Define a risk-based control testing schedule and record findings and closure evidence.","Control test schedule, assessment reports, remediation log","Security / Audit",2),
 c("ASS-02","assure","Does management receive effectiveness metrics and review outstanding cybersecurity risks?","Define measurable control indicators and regularly review results and residual risks.","Metrics dashboard, review minutes, action tracker","Security / Management",2),
 c("TRN-01","train","Do personnel receive appropriate cybersecurity awareness and role-specific training?","Provide onboarding and refresher training, including phishing and incident reporting.","Training records, awareness material, role-based modules","HR / Security",2),
 c("TRN-02","train","Are basic cyber-hygiene practices enforced on relevant systems and devices?","Define minimum hygiene practices including updates, endpoint safeguards and secure use of accounts.","Hygiene standard, endpoint and compliance reports","IT / Security",2),
 c("CRY-01","crypto","Do risk-based cryptography and encryption policies cover sensitive data at rest and in transit?","Define encryption requirements and approved protocols based on information sensitivity and service risk.","Cryptography policy, configuration samples, exceptions","IT / Security",2),
 c("CRY-02","crypto","Are encryption keys and certificates managed throughout their lifecycle?","Inventory keys/certificates and establish secure storage, rotation, access, revocation and recovery procedures.","Key/certificate inventory, rotation logs, procedures","IT / Security",2),
 c("ACC-01","access","Are employee and contractor joiner, mover and leaver processes linked to access changes?","Implement identity lifecycle procedures with approvals, prompt revocation and evidence of reviews.","Access requests, offboarding records, review logs","HR / IAM",3),
 c("ACC-02","access","Are privileges restricted, reviewed and controlled for administrators, service accounts and suppliers?","Use least privilege, separate privileged identities, time-bound access where appropriate and periodic review.","Privileged account register, access reviews, PAM configuration","IAM / IT",3),
 c("ACC-03","access","Is there a maintained asset inventory with ownership, classification and lifecycle controls?","Create asset inventories and assign owners; include software, hardware, cloud, information and disposal.","Asset inventory, classification scheme, disposal records","IT / Asset owners",2),
 c("ACC-04","access","Are personnel security responsibilities, confidentiality and physical access risks addressed?","Define risk-appropriate personnel security requirements and physical access procedures for critical assets.","HR security procedures, confidentiality records, access logs","HR / Facilities",2),
 c("COM-01","comm","Is MFA or continuous authentication used where appropriate, especially for privileged and remote access?","Enforce risk-based strong authentication and document exceptions and compensating controls.","MFA policy, configuration exports, exception register","IAM / IT",3),
 c("COM-02","comm","Are voice, video, text and emergency communications secured where appropriate?","Assess communications risks and arrange secure fallback and emergency communications.","Communications standard, tested fallback contacts and methods","IT / Crisis management",2),
 c("REP-01","report","Can you identify potentially significant incidents and start a reporting clock from awareness?","Document significance criteria, decision owner and timestamps; assess applicable national and sector thresholds.","Severity criteria, escalation matrix, incident timeline template","Security / Legal",3,"Art. 23(1),(3)"),
 c("REP-02","report","Can you submit required early warnings, notifications, updates and final reports within applicable deadlines?","Prepare authority contacts, reporting templates and 24/7 coverage; rehearse the applicable timeline.","Reporting runbook, templates, exercise results","Security / Legal",3,"Art. 23(4)"),
 c("REP-03","report","Can you notify relevant service recipients about significant incidents or threats when required?","Integrate customer communications, legal review and remedial guidance into incident playbooks.","Communication procedure, templates, exercise results","Legal / Communications",2,"Art. 23(1),(2)"),
 c("ADM-01","admin","Have you validated your entity classification, national competent authority and registration duties?","Confirm legal entity, jurisdiction and applicable national rules; register or submit entity information where required.","Legal scope memo, authority confirmation, registration receipt","Legal / Compliance",3),
 c("ADM-02","admin","Do you have a process for keeping regulator-facing entity and contact details current?","Maintain registration details and update the relevant authority by applicable deadlines.","Contact register, submission log, change procedure","Legal / Compliance",2)
];
export const DOMAIN_ONLY_CONTROLS = [
 {id:"DNS-01",domain:"domainonly",question:"Do you collect and maintain accurate, complete domain registration data, with verification procedures?",action:"Review Article 28 data collection, verification and publication obligations for your service.",evidence:"Registration data policy, verification procedure, sample audit",owner:"Legal / Operations",priority:3,ref:"Art. 28(1–4)"},
 {id:"DNS-02",domain:"domainonly",question:"Can you handle lawful, substantiated access requests for registration data within the applicable deadline?",action:"Document request intake, verification, disclosure and response procedures.",evidence:"Access request policy, response log, privacy assessment",owner:"Privacy / Operations",priority:3,ref:"Art. 28(5–6)"}
];
export const STATUSES = {implemented:"Implemented",partial:"Partly implemented",missing:"Not implemented",unknown:"Not sure / not assessed",na:"Not applicable (review needed)"};
