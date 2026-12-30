# Misgavora NIS2 Readiness — Project whitepaper

## 1. The challenge
Organisations cannot resolve cybersecurity compliance simply by mapping a company's name to a sector. Legal entity boundaries, services, linked-enterprise size, exceptional designations and Member State law matter. Even after scope is established, creating meaningful governance records, evidence expectations, action plans and draft policies consumes time and expertise.

Misgavora lowers this documentation burden without asserting that unknown facts are verified. The intended users are SMEs, larger enterprises, cybersecurity leaders, IT/OT teams, legal and management. The tool is free and open-source under Apache-2.0.

## 2. Design principles
- **Privacy by default:** no server-side processing or model inference; all assessment data is handled inside the browser.
- **Explainability:** each scope rationale and control carries an identifiable legal reference.
- **Uncertainty as a first-class state:** unverified inputs, unknown controls, potential exclusions and national-law questions never become positive claims.
- **Reusable outputs:** answer once, then generate role-based actions, evidence expectations and draft commitments.
- **Community auditability:** editable versioned source data, pure functions and automated regression tests.

## 3. Architecture

```mermaid
flowchart TD
 A[Entity profile and activity selection] --> B[EU applicability engine]
 A --> C[National source-linked review pack]
 B --> D[Conditional control selection]
 C --> D
 E[User security-control answers] --> F[Assessment and scoring]
 D --> F
 F --> G[Report and regulatory mapping]
 F --> H[Remediation and evidence registers]
 F --> I[Draft policies and management brief]
 F --> J[Local JSON project]
```

`catalog.js` contains EU categories and baseline prompts. `countries.js` contains dated national review profiles and conditional checks. `mapping.js` contains additional EU/detail and implementing regulation topics and selected national cross-references. `engine.js` sanitises and evaluates the profile, selects controls, scores and exports deterministic results. `documents.js` generates original, user-tailored working documents. `app.js` renders them via DOM text APIs. The `office-word.js`, `office-excel.js`, `office-zip.js` and `office.js` modules generate native editable documents, workbooks and a complete archive directly in the browser. No production data processing service is required.

## 4. Decision and trust boundaries
An EU-level result is a preliminary screen, not a national-law holding. National profiles provide selected official guidance and verification work, not comprehensive legal automation. A readiness indicator is an equally weighted model of answer status; it does not measure residual risk, control design adequacy, assurance or regulatory compliance. Sources are snapshots and may change. The proposed mitigation windows and owner roles are planning suggestions; statutory deadlines take priority.

Information is never automatically verified against a company registry, security product, supplier, regulator or corporate system. No real-world scanning, credential collection, incident submission or certification is performed. Evidence should be assessed by authorised people, and documentation should be approved before use.

## 5. Outputs and operational use
The recommended process is to validate the organisation scope, confirm national applicability with legal counsel, assign control owners, collect actual evidence, assess risk candidates, approve tailored policies and track closure. Management receives its decision brief and the relevant owners receive the action and evidence registers. The six-sheet Excel workbook tracks evidence, actions and candidate risks; its indicators are a snapshot, not a live calculation. The Word drafts and full archive reduce manual copying. Use the JSON project to revisit the assessment without re-entering details.

## 6. Future vision
Expand independent legal validation, national rules, sector overlays, languages, evidence integrations and document formats. Preserve offline, dependency-light operation. Voluntary read-only connectors must have explicit authorization and transparent data provenance. The project's success is measured by reduced repetitive workload and improved quality of decision records, not by claiming an automatic certificate.

## 7. Governance of the project
Contributors should cite current primary sources, distinguish law from guidance, write test fixtures and request independent review. Security changes should be risk-reviewed. Do not publish company assessment files. The independent security and legal review gate remains open for v0.3.0.
