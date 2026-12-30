# Assessment methodology — EU and national review

Ruleset: EU-national-2026-12-30. Authoring/source check date: 30 December 2026. This is an initial, non-lawyer-reviewed implementation. The official legislation and national transposition prevail.

## Scope

Evaluate one legal entity's activities, not just the group name. Sector matching uses selected activity descriptions as a screening aid. Definitions in Annex I/II and linked sector legislation need validation, including NACE Rev. 2 where specified. The program does not look up corporate data, validate actual services or assess every edge case.

Size threshold logic:
- Small-or-micro screen: fewer than 50 annual work units AND (turnover ≤ €10m OR balance sheet total ≤ €10m).
- Within medium ceiling: fewer than 250 AWU AND (turnover ≤ €50m OR balance sheet total ≤ €43m).
- Medium: above small screen and within medium ceiling; large: exceeds medium ceiling. The engine uses three-valued logic for missing data.
- Users must establish adjusted figures under Recommendation 2003/361/EC, including partner/linked enterprises, periods and two-consecutive-period rules or new-enterprise estimates. No company ownership calculator is implemented. NIS2 Article 2(1) excludes application of Recommendation Annex Article 3(4); national application/independence nuances require review.

Ordinary Annex I large entities typically screen essential; medium Annex I and medium/large Annex II usually important. Qualified trust providers, TLD registries and DNS services plus central administration are flagged essential irrespective of size. Public electronic communications and other trust providers have size-independent scope rules. Regional administration, exceptional Member State identification, former NIS1 operators, CER designations, exemptions, lex specialis, mixed activities and cross-border jurisdiction require individual validation.

An absence of ordinary triggers is not out-of-scope legal advice. Unknown designation, unadjusted or unstable size figures, uncertain activity, inconsistent inputs and possible exemptions are surfaced. Domain name registration providers may have distinct Article 28/27 obligations, even when Articles 20–23 do not apply on that basis alone. The voluntary cybersecurity baseline is still shown in all reports; legal scope remains separate. Confirm the relevant national implementing act, authority, guidance, submission mechanism and deadlines.

## Readiness

Each practical control is scored as:
- implemented: 1 point (self-reported);
- partially implemented: 0.5;
- not implemented, unknown, unresolved non-applicability: 0.

Readiness = sum / all included controls × 100, rounded. Coverage = implemented + partial + missing answers divided by all included controls. Unknown and unvalidated non-applicability remain unresolved; neither is excluded from the denominator. Reference notes are not reviewed or verified. These metrics are design choices, not legal requirements, audit opinions, or standards certifications. Risk and compensating measures require review outside the score.

P1: missing high-priority control, suggested 0–30 days; P2: other missing controls or high-priority partial/unknown/N-A, suggested 31–60 days; P3: other unresolved controls, suggested 61–90 days; Evidence: self-reported implemented but no reference, suggested 30 days. Adapt dates to risk and legal deadlines; incident reporting timelines are statutory and not deferred by remediation windows. Suggested owners are roles, not confirmed assignments. Unknown items need verification before remediation; no false claims of vulnerabilities or completed controls are generated.

## National review layer

All 27 national packs contain primary government/authority or EU Commission references, selected local-law review actions, source-check dates and verification status. France, Ireland and Spain are preparatory verification packs; this label does not assert enactment status today. Source-linked does not mean legally validated. Finland includes conditional private-sector and public-sector review, possible sector supervisors, registration, risk operating model, update and reporting checks. The EU screen is never automatically replaced by a national classification. National scope extensions, exclusions, entity designations, local procedures and current deadlines require independent validation. For cross-border entities, repeat for relevant jurisdictions.

The core EU, optional detailed, domain registration, national and Regulation 2024/2690 topic layers are separately reported. Combined progress counts prompts but is not a compliance metric. The UI shows core readiness separately. Scores are not comparable across different assessment depths or country packs without normalisation.

## Implementation limits

Regulation (EU) 2024/2690 activates 49 Annex topic prompts and one significance review prompt for relevant service types. These are not exhaustive tests of every subparagraph, numeric threshold, technical parameter or documented exemption. If scope is uncertain, use the prompts as voluntary readiness checks. Incident outputs are drafts, not submissions. Evidence, group-size aggregation, exact national-law classification, and sector legislation still require human review.

Assessment exports contain potentially sensitive security gaps. Do not publish them. A draft policy is not evidence of operation. Candidate risk records deliberately leave risk and acceptance fields blank. All statutory timing examples must be validated against effective law and the specific entity's trigger.

Version 0.2.1 separates regulatory review actions from implementation gaps, unassessed-control validation and evidence-only collection. Regulatory checks have no generic remediation deadline: validate statutory obligations promptly. Risk register candidates exclude evidence-only and legal-review tasks and use stable control-derived IDs; treat candidates as unmeasured scenarios.
