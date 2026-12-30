import {individualPolicies} from "./documents.js";
import {reportData} from "./engine.js";
import {zipStore} from "./office-zip.js";
import {assessmentDocx,documentationDocx,policySuiteDocx,managementDocx,policyDocx} from "./office-word.js";
import {assessmentXlsx} from "./office-excel.js";
export {assessmentDocx,documentationDocx,policySuiteDocx,managementDocx,policyDocx,assessmentXlsx};
export const DOCX_MIME="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const XLSX_MIME="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export function individualPoliciesZip(a){
 return zipStore(individualPolicies(a).map((_,i)=>{const item=policyDocx(a,i);return [item.name,item.data]}));
}
export function completeDocumentationZip(a,answers){
 const info="MISGAVORA NIS2 READINESS\n\nWorking drafts and self-reported assessment snapshot. Not a legal determination, audit or certification. Validate national obligations, actual controls and evidence before approval. The Excel workbook contains editable trackers, not a live assessment engine; re-export after changing answers in the app.\n\nThis package includes potentially sensitive organisation details and security gap information. Store securely; do not publish.\n\nContents: assessment report, working documentation, policy suite, management brief, individual policies, Excel workbook and importable assessment JSON.\n";
 const entries=[["README.txt",info],["nis2-assessment-report.docx",assessmentDocx(a)],["nis2-draft-documentation.docx",documentationDocx(a)],["nis2-policy-suite.docx",policySuiteDocx(a)],["nis2-management-brief.docx",managementDocx(a)],["nis2-assessment-workbook.xlsx",assessmentXlsx(a)],["nis2-assessment.json",JSON.stringify(reportData(a.profile,answers),null,2)]];
 for(const [i] of individualPolicies(a).entries()){const item=policyDocx(a,i);entries.push(["policies/"+item.name,item.data]);}
 return zipStore(entries);
}
