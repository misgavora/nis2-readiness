// Optional integration test. Run after: npm install --no-save --package-lock=false playwright
// and npx playwright install chromium. Browser and server are for testing only.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
const temp=await mkdtemp(join(tmpdir(),"nis2-smoke-")), base="http://127.0.0.1:8765";
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try {
 for(let i=0;i<30;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1365,height:900},acceptDownloads:true});
 const issues=[],requests=[];
 page.on("pageerror",e=>issues.push(String(e)));
 page.on("request",r=>requests.push(r.url()));
 page.on("dialog",d=>d.accept());
 await page.goto(base,{waitUntil:"networkidle"});
 await page.getByRole("heading",{name:"Is your organisation in scope?"}).waitFor();
 await page.locator("#profile-name").fill("Test Oy");
 await page.locator("#profile-country").selectOption("DE");
 await page.getByRole("heading",{name:"Germany — national review"}).waitFor();
 await page.locator("#profile-country").selectOption("FI");
 await page.getByRole("heading",{name:"Finland — national review"}).waitFor();
 await page.locator("#profile-depth").selectOption("detailed");
 await page.locator("#profile-eu").selectOption("yes");
 await page.getByRole("searchbox").fill("machinery");
 await page.locator('input[value="machinery"]').check();
 await page.locator("#profile-awu").fill("500");
 await page.locator("#profile-turnover").fill("60");
 await page.locator("#profile-balance").fill("45");
 await page.locator("#profile-aggregation").selectOption("confirmed");
 await page.locator("#profile-sizeStable").selectOption("confirmed");
 await page.locator("#profile-designation").selectOption("none");
 await page.locator("#profile-exemption").selectOption("none");
 await page.locator("#profile-sectorLaw").selectOption("none");
 await page.getByRole("button",{name:"Continue to security controls"}).click();
 assert.equal(await page.locator("#DET-01-status").count(),1);
 assert.equal(await page.locator("#NAT-FI-MODEL-status").count(),1);
 await page.locator("#GOV-01-status").selectOption("implemented");
 await page.locator("#GOV-01-note").fill("<script>bad()</script>");
 await page.getByRole("button",{name:"Generate assessment"}).click();
 await page.getByRole("heading",{name:"Likely important entity"}).waitFor();
 assert.ok((await page.locator("#results").textContent()).includes("<script>bad()</script>"));
 assert.equal(await page.locator("#results script").count(),0);
 for(const [label,filename] of [["Export actions CSV","nis2-action-plan.csv"],["Export evidence CSV","nis2-evidence-checklist.csv"],["Download draft documentation","nis2-draft-documentation.md"],["Export regulatory crosswalk","nis2-regulatory-crosswalk.csv"],["Export regulatory review","nis2-regulatory-review.csv"],["Download policy suite","nis2-policy-suite.md"],["Export candidate risk register","nis2-risk-register.csv"],["Download management brief","nis2-management-brief.md"],["Assessment report (Word)","nis2-assessment-report.docx"],["Assessment workbook (Excel)","nis2-assessment-workbook.xlsx"],["Download complete package (ZIP)","nis2-documentation-package.zip"],["All individual policies (ZIP)","nis2-individual-policies.zip"],["Download selected policy","policy-01-information-security-and-governance.docx"],["Save JSON","nis2-assessment.json"]]){
  const pending=page.waitForEvent("download");await page.getByRole("button",{name:label,exact:true}).click();
  const file=await pending;assert.equal(file.suggestedFilename(),filename);await file.saveAs(join(temp,filename));
 }
 await page.locator("#file").setInputFiles(join(temp,"nis2-assessment.json"));
 await page.getByRole("heading",{name:"Is your organisation in scope?"}).waitFor();
 assert.equal(await page.locator("#profile-name").inputValue(),"Test Oy");
 await page.getByRole("button",{name:"Try example"}).click();
 await page.getByRole("heading",{name:"Likely important entity"}).waitFor();
 await page.pdf({path:join(temp,"report.pdf"),format:"A4",printBackground:true});
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-step="profile"]').click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(issues,[]);
 assert.ok(requests.every(r=>r.startsWith(base+"/")),requests.join("\n"));
 console.log("Browser smoke test passed.");
} finally {
 await browser?.close();server.kill();await rm(temp,{recursive:true,force:true});
}
