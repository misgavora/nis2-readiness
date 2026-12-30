# Release test report — v0.3.0

Research and release preparation date: 30 December 2026.

## Executed

- `npm run check`: syntax validation and Node.js tests, **69 passed, zero failures**.
- Applicability regression matrix: **3,645** combinations (27 Member States × 45 activity choices × 3 size bands). Checks coverage, principal EU outcomes and conditional flags; not proof of complete legal applicability.
- Regulatory data checks: all 27 national records, distinct control identifiers, HTTPS source metadata, conditional national and implementing regulation prompts.
- Security-oriented regression checks: malformed/imported objects, allowlisted statuses, size-limited JSON, ignored imported calculated results, formula neutralisation, text-only markup, restrictive CSP, no remote executable scripts, sensitive note exclusion from policy text.
- Document output checks: tailoring to profile, unresolved risk fields, source mapping, draft/approval markings and absence of unsafe HTML from untrusted profile fields.
- Native Office export tests: ZIP CRC and entry validation, editable OOXML structures, 11 policy files, all six workbook sheets, regulatory and risk row integrity, typed user text, XML escaping, trusted source hyperlinks and JSON import round trip.
- Independent file-opening checks: sample Word files opened with python-docx and rendered in LibreOffice; Excel opened with openpyxl, including worksheet counts, filters and frozen headers. Complete example package contained 18 files.
- Git whitespace validation and release archive integrity.

## User functional review

The user successfully loaded the v0.2.0 UI, screened a fictional Finnish manufacturer and assessed 14 of 64 controls. The four exported files were inspected; all 64 control IDs were present and unique. Review found an incorrect Section 9 subsection in five rows, prefill gaps, and evidence-only actions treated as risk candidates. Version 0.2.1 addresses these defects and adds regression tests. A subsequent fictional German cloud-provider report in v0.2.1 showed the expected preliminary important-entity screen and 112 controls (34 core, 24 detailed, 4 national and 50 implementing regulation topics), with separate regulatory and validation workstreams.

## Not completed

- Playwright browser smoke test: attempted with the available Playwright library, but Chromium executable was missing in the build workspace. The updated test covers country selection, detailed controls, downloads, imports, fictional example, injected markup, mobile width, PDF and network request boundaries. GitHub Actions is configured to install Chromium and run it. Review the actual CI outcome before public deployment.
- Microsoft Word/Excel desktop and web compatibility and full browser download/import verification on the user device remain pending.
- Independent penetration test, browser accessibility audit, full production hosting header verification and supply-chain audit.
- Independent national legal validation and exhaustive legal clause-by-clause assessment. URL syntax is checked; automated live link availability and change monitoring are not implemented.

These are project regression/security-oriented tests, not an independent audit or certification. The test report does not claim that every legal scenario or potential attack is covered.
