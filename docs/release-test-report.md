# Release test report — v0.2.0

Research and release preparation date: 30 December 2026.

## Executed

- `npm run check`: syntax validation and Node.js tests, **54 passed, zero failures**.
- Applicability regression matrix: **3,645** combinations (27 Member States × 45 activity choices × 3 size bands). Checks coverage, principal EU outcomes and conditional flags; not proof of complete legal applicability.
- Regulatory data checks: all 27 national records, distinct control identifiers, HTTPS source metadata, conditional national and implementing regulation prompts.
- Security-oriented regression checks: malformed/imported objects, allowlisted statuses, size-limited JSON, ignored imported calculated results, formula neutralisation, text-only markup, restrictive CSP, no remote executable scripts, sensitive note exclusion from policy text.
- Document output checks: tailoring to profile, unresolved risk fields, source mapping, draft/approval markings and absence of unsafe HTML from untrusted profile fields.
- Git whitespace validation and release archive integrity.

## Not completed

- Playwright browser smoke test: attempted with the available Playwright library, but Chromium executable was missing in the build workspace. The updated test covers country selection, detailed controls, downloads, imports, fictional example, injected markup, mobile width, PDF and network request boundaries. GitHub Actions is configured to install Chromium and run it. Review the actual CI outcome before public deployment.
- Independent penetration test, browser accessibility audit, full production hosting header verification and supply-chain audit.
- Independent national legal validation and exhaustive legal clause-by-clause assessment. URL syntax is checked; automated live link availability and change monitoring are not implemented.

These are project regression/security-oriented tests, not an independent audit or certification. The test report does not claim that every legal scenario or potential attack is covered.
