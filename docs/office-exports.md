# Editable Office documentation — v0.3.0

From the assessment report, use the individual download buttons or **Download complete package (ZIP)**. Files are generated locally, with no model, service or account.

## Complete package contents (18 files)

- One Word assessment report, including scope, workstreams, regulatory review and legal source references.
- One Word working documentation bundle.
- One Word policy suite containing all 11 drafts.
- One Word management brief.
- Eleven standalone Word policies in the policies directory, for separate ownership and approval.
- One Excel assessment workbook.
- One importable JSON assessment project (including answers and notes).
- A readme describing the pack and limitations.

## Workbook

| Sheet | Use |
| --- | --- |
| Overview | Preliminary scope, coverage, readiness indicators, action counts and provenance |
| Control crosswalk | All selected controls, legal references and self-reported status |
| Action plan | Suggested corrective and verification work, editable owner, date, status and closure evidence |
| Regulatory review | Legal obligations, evidence expectations and fields for confirmed statutory triggers, deadlines and decisions |
| Evidence | All included evidence prompts, existing references and editable review fields |
| Candidate risks | Scenario candidates with unmeasured likelihood, impact, residual risk and risk ownership |

The workbook is an editable export snapshot. Tracker fields do not feed back into the browser or recalculate its indicators. Save tracker edits separately; re-export after updating the assessment. Candidate risks need actual risk analysis. Confirm all statutory deadlines before using them.

## Formats and safety

Files use native Office Open XML, rather than renamed HTML or CSV. A small dependency-free ZIP writer creates stored archive entries and validates paths. User-provided data is escaped in XML and is stored as typed text in spreadsheets, not executable formulas. Office hyperlinks are explicitly limited to official URLs already present in the ruleset. Exported files are macro-free. Compatibility tests cover independent file parsers and representative LibreOffice samples; Microsoft Office and browser end-to-end checks remain pending.

All documents are working drafts, not proof of implementation, legal determinations or regulator submissions. Validate legal scope, evidence, policy commitments and accountable approvals. The complete archive is not encrypted and contains security-sensitive assessment data. Keep it in an appropriate controlled location; never commit it to a public repository.
