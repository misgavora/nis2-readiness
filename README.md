# Misgavora NIS2 Readiness
[![License](https://img.shields.io/badge/License-Apache--2.0-blue)](LICENSE)
[![Version](https://img.shields.io/badge/Version-v0.3.0-blue)](https://github.com/misgavora/nis2-readiness/releases)
[![CI](https://github.com/misgavora/nis2-readiness/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/misgavora/nis2-readiness/actions/workflows/ci.yml)
![Coverage](https://img.shields.io/badge/Coverage-EU%2027-003399)
![Privacy](https://img.shields.io/badge/Privacy-Local--First-008080)
![Access](https://img.shields.io/badge/Access-Free-brightgreen)
[![Live Application](https://img.shields.io/badge/Status-Live-brightgreen)](https://misgavora.github.io/nis2-readiness/)
## Try the application

###  [Launch Misgavora NIS2 Readiness](https://misgavora.github.io/nis2-readiness/)

Free to use directly in your browser.
No installation, account, subscription or API key required.

![Misgavora NIS2 Readiness](assets/NIS2%20Readiness%20Cybersecurity%20Shield.png)

**Free, open-source NIS2 assessment and documentation for European organisations.**

Reduce the administrative burden of cybersecurity compliance. Enter your organisation's details, select its activities, and answer practical security questions. Misgavora generates a preliminary scope decision, country-specific review checklist, prioritised remediation roadmap, evidence register, regulatory crosswalk and draft policies — locally, without uploading sensitive information.

**Version 0.3.0** · Apache-2.0 · No account · No paid API · No runtime dependencies

> **Important:** this is a community self-assessment and documentation tool, not legal advice, a regulator-approved determination, an independent audit or compliance certification. National law and sector-specific rules take precedence. Controls are self-reported; draft policies require tailoring and approval. Never interpret the readiness indicator as a compliance percentage.

## Why this project exists

NIS2 preparation shouldn't require a costly platform or months of repetitive document authoring. Smaller organisations often lack dedicated regulatory expertise, while larger organisations must coordinate legal, management, security, IT, operations and suppliers. Misgavora provides a shared starting point: transparent decision logic, reusable evidence expectations and accountable actions.

## How it works

| Step | What you provide | What the tool prepares |
| --- | --- | --- |
| 1. Organisation | Member State, services, size, known legal considerations | Preliminary EU applicability/classification, national review pack and source links |
| 2. Security measures | Current status and optional evidence references | Core and conditional readiness indicators, gaps and suggested evidence |
| 3. Report | Review unresolved scope questions and actions | Report, regulatory mapping, roadmap and draft documentation |

Start with only the details you know. Use **Not sure** if information is missing. The tool will identify what needs verification rather than manufacture an answer. An example with fictional data is included.

## Assessment coverage

| Layer | Included in v0.3.0 |
| --- | --- |
| EU applicability | 18 primary Annex I/II sectors; 45 activity choices including separate domain-registration and other/unsure options; SME size screening, designation, exemptions and sector law flags |
| Guided core | 34 practical prompts mapped to Articles 20, 21, 23 and registration/jurisdiction obligations |
| Detailed mode | 24 additional operational prompts, for 58 core + detailed prompts |
| National | All 27 Member States have official-source-linked review packs; country-specific checks activate automatically |
| Finland | Cybersecurity Act 124/2025: risk operating model, all 12 §9 areas, management, incident reporting, registration/update duties and sector supervisor candidates; separate public administration review |
| Germany | BSIG registration, risk management, reporting and management cross-references |
| Belgium / Czechia and other states | Country-specific registration, regime, reporting, supervision or monitoring checks |
| Digital services | 49 Annex topic prompts + one significance review prompt for applicable Regulation (EU) 2024/2690 service types |
| Domain names | Two additional prompts for Article 28 registration data and access duties |

France, Ireland and Spain use preparatory verification profiles; current enactment must be confirmed. All country packs require independent review; none is a complete national scope engine. See [country coverage](docs/country-coverage.md).

## Automated outputs

| Output | Format | Purpose |
| --- | --- | --- |
| Assessment report | Word (.docx) / browser / print PDF | Scope, indicators, country guidance, gap analysis |
| Corrective action plan | CSV | Suggested owners, priorities, targets, actions and evidence |
| Evidence checklist | CSV | Evidence expectations and self-reported references |
| Regulatory crosswalk | CSV | Control ID, layer, legal reference, conditional national cross-reference, source and status |
| Regulatory review | CSV | Separate legal obligation checks, sources, evidence and statutory deadline validation |
| Candidate risk register | CSV | Potential risks to assess; evidence-only and regulatory review tasks excluded; likelihood, impact and residual risk intentionally unfinished |
| Policy suite | Word / Markdown | 11 tailored policy drafts covering governance, risk, incidents, continuity, suppliers, secure development, personnel, access, crypto, assets/physical and assurance |
| Management brief | Word / Markdown | Decisions, review priorities, proposed ownership and sign-off |
| Working documentation | Word / Markdown | Applicability decision record, management charter, risk structure, incident runbook, policy suite and management brief |
| Assessment workbook | Excel (.xlsx) | Six editable sheets: overview, control crosswalk, action plan, regulatory review, evidence, candidate risks |
| Individual policies | Word / ZIP | Choose one of 11 editable policy drafts or download all |
| Complete documentation package | ZIP | 15 Word documents, Excel workbook, importable JSON and readme |
| Assessment project | JSON | Save/reopen; schema v1 imports supported and results recalculated |

Select **Download complete package (ZIP)** on the report screen to generate the entire working pack in one click. Word and Excel files are native editable Office formats, generated directly in the browser without additional libraries or network calls. The workbook includes editable tracking fields, filters and frozen headers; it is an exported snapshot, not a live calculation engine. Re-export after changing the assessment in the app. The ZIP contains sensitive assessment data, including the JSON project. See [Office exports](docs/office-exports.md).

The templates use the organisation, country, service context, security owner, activated controls and user-provided status. They do **not** claim that proposed controls already operate. Review and approve the content; actual evidence, risk measurement and regulator submissions remain human responsibilities.

## Run locally

Requires Python 3 or another static server. Node.js 20+ is required only for tests. No npm install for runtime.

```sh
# After publishing the repository, use its actual clone URL:
git clone https://github.com/misgavora/nis2-readiness.git
cd nis2-readiness
python3 -m http.server 8085 --bind 127.0.0.1
```

Open **http://127.0.0.1:8085**. If you downloaded a release ZIP, extract it and run the server from its `nis2-readiness` directory. Do not open the HTML using file://, because browser module restrictions may prevent loading.

### Test the project

```sh
npm run check
```

The test suite includes SME boundaries, mixed activities, all 27 national packs, conditional regulation controls, malformed imports, data isolation, CSV formula neutralisation, safe markup, native Office export structures, archive integrity and draft generation. The regression matrix covers 3,645 country/activity/size combinations.

Optional end-to-end browser checks:

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node scripts/browser-smoke.mjs
```

See [release test report](docs/release-test-report.md). Browser tests are defined in CI; do not assume they passed before checking the results.

## Hosting and deployment

Misgavora NIS2 Readiness is publicly hosted on GitHub Pages.

- Live application: https://misgavora.github.io/nis2-readiness/
- Source repository: https://github.com/misgavora/nis2-readiness
- Licence: Apache 2.0

The application is built using HTML, CSS and JavaScript.
All assessment processing and document generation take
place locally in the user's browser.

No backend server, database, account or API key is required.

Organisations can also self-host the application within
their own environment.

GitHub Actions provides automated testing and deployment.

Never publish sensitive assessment exports, organisational
evidence or credentials to a public repository.

## Privacy and security

- Assessment data remains in browser memory. It is not transmitted, stored remotely or persisted automatically.
- No account, AI model, API key, database, CDN, remote fonts, cookies or analytics are needed.
- External official links open only when selected. The hosting service receives ordinary static asset requests.
- Exported files may contain sensitive organisational information. Store securely; do not commit them to the repo.
- Source code employs restrictive CSP, text-node rendering, allowlisted imports and spreadsheet formula protections. These are hardening measures, not an independent security audit.

See [SECURITY.md](SECURITY.md) for vulnerability disclosure and production hosting recommendations.

## Documentation and contributions

- [Project whitepaper](docs/project-whitepaper.md) — problem, approach, architecture and trust boundaries
- [Methodology](docs/methodology.md) — scope decisions and scoring
- [Country coverage](docs/country-coverage.md) — all 27 countries and official source links
- [Control mapping](docs/control-mapping.md) — reference model and interpretation limits
- [Office exports](docs/office-exports.md) — editable documents, workbook and complete package
- [Legal sources](docs/sources.md) — primary legislation and ruleset provenance
- [Roadmap](docs/roadmap.md) — future automation and national legal validation
- [Release test report](docs/release-test-report.md) — checks performed and remaining
- [Contributing](CONTRIBUTING.md) — how to improve the community project

We welcome legal specialists, small businesses, auditors, security engineers, translators and accessibility reviewers. National legal rule changes should include primary sources, dates, independent review and reproducible tests. Help us make NIS2 preparation more accessible without sacrificing accuracy or privacy.

## Contributing

Misgavora NIS2 Readiness is an open-source, community-driven
initiative. Contributions from cybersecurity professionals,
developers, regulatory specialists, auditors and organisations
across Europe are welcome.

### How you can contribute

- Improve national NIS2 regulatory mappings.
- Suggest additional security controls and assessment questions.
- Enhance automated policy and documentation templates.
- Report bugs and usability issues.
- Contribute translations and accessibility improvements.
- Improve automated testing and application security.

### Contribution process

1. Fork this repository.
2. Create a branch for your proposed changes.
3. Implement and test your changes.
4. Submit a pull request for maintainer review.

Regulatory contributions must include official legislative
references and, where applicable, supporting regression tests.

All contributions are subject to maintainer review before
being merged.

Please review our [Contribution Guidelines](CONTRIBUTING.md),
[Code of Conduct](CODE_OF_CONDUCT.md) and
[Security Policy](SECURITY.md).

Together, we can make cybersecurity compliance more
accessible to organisations across Europe.

## Licence

Apache-2.0. See [LICENSE](LICENSE). The project uses original practical prompts and links official legislation for verification. No affiliation with the European Union, ENISA, national authorities or certification bodies is implied. The Misgavora monogram is a provisional project identity; no third-party brand assets are bundled.
