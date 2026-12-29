// National source-linked review packs. Original paraphrases of selected official sources.
// Not a certification, statutory deadline calculator, or comprehensive national classification engine.
import {COUNTRIES,SOURCES} from "./catalog.js";
export const PACK_DATE="2026-12-30";
const S=(title,url)=>({title,url});
const Q=(id,ref,question,action,evidence,condition="all",source=0)=>({id,ref,question,action,evidence,condition,source});
const P=(law,authority,notes,sources,checks,status="source-linked",effective=null)=>({law,authority,notes,sources:sources.length>1?sources:[...sources,SOURCES.national],checks,status,effective,reviewed:PACK_DATE,legalReview:"Independent national legal review pending"});
const fiLaw=S("Finlex — Cybersecurity Act 124/2025 (current statute)","https://www.finlex.fi/fi/lainsaadanto/2025/124");
const fiGuide=S("Traficom — NIS2 obligations and sectoral authorities","https://www.kyberturvallisuuskeskus.fi/en/our-activities/regulation-and-supervision/nis2-european-union-cybersecurity-directive/important-information-european-union-cybersecurity-directive-nis2");
const countryRecords={
 FI:P("Cybersecurity Act 124/2025; public administration under Information Management Act 906/2019","Sector-specific supervisory authority; Traficom / NCSC-FI is the national single point of contact",[
  "Scope: check §§3–4, Annexes I and II and §5 equivalent rules; §27 defines essential-entity supervision. Public administration follows separate legislation.",
  "Private-sector entity-list notification under §41 and §47: within one month from entry into force or satisfying §3 conditions. General submitted data changes within two weeks, and additional §41(3) data changes within three months; report without delay.",
  "Risk management operating model (§8, §47) within three months from entry into force or satisfying §3 criteria. Implement and maintain proportionate controls addressing all 12 areas of §9; management approval and oversight under §10.",
  "For significant incidents under §§11–13: early warning within 24 hours of detection; notification within 72 hours, trust-service exception as applicable; final report within one month of the follow-up notification, or of handling conclusion for prolonged incidents (with an interim report within one month of follow-up notification). Check §14 service recipient communication and current sector regulations.",
  "For certain telecom, domain and trust-service activities, verify the appropriate sector-specific provisions and registration channel rather than assuming the general private-sector Act applies unchanged."
 ],[fiLaw,fiGuide,S("Traficom — registration for its own supervised sectors","https://www.kyberturvallisuuskeskus.fi/en/register-traficoms-list-nis-2-entities"),S("Traficom — digital services, special jurisdiction and sector laws","https://www.kyberturvallisuuskeskus.fi/en/our-activities/regulation-and-supervision/digital-infrastructure-digital-services-and-ict-services")],[
  Q("REG","124/2025 §§41,47","Has the relevant sectoral supervisor received the entity-list information within the applicable one-month period, if required?","Confirm the correct authority and submit name, contact details, IP ranges, sector, essential status, service countries and information-sharing participation as required.","Registration receipt; owner; due date; change log","private"),
  Q("MODEL","124/2025 §§7–10,47","Has management approved an up-to-date risk management operating model addressing the 12 §9 areas within the applicable three-month period?","Document objectives, methods, accountable roles, controls, assessment and review; obtain management approval.","Approved operating model and §9 crosswalk; risk register; approval minutes","private"),
  Q("UPDATE","124/2025 §41(4)","Can the organisation update ordinary registration details within two weeks and additional §41(3) information within three months, where applicable?","Define change triggers and assign a registration owner; report changes without delay.","Change register and regulatory submission record","private"),
  Q("INC","124/2025 §§11–14","Have you tested notifications to the correct Finnish sectoral authority using its required channel and applicable reporting times?","Validate significance thresholds, trust-service and sector-specific timing, test the reporting route and record requirements for recipients.","Authority instructions; test report; current contacts","all",1),
  Q("PUB","906/2019; Traficom public administration guidance","Have the specific public administration provisions, authority and national scope been checked separately?","Confirm applicable statutory public-sector provisions and document the outcome; do not assume §47 private-entity timelines apply.","Legal scope decision and supervisor instructions","public",1),
  Q("PHYS","124/2025 §9(2) point 12","Are physical environments and essential supporting resources of relevant information systems protected and tested?","Assess facility access, fire/flood, power, environmental monitoring and supporting utilities according to risk.","Facility risk assessment; maintenance and test records","private")
 ],"source-linked","2025-04-08"),
 DE:P("BSI Act (BSIG 2025), NIS2 Implementation Act","BSI; check sector-specific or KRITIS supervision",[
  "BSIG §28 uses particularly important and important entity categories. Check Annexes 1/2, offered goods/services, special exceptions and critical installations; the EU classification is only preliminary.",
  "§33 registration generally within three months after first or renewed qualification; use BSI Portal, not the legacy MIP, unless transitional instructions apply.",
  "§30 documented risk measures; §32 incident notification; §38 management implementation, oversight and regular training. Check §31 and §39 if a critical installation operator."
 ],[S("Federal law — BSIG","https://www.gesetze-im-internet.de/bsig_2025/BJNR12D0B0025.html"),S("BSI — NIS2 registration and reporting","https://mip2.bsi.bund.de/en/info-nis2-registrierung/"),S("BSIG §33","https://www.gesetze-im-internet.de/bsig_2025/__33.html"),S("BSIG §38","https://www.gesetze-im-internet.de/bsig_2025/__38.html")],[
  Q("REG","BSIG §33","Have you assessed the registration trigger and completed BSI registration within the applicable three-month period?","Confirm classification, data requirements and BSI Portal access.","BSI registration receipt; calculation basis","all",2),
  Q("GOV","BSIG §§30,38","Are risk measures documented, implemented and monitored by management, with regular management training?","Document implementation and evidence; schedule and record management training.","Management approvals, training logs and control documentation"),
  Q("REPORT","BSIG §32; BSI guidance","Is the significant-incident reporting process aligned to BSI instructions and any KRITIS transition route?","Test the applicable BSI reporting route and identify relevant thresholds.","Reporting plan; test log","all",1)
 ],"source-linked","2025-12-06"),
 BE:P("Belgian NIS2 Act of 26 April 2024 and implementing royal decree","Centre for Cybersecurity Belgium (CCB); relevant sectoral authority",[
  "Register via Safeonweb@Work where applicable. The original transition periods differed for specified digital services and other entities; verify the deadline for new qualification.",
  "CCB guidance distinguishes mandatory regular conformity assessment/inspection for essential entities from voluntary conformity assessment for important entities. CyFun or scoped ISO/IEC 27001 may support conformity, but not automatic legal compliance.",
  "Use the CCB incident notification guidance and confirm any sector-specific arrangements."
 ],[S("CCB — NIS2 FAQ (scope, obligations, supervision)","https://ccb.belgium.be/open-media/780/download?inline="),S("Safeonweb@Work","https://atwork.safeonweb.be"),S("CCB — incident reporting","https://notif.safeonweb.be")],[
  Q("REG","Belgian NIS2 law Art. 14; CCB FAQ","Have you determined and met the Belgian registration requirement and current deadline?","Register through Safeonweb@Work or confirm documented sectoral exception.","Registration receipt; assessment of deadline","all",1),
  Q("CONFORM","CCB FAQ, chapter 4","If essential, have you determined the applicable conformity-assessment/inspection route and schedule?","Document applicable route and engage authorised assessment/accredited body where relevant; obtain independent review.","Conformity plan; assessment scope; reports","essential"),
  Q("INC","CCB FAQ, incident reporting","Have you tested your CCB incident notification workflow?","Confirm channel and threshold; test without submitting fictional incidents.","Runbook; exercise and contact validation","all",2)
 ],"source-linked","2024-10-18"),
 CZ:P("Cybersecurity Act No. 264/2025 Coll.; Decree 408/2025; higher/lower regime decrees 409/2025 and 410/2025","NÚKIB",[
  "The Czech law uses regulated services and lower/higher obligation regimes. The national service decree is more granular and may reach additional activities; do not infer regime mechanically from EU essential/important.",
  "Report a regulated service within 60 days of meeting registration criteria; confirm the registration decision and applicable start dates. NÚKIB guidance describes a one-year transition from receipt of registration decision for security measures and incident reporting.",
  "Use the NÚKIB portal/calculator and the applicable higher or lower regime requirements."
 ],[S("NÚKIB — official FAQ","https://portal.nukib.gov.cz/informacni-servis/faq/faq-novy-zakon-o-kyberneticke-bezpecnosti"),S("NÚKIB — manager guidance","https://portal.nukib.gov.cz/manazer-kyberneticke-bezpecnosti"),S("NÚKIB — law and decree registration reminder","https://nukib.gov.cz/cs/infoservis/aktuality/2372-ohlaseni-podle-noveho-zakona-o-kyberneticke-bezpecnosti-provedlo-pres-4800-organizaci/")],[
  Q("SERVICE","Act 264/2025; Decree 408/2025","Have you identified regulated services and confirmed the applicable lower or higher regime using national criteria?","Use the official tool and relevant decree, record service scope and decision.","Regulated service register; national regime decision"),
  Q("REG","NÚKIB guidance; Act 264/2025","Have regulated services been reported within 60 days of meeting criteria, and registration decisions recorded?","Track qualification and decision receipt dates; confirm one-year transitional period and exceptions.","Portal receipt; decision; implementation dates","all",1),
  Q("REGIME","Decrees 409/2025, 410/2025","Have you established the relevant national regime's implementation plan and incident reporting readiness?","Apply the proper decree and confirm transitional obligations; conduct targeted gap review.","Regime-specific control plan and reporting test")
 ],"source-linked","2025-11-01"),
 DK:P("Danish NIS 2 Act and sector-specific implementation","SAMSIK; relevant sector authority and national CSIRT",[
  "The general law commenced 1 July 2025; initial registration window ran to 1 October 2025. Check current duties for newly qualifying entities and sector-specific energy/telecom/financial laws.",
  "SAMSIK guidance describes a common digital entry point via Virk.dk for significant-incident notices delivered to the sector authority and CSIRT."
 ],[S("SAMSIK — NIS2 incident guidance","https://samsik.dk/artikler/2025/06/ny-nis-2-vejledning-om-underretning-af-haendelser/"),S("SAMSIK — incident notification guide","https://samsik.dk/wp-content/uploads/2025/06/SAMSIK-vejledning-om-handelsesunderretning-2025.pdf"),S("Danish business portal","https://virk.dk")],[
  Q("REG","Danish NIS2 Act; SAMSIK guidance","Have you identified the applicable Danish sector authority and completed registration where required?","Distinguish general and sector acts; confirm current deadline and Virk registration process.","Authority determination; registration receipt"),
  Q("INC","SAMSIK incident guidance; §12","Is the Danish incident workflow tested for the applicable sector and Virk submission channel?","Validate reporting criteria, recipients and channel; retain exercise record.","Incident workflow; exercise log","all",1)
 ],"source-linked","2025-07-01"),
 SE:P("Cybersecurity Act (2025:1506) and Cybersecurity Ordinance (2025:1507)","Swedish Civil Defence Agency / NCSC; sector supervisory authority",[
  "Act applies from 15 January 2026. Check national scope, reporting/registration requirements and sector-specific regulations.",
  "Use Cyberportalen for national reporting and notification guidance; current responsible sector authority must be confirmed."
 ],[S("Riksdag — Act 2025:1506","https://data.riksdagen.se/dokumentstatus/sfs-2025-1506.html"),S("Riksdag — Ordinance 2025:1507","https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/cybersakerhetsforordning-20251507_sfs-2025-1507/"),S("Cyberportalen — reporting and notification","https://cyberportal.mcf.se/")],[
  Q("REG","Act 2025:1506, Ch. 2; Cyberportalen","Have you checked national scope and completed the notification of the organisation if required?","Determine the competent authority and use the official notification instructions.","Registration/notification proof; regulatory owner","all",2),
  Q("INC","Act 2025:1506, Ch. 2; Cyberportalen","Can you use the current Swedish incident reporting service and applicable sector rules?","Validate significant incident criteria and reporting workflow.","Reporting instruction; exercise","all",2)
 ],"source-linked","2026-01-15"),
 AT:P("NISG 2026 (BGBl. I No. 94/2025)","Federal Office for Cybersecurity (Bundesamt für Cybersicherheit)",[
  "National implementation fully effective from 1 October 2026 according to the authority's October 2026 bulletin.",
  "Initial registration within three months of entry into force for covered essential, important and domain registration service providers; use NIS2 Services in the business portal (USP). Confirm subsequent qualification deadlines and exceptions."
 ],[S("RIS — NISG 2026 law","https://ris.bka.gv.at/eli/bgbl/I/2025/94/20251223"),S("Federal Office — registration","https://www.bundesamt-cybersicherheit.gv.at/303/registrierung.html"),S("Federal Office — October 2026 bulletin","https://www.bundesamt-cybersicherheit.gv.at/404/files/2026/2026-10-15-opkoord-lagebild_bf.pdf")],[
  Q("REG","NISG 2026; authority registration guidance","Have you checked the USP / NIS2 Services registration obligations and applicable initial or later deadline?","Assign an authorised user with appropriate identity and business portal access; register and maintain details.","Registration record; eligibility and access evidence","all",1)
 ],"source-linked","2026-10-01"),
 IT:P("Legislative Decree 4 September 2024, No. 138","Agenzia per la Cybersicurezza Nazionale (ACN)",[
  "Article 7 sets annual registration/update from 1 January to 28 February for covered entities; check ACN's current determinations, notices and implementation schedules.",
  "Decree Articles 3 and 6 determine covered and essential/important entities; ACN's notification and sector definitions must be checked."
 ],[S("Gazzetta Ufficiale — Decree 138/2024","https://www.gazzettaufficiale.it/eli/id/2024/10/01/24G00155/sg"),S("Official Gazette — Articles 6–7","https://www.gazzettaufficiale.it/eli/gu/2024/10/01/230/sg/pdf#page=11"),S("Official Gazette — ACN determination October 2026","https://www.gazzettaufficiale.it/atto/vediMenuHTML?atto.codiceRedazionale=26A05919&atto.dataPubblicazioneGazzetta=2026-11-12&tipoSerie=serie_generale&tipoVigenza=originario")],[
  Q("REG","Decree 138/2024 Art. 7","Have you completed the annual ACN registration/update and recorded the authority's determination?","Verify annual Jan–Feb registration window, current ACN requirements and deadlines associated with notification.","Registration receipt; ACN communication; calendar","all",1),
  Q("IMPLEMENT","Decree 138/2024; ACN determinations","Have you mapped applicable ACN baseline/security obligations and their phased deadlines?","Use current ACN determinations for your entity type and record implementation dates and evidence.","National requirement matrix and dates","all",2)
 ],"source-linked","2024-10-16"),
 BG:P("Cybersecurity Act amendment, State Gazette No. 17 of 13 February 2026","Confirm current ministry and designated sectoral authority",[
  "The published amendment contains national scope provisions and authorises secondary regulations. Verify the enacted current text, implementing ordinances and current competent authority before relying on deadlines."
 ],[S("State Gazette — Cybersecurity Act amendment","https://dv.parliament.bg/DVWeb/showMaterialDV.jsp?idMat=241234")],[
  Q("ORD","2026 Cybersecurity Act amendment","Have you identified the current implementing ordinances and sectoral authority applicable to the entity?","Obtain current consolidated law, sector measures and registration/reporting instructions; record legal review.","National legal crosswalk and authority confirmation")
 ]),
 HR:P("Cybersecurity Act, Official Gazette No. 14/24; Cybersecurity Regulation 135/24","NCSC-HR / SOA and sector-specific authorities",[
  "National categorisation procedures, cybersecurity audits/self-assessment and oversight are specified in the Act and regulation. Validate your formal categorisation and applicable sector authority."
 ],[S("NCSC-HR — NIS2 transposition","https://ncsc.hr/en/nis2-transposition"),S("NCSC-HR — authorities and legislative package","https://ncsc.hr/en/about-us")],[
  Q("CAT","Croatian Cybersecurity Act and Regulation","Have you confirmed national categorisation and the applicable Croatian supervisory authority?","Review categorisation decision, relevant sector instructions and audit/self-assessment process.","Designation or notification; national control plan")
 ],"source-linked","2024-02-15"),
 CY:P("Security of Networks and Information Systems Laws of 2020 and 2025 (89(I)/2020, 65(I)/2025)","Digital Security Authority (DSA)",[
  "Review the amended legislation and DSA procedures for applicable category, register and national reporting rules. Do not apply obsolete NIS1 digital-provider decisions without checking current validity."
 ],[S("DSA — consolidated laws, English translation","https://dsa.cy/images/pdf-upload/law-en/Law-89-I-65-I-2025.pdf")],[
  Q("DSA","Security of Networks and Information Systems Laws","Have you validated current DSA identification/registration and reporting procedures under the amended law?","Obtain current DSA decisions and verify entity classification and deadlines.","National scope and registration decision")
 ]),
 EE:P("Cybersecurity Act, amended effective 1 January 2026","Information System Authority (RIA)",[
  "Review the current Act and RIA technical guidance, including the applicability of the Estonian Information Security Standard (E-ITS) and alternative compliance approaches for your entity type."
 ],[S("Riigi Teataja — Cybersecurity Act, English text","https://www.riigiteataja.ee/en/tolge/pdf/528012026003"),S("RIA — Cyber Security in Estonia 2026","https://www.ria.ee/sites/default/files/documents/2026-02/Cyber-security-in-Estonia-2026.pdf")],[
  Q("EITS","Estonian Cybersecurity Act; RIA guidance","Have you reviewed the applicable national security requirements and E-ITS/other assurance route?","Determine exact scope and RIA registration/reporting instructions; document selected security standard and justification.","Legal scope record; assurance plan")
 ],"source-linked","2026-01-01"),
 FR:P("French NIS2 transposition: verify current enacted legislation and ANSSI guidance","ANSSI",[
  "ANSSI advice published in November 2026 described national transposition as ongoing. Treat the EU baseline as preparation; check the latest law, decree and entity-specific instructions before drawing any national legal conclusion."
 ],[S("ANSSI — NIS2 obligations and preparation","https://aide.messervices.cyber.gouv.fr/fr/article/directive-nis-2-quelles-obligations-pour-les-entites-concernees-ogz52n/"),S("ANSSI — NIS/NIS2 regulation","https://cyber.gouv.fr/reglementation/cybersecurite-systemes-dinformation/directives-nis-nis2-et-dispositif-saiv/")],[
  Q("MON","ANSSI NIS2 guidance (preparatory)","Is there an owner monitoring French transposition, applicability and final registration/reporting procedures?","Check current enacted national law and ANSSI guidance; prepare without treating draft obligations as binding.","Regulatory change log and legal decision")
 ],"preparatory"),
 GR:P("Law 5160/2024","National Cybersecurity Authority (NCSA)",[
  "Covered essential and important entities must register in the NCSA entity register. Use the official government service.",
  "NCSA's December 2026 decision guidance covers significance and reporting, including secure incident submissions; validate the current official instructions before use."
 ],[S("Gov.gr — NCSA entity register","https://www.gov.gr/en/services/1000746/aftodilosi-ontotiton-nis2"),S("NCSA — significant incident decision, December 2026","https://cyber.gov.gr/ta-kritiria-charaktirismoy-kai-oi-ypochreoseis-anaforas-toy-simantikoy-peristatikoy-stin-efimerida-tis-kyverniseos-i-schetiki-apofasi/")],[
  Q("REG","Law 5160/2024; NCSA register","Has the organisation completed the applicable NCSA registration and retained confirmation?","Validate the national entity type and update registry details according to current instructions.","Register receipt; classification"),
  Q("THR","NCSA decision FEK B 7601/16.12.2026","Are the current Greek significance criteria and secure submission instructions reflected in your playbook?","Review the decision and test the reporting and encryption process internally.","Threshold matrix and exercise record","all",1)
 ]),
 HU:P("Act LXIX of 2024 on Cybersecurity of Hungary","Confirm relevant Hungarian supervisory authority (including SZTFH where applicable)",[
  "Check statutory category, registration of entity/system details, security classification, procedures and applicable audit requirements. The competent authority varies with entity type."
 ],[S("National legislation database — Act LXIX of 2024","https://njt.jog.gov.hu/jogszabaly/en/2024-69-00-00")],[
  Q("SYS","Act LXIX/2024 §28","Have required entity and electronic information-system details, security classifications and changes been recorded for the applicable authority?","Verify the authority, statutory data and action deadlines; keep registration evidence.","Register data inventory and receipt"),
  Q("AUD","Act LXIX/2024; applicable secondary rules","Have you identified audit obligations and the appropriate auditor/assessment route?","Review applicable auditing regulations and eligibility; confirm schedule without assuming a universal deadline.","Audit applicability memo and plan")
 ]),
 IE:P("Irish national cyber security legislation — verify current enacted status; NCSC preparations","National Cyber Security Centre Ireland (NCSC-IE)",[
  "Official NCSC material describes preparation for transposition and future portals/framework. Verify current enacted Act and statutory instruments rather than assuming pending or completed status.",
  "Ireland's NCSC describes CyFun as a planned compliance-framework component; do not claim certification or conformity merely by using this assessment."
 ],[S("NCSC-IE — NIS2","https://ncsc.gov.ie/nis/"),S("NCSC-IE — CyFun framework","https://ncsc.gov.ie/CyFun/")],[
  Q("MON","NCSC-IE NIS2 guidance (preparatory)","Is the applicable Irish legislation, regulator, registration and reporting process under active review?","Monitor national legal sources and NCSC announcements; update the scope determination.","Regulatory monitoring log; legal review")
 ],"preparatory"),
 LV:P("National Cybersecurity Law of 20 June 2024","National Cybersecurity Centre; Constitution Protection Bureau and relevant CSIRT",[
  "The Act took effect 1 September 2024. §§22–23 address status notification, §25 provides for designation of a cybersecurity manager and notification of appointment and changes within five working days. Verify implementing Cabinet rules and original Latvian text.",
  "§28 requires a cyber-risk and ICT continuity plan, with training; national self-assessment duties require validation."
 ],[S("Likumi — National Cybersecurity Law (official English translation)","https://likumi.lv/ta/en/en/id/353390-national-cybersecurity-law")],[
  Q("MGR","National Cybersecurity Law §25","Have you appointed an appropriately qualified cybersecurity manager and notified the appropriate authorities of appointment/changes within the applicable five working days?","Validate Cabinet qualifications and notification requirements; keep evidence locally, not in this tool.","Appointment and notification receipt"),
  Q("PLAN","National Cybersecurity Law §28","Do you have a documented cyber-risk and ICT operational continuity plan and regular relevant training?","Confirm required content under the Cabinet rules; obtain approval and exercise the plan.","Approved plan and training/exercise record")
 ],"source-linked","2024-09-01"),
 LT:P("Updated Cyber Security Law (effective 18 October 2024)","National Cyber Security Centre (NKSC)",[
  "NKSC guidance describes inclusion in the cybersecurity entity register as an ongoing identification process. Check current identification, applicable risk management rules and any formal notice."
 ],[S("NKSC — updated Cyber Security Law","https://www.nksc.lt/naujienos/isigalioja_atnaujintas_kibernetinio_saugumo_istaty.html"),S("NKSC — implementation FAQ","https://www.nksc.lt/ksra-duk.html?q=14")],[
  Q("REG","Lithuanian Cyber Security Law; NKSC FAQ","Have you checked whether the entity is identified in the national cybersecurity entity register and what requirements follow?","Contact NKSC if status is unclear; track registration and relevant implementation instructions.","Register/notice and national scope decision","all",1)
 ],"source-linked","2024-10-18"),
 LU:P("Law of 5 May 2026 on measures to ensure a high level of cybersecurity","ILR; confirm sector-specific competent authority",[
  "The law took effect on 10 May 2026. ILR guidance gave an initial self-registration deadline of 10 July 2026; confirm subsequent qualification rules and applicable sector authority.",
  "Existing pre-entry self-registration may remain valid if correct and up to date; absence of registration does not exempt an entity."
 ],[S("ILR — NIS2 law","https://www.ilr.lu/secteurs-activites/niss/nis-2/"),S("ILR — self-registration","https://www.ilr.lu/secteurs-activites/niss/auto-enregistrement/")],[
  Q("REG","Law of 5 May 2026; ILR registration guidance","Have you completed and verified the applicable self-registration including current details?","Confirm registration status, initial or subsequent deadline, and authority.","Registration receipt; data change log","all",1)
 ],"source-linked","2026-05-10"),
 MT:P("Measures for a High Common Level of Cybersecurity across the EU (Malta) Order, S.L. 460.41, Legal Notice 71/2025","Critical Infrastructure Protection authorities; confirm current competent authority",[
  "Official consolidated order provides national scope provisions, including local government subject to risk criteria. Check in-force provisions, authority decisions, applicable registration and incident reporting instructions."
 ],[S("Legislation Malta — consolidated S.L. 460.41","https://legislation.mt/getpdf/698076d063aaee247463a1ac")],[
  Q("ORDER","S.L. 460.41 Arts. 3–4 and relevant provisions","Have you checked Malta's national entity categories, commencement and competent authority instructions?","Verify current consolidated order; document required registration, information and reporting steps.","Local scope review and registration record")
 ],"source-linked","2026-01-23"),
 NL:P("Cyberbeveiligingswet (Cbw)","NCSC and relevant sector CSIRT/supervisor",[
  "Official NCSC guidance states commencement on 15 August 2026. Covered organisations have care, registration and reporting obligations.",
  "Significant-incident notices use the MijnNCSC central reporting point, reaching the relevant CSIRT and supervisor; sector-specific threshold rules must be checked."
 ],[S("NCSC — Cyberbeveiligingswet","https://www.ncsc.nl/cyberbeveiligingswet-nis2"),S("NCSC — reporting duty","https://www.ncsc.nl/cyberbeveiligingswet-nis2/meldplicht")],[
  Q("REG","Cbw; NCSC registration guidance","Has the entity confirmed Cbw scope and completed registration under the current rules?","Use the current NCSC registration instructions; verify sector authority.","Registration evidence and legal decision"),
  Q("INC","Cbw; NCSC reporting guidance","Have sector-specific significant-incident thresholds and MijnNCSC reporting been tested?","Map ministerial sector regulations, define threshold checks and verify submission channel.","Threshold matrix; exercise and contact log","all",1)
 ],"source-linked","2026-08-15"),
 PL:P("Amended Act on the National Cybersecurity System (KSC)","Ministry of Digital Affairs and relevant sector authorities",[
  "National guidance requires self-identification using Article 5 and Annexes 1/2 and relevant registration into the KSC list. Official 2026 timeline includes phased obligations for registration, ISMS and S46 connection; confirm those applicable to the entity."
 ],[S("Ministry — self-identification","https://www.gov.pl/web/baza-wiedzy/nowelizacja-ustawy-o-krajowym-systemie-cyberbezpieczenstwa-ksc---jak-dokonac-samoidentyfikacji"),S("Ministry — statutory milestones","https://www.gov.pl/web/cyfryzacja/nowelizacja-ustawy-o-krajowym-systemie-cyberbezpieczenstwa-ksc--najwazniejsze-terminy")],[
  Q("KSC","KSC Art. 5, Annexes 1–2; ministry guidance","Have you self-identified and registered in the KSC list or confirmed ex officio entry?","Confirm the entity's listing method and current deadline; retain registration evidence.","KSC record and legal decision"),
  Q("S46","KSC; ministry timeline","Have you planned the applicable ISMS implementation and S46 connection/reporting milestones?","Use current official deadline schedule for your category and assign owners.","ISMS roadmap; S46 plan and status","all",1)
 ]),
 PT:P("Decree-Law 125/2025, new Cybersecurity Legal Regime (RJC)","Centro Nacional de Cibersegurança (CNCS) and relevant sector authority",[
  "Published 4 December 2025; commencement 120 days after publication. CNCS FAQ identifies staggered effects for some security measures and sanction provisions following regulations. Verify current secondary regulations rather than assuming everything applies on a single date."
 ],[S("CNCS — NIS2 and RJC","https://www.cncs.gov.pt/pt/diretiva-nis-2/"),S("CNCS — RJC FAQ","https://www.cncs.gov.pt/pt/perguntas-frequentes/"),S("CNCS — decree publication","https://dyn.cncs.gov.pt/pt/detalhe/art/135973/publicado-o-decreto-lei-que-aprova-o-novo-regime-juridico-da-ciberseguranca")],[
  Q("PHASE","Decree-Law 125/2025; CNCS RJC FAQ","Have you determined the entity-specific regulatory phases, registration and applicable security provisions?","Review current RJC implementation regulations, applicable dates and CNCS registration/reporting processes.","Local applicability memo; phased compliance schedule","all",1)
 ]),
 RO:P("Government Emergency Ordinance 155/2024, as amended; check current consolidated version","National Cyber Security Directorate (DNSC)",[
  "The Romanian government describes preliminary scope evaluation under OUG 155/2024. Confirm current amendments, notification and registration procedures, assessment requirements and authority instructions."
 ],[S("Romanian public services — DNSC scope/risk evaluation","https://serviciipublice.gov.ro/serviciu/serviciul-evaluarea-riscurilor-cibernetice-maturitatii-organizationale-pentru-entitatile-notificate"),S("European Commission — Romania","https://digital-strategy.ec.europa.eu/en/policies/nis2-directive-romania")],[
  Q("DNSC","OUG 155/2024; DNSC public service","Have you confirmed national scope and current DNSC notification and risk/maturity-assessment requirements?","Consult current Romanian legislation and DNSC instructions; retain submission/assessment evidence.","Local scope decision and DNSC correspondence")
 ]),
 SK:P("Act 69/2018 on Cybersecurity, amended by Act 366/2024","National Security Authority (NBÚ)",[
  "Amendment took effect 1 January 2025. The identification mechanism for basic-service operators changed; national service definitions, registration and critical-service obligations require confirmation."
 ],[S("NBÚ — amendment and identification guidance","https://www.nbu.gov.sk/data/att/3086.pdf"),S("NBÚ — NIS2 and related rules","https://cra.nbu.gov.sk/en/getting-started/related-legislation/")],[
  Q("BASIC","Act 69/2018 as amended by 366/2024","Have you classified the applicable basic/critical service and checked the registration and change-notification process?","Review the national service definitions and current NBÚ guidance; retain registration evidence.","Legal scope decision and registry evidence")
 ],"source-linked","2025-01-01"),
 SI:P("Information Security Act (ZInfV-1), Official Gazette No. 40/25","Government Information Security Office (URSIV)",[
  "Effective 19 June 2025. National guidance states self-registration within 30 days of satisfying conditions or receiving a designation decision. The initial transition deadline was 19 December 2025.",
  "Check current signed-PDF/CSV submission instructions and applicable reporting requirements."
 ],[S("GOV.SI — obligations and support","https://www.gov.si/teme/obveznosti-in-podpora-zavezancem-po-zakonu-o-informacijski-varnosti-zinfv-1"),S("GOV.SI — self-registration guidance","https://www.gov.si/novice/2025-11-20-ponovni-poziv-k-samoregistraciji-zavezancev-po-novem-zakonu-o-informacijski-varnosti/")],[
  Q("REG","ZInfV-1 Arts. 6–7; URSIV guidance","Have you met the applicable 30-day self-registration obligation or initial transition deadline?","Confirm trigger date and current URSIV submission channel, submit and retain proof.","Registration receipt and trigger date")
 ],"source-linked","2025-06-19"),
 ES:P("Spanish cybersecurity coordination and governance legislation — confirm enactment and current provisions","Relevant Spanish competent authority; Department of National Security (DSN) information",[
  "Official material identified a draft law and indicated transposition pending in the 2025 annual national security report published in 2026. Verify current enacted BOE text and authority instructions; no national deadline is assumed here."
 ],[S("DSN — draft cybersecurity coordination and governance law","https://www.dsn.gob.es/es/actualidad/sala-de-prensa/anteproyecto-ley-coordinacion-gobernanza-ciberseguridad"),S("European Commission — Spain","https://digital-strategy.ec.europa.eu/en/policies/nis2-directive-spain")],[
  Q("MON","DSN preparatory guidance","Is there an owner checking the enacted Spanish law, national scope, authority and submission requirements?","Review the latest BOE and sector instructions before deciding national scope or legal deadlines.","Legal monitoring and scope decision")
 ],"preparatory")
};
export const COUNTRY_PACKS=Object.freeze(countryRecords);
const fiAuthority={
 electricity:"Energy Authority",district:"Energy Authority",oil:"Finnish Safety and Chemicals Agency (Tukes)",
 gas:"Energy Authority or Tukes (gas activity determines authority)",hydrogen:"Energy Authority or Tukes (transmission vs production/storage)",
 air:"Traficom",rail:"Traficom","water-transport":"Traficom",road:"Traficom",
 banking:"FIN-FSA (verify DORA sector rules)",finance:"FIN-FSA (verify DORA sector rules)",
 health:"Finnish Supervisory Agency or Fimea (healthcare vs medicines)", "critical-med":"Fimea",
 drinking:"Economic Development Centre",wastewater:"Economic Development Centre",
 ixp:"Traficom",dns:"Traficom",tld:"Traficom",cloud:"Traficom",datacentre:"Traficom",cdn:"Traficom",
 "qualified-trust":"Traficom",trust:"Traficom",telecom:"Traficom",msp:"Traficom",mssp:"Traficom",
 central:"Traficom (public-sector legislation)",regional:"Traficom (public-sector legislation)",space:"Traficom",postal:"Traficom",
 waste:"Finnish Supervisory Agency",chem:"Tukes",food:"Finnish Food Authority",med:"Fimea",electronics:"Tukes",electrical:"Tukes",machinery:"Tukes",vehicles:"Traficom","transport-equipment":"Traficom",marketplace:"Traficom",search:"Traficom",social:"Traficom",research:"Traficom","domain-registration":"Traficom (domain registrar guidance)"
};
export function countryPack(code,selected=[]) {
 if(typeof code!=="string"||!Object.hasOwn(COUNTRY_PACKS,code))return null;
 const r=COUNTRY_PACKS[code];
 const candidates=code==="FI"?[...new Set(selected.map(a=>fiAuthority[a.id]).filter(Boolean))]:[];
 return {code,name:COUNTRIES[code],...r,candidates};
}
export function nationalControls(pack,scope){
 if(!pack)return [];
 const pub=scope.selected.some(a=>a.publicAdmin), privateActivity=scope.selected.some(a=>a.annex>0&&!a.publicAdmin), hasSectorLaw=scope.selected.every(a=>a.sectorAct||a.telecom||a.trust||a.publicAdmin||a.annex===0);
 // No automatic legal finding: every national control is a conditional review.
 const source=pack.sources[0];
 const all=[{id:"SCOPE",ref:pack.law,question:"Has a qualified reviewer checked exact national scope, classification, exceptions and the competent authority for this legal entity?",action:"Validate current law, designations, activity, jurisdiction and sector provisions using the national sources; retain the signed scope decision.",evidence:"Approved national applicability decision and sources",condition:"all",source:0},...pack.checks];
 return all.filter(q=>q.condition==="all"||q.condition==="essential"&&scope.classification==="essential"||q.condition==="public"&&pub||q.condition==="private"&&privateActivity&&!hasSectorLaw&&scope.outcome==="likely").map(q=>({
  id:"NAT-"+pack.code+"-"+q.id,domain:"national",question:q.question,action:q.action,evidence:q.evidence,owner:"Legal / Compliance / Security",priority:3,ref:q.ref,source:pack.sources[q.source]||source,layer:"national"
 }));
}
export function allNationalControls(){
 return Object.entries(COUNTRY_PACKS).flatMap(([code,p])=>[...p.checks,{id:"SCOPE"}].map(q=>({id:"NAT-"+code+"-"+q.id})));
}
