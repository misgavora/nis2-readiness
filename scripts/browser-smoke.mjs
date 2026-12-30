// Optional integration test. Run after: npm install --no-save --package-lock=false playwright
// and npx playwright install chromium. Browser and server are for testing only.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm,readFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
const temp=await mkdtemp(join(tmpdir(),"nis2-smoke-")), base="http://127.0.0.1:8765";
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try {
 for(let i=0;i<30;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const issues=[],requests=[];
 async function openPage(){
  const p=await browser.newPage({viewport:{width:1365,height:900},acceptDownloads:true});
  p.on("pageerror",e=>{issues.push(String(e));console.error("Page error:",e.message);});
  p.on("request",r=>requests.push(r.url()));
  p.on("dialog",d=>d.accept());
  await p.goto(base,{waitUntil:"networkidle"});
  return p;
 }
 async function download(p,label,filename){
  console.log("Testing download:",label,"→",filename);
  const [file]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.getByRole("button",{name:label,exact:true}).click({timeout:15000})]).catch(async error=>{
   const notice=await p.locator("#toast").textContent({timeout:1000}).catch(()=>"");
   throw new Error("Export failed: "+label+". Notice: "+notice+". Page errors: "+issues.join("; "),{cause:error});
  });
  assert.equal(file.suggestedFilename(),filename,label);
  assert.equal(await file.failure(),null,label);
  const path=join(temp,filename);await file.saveAs(path);
  const bytes=await readFile(path);assert.ok(bytes.length>0,"Empty download: "+filename);
  if(/\.(docx|xlsx|zip)$/.test(filename))assert.equal(bytes.subarray(0,4).toString("hex"),"504b0304","Not an OOXML/ZIP file: "+filename);
  console.log("Downloaded:",filename,bytes.length,"bytes");
  return bytes;
 }
 async function importFixture(p){
  await p.locator("#file").setInputFiles(join(temp,"nis2-assessment.json"));
  await p.getByRole("heading",{name:"Is your organisation in scope?"}).waitFor();
  await p.waitForFunction(()=>document.getElementById("profile-name")?.value==="Test Oy");
  assert.equal(await p.locator("#profile-country").inputValue(),"FI");
  assert.equal(await p.locator("#profile-depth").inputValue(),"detailed");
 }
 const page=await openPage();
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
 // Save the real UI-created assessment first, then use an isolated Chromium
 // context per export. This avoids coupling the assertions to browser-specific
 // throttling of repeated programmatic downloads from the same origin.
 const saved=JSON.parse((await download(page,"Save JSON","nis2-assessment.json")).toString("utf8"));
 assert.equal(saved.profile.name,"Test Oy");
 assert.equal(saved.answers["GOV-01"].note,"<script>bad()</script>");
 for(const [label,filename] of [
  ["Export actions CSV","nis2-action-plan.csv"],
  ["Export evidence CSV","nis2-evidence-checklist.csv"],
  ["Download draft documentation","nis2-draft-documentation.md"],
  ["Export regulatory crosswalk","nis2-regulatory-crosswalk.csv"],
  ["Export regulatory review","nis2-regulatory-review.csv"],
  ["Download policy suite","nis2-policy-suite.md"],
  ["Export candidate risk register","nis2-risk-register.csv"],
  ["Download management brief","nis2-management-brief.md"],
  ["Assessment report (Word)","nis2-assessment-report.docx"],
  ["Assessment workbook (Excel)","nis2-assessment-workbook.xlsx"],
  ["Working documentation (Word)","nis2-draft-documentation.docx"],
  ["Policy suite (Word)","nis2-policy-suite.docx"],
  ["Management brief (Word)","nis2-management-brief.docx"],
  ["Download complete package (ZIP)","nis2-documentation-package.zip"],
  ["All individual policies (ZIP)","nis2-individual-policies.zip"],
  ["Download selected policy","policy-01-information-security-and-governance.docx"]
 ]){
  const exportPage=await openPage();
  try{
   await importFixture(exportPage);
   await exportPage.getByRole("button",{name:"View preliminary results"}).click();
   await exportPage.getByRole("heading",{name:"Likely important entity"}).waitFor();
   assert.ok((await exportPage.locator("#results").textContent()).includes("Test Oy"));
   await download(exportPage,label,filename);
  }finally{await exportPage.context().close();}
 }
 await importFixture(page);
 assert.equal(await page.locator("#profile-name").inputValue(),"Test Oy");
 await page.getByRole("button",{name:"Try example"}).click();
 await page.getByRole("heading",{name:"Likely important entity"}).waitFor();
 await page.pdf({path:join(temp,"report.pdf"),format:"A4",printBackground:true});
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-step="profile"]').click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(issues,[]);
 assert.ok(requests.every(r=>r.startsWith(base+"/")||r.startsWith("blob:"+base+"/")),requests.join("\n"));
 console.log("Browser smoke test passed: 17 downloads, import, example, PDF, mobile layout and security checks.");
} finally {
 await browser?.close();server.kill();await rm(temp,{recursive:true,force:true});
}
