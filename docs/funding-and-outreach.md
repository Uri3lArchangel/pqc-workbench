# Funding and outreach plan

Research checked on 27 December 2026. This is a prospecting plan, not an eligibility decision or an application. No funder or customer has been contacted.

## Near-term funding routes

| Route | Current status | Fit and next step |
| --- | --- | --- |
| [NLnet open call](https://nlnet.nl/news/2026/20261103-call.html) | The official page lists a 3 January 2027, 12:00 CET deadline and a proposal form at [nlnet.nl/propose](https://nlnet.nl/propose/). Its [contact page](https://nlnet.nl/contact/) says the regular-question form is for questions; project proposals should use the separate proposal form. | Best current grant fit if the funded work is an open, reusable public-good component. NLnet says project outputs must be available under a free and open-source license. Its currently listed themes are Restack and CodeSupply; neither is an obvious direct match, so the open call may be a better route. Check the European Dimension and applicant eligibility before applying. The official page does not state an award amount, so do not promise a requested figure until the applicant guide is checked and a milestone budget is approved. |
| [Qualcomm Make in Africa](https://www.qualcomm.com/company/locations/africa/qualcomm-make-in-africa) | The official page lists 2027 applications as open from 17 November 2026 through 24 January 2027. It describes an equity-free mentorship cohort, up to 10 startups, one Social Impact Fund award, and a completion stipend of USD $5,000 for other participating startups that meet program requirements. | Conditional fit. The program looks for early-stage African startups applying advanced connectivity and processing technology to end-to-end solutions, including hardware; Arduino UNO Q and VENTUNO Q proposals are welcome. PQC Workbench is currently a browser/CLI software prototype and has no Qualcomm or embedded integration. Apply only if the team can present a real, scoped edge or IoT use case and meet the startup criteria without claiming an integration that does not exist. |
| NITDA International Cybersecurity Conference Hackathon | Search results showed a NITDA-branded challenge and a 2–4 person team eligibility rule. Opening its official challenge site produced a Chrome certificate privacy warning. Award details and whether applications are open could not be verified. | Do not submit or send information to this site until its certificate and current call are independently verified. No grant amount was confirmed. |

## Recommended order

1. Prepare an NLnet-ready public-good work package: a documented, open-source, customer-controlled inventory core, language coverage and labeled test corpus, and migration guidance. Keep the commercial hosted service separate from the public-good deliverable and check the fund’s applicant and European Dimension rules.
2. Treat Qualcomm as a second, conditional route. A suitable honest proposal would test cryptographic inventory and migration planning for an edge/IoT gateway, but first show a concrete device or platform use case and a credible technical partner.
3. Pursue paid design-partner work in parallel. A bounded, customer-controlled readiness sprint can validate buyer demand and produce stronger evidence for later investor conversations. Start with API-first payment infrastructure; approach banks after specialist review and a measured staging pilot.
4. Approach investors after there is evidence of a qualified reviewer, customer discovery, a paid or sponsored pilot, and a credible deployment plan. Do not pitch a large enterprise subscription as available today.

## Funding narrative to adapt

PQC Workbench aims to help engineering teams find cryptographic dependencies, understand what each observation does and does not prove, and plan a reviewed post-quantum migration. A browser-local folder scan lowers the setup barrier for an initial evaluation; a CLI is available for local workflows. Both are early heuristic tools. The current product does not provide a complete cryptographic inventory, certified protection, or an independently reviewed production service.

The public-good work should make the discovery and planning workflow easier to inspect and reuse: improve coverage measurement, build a labeled test corpus, identify blind spots, produce clear evidence and next steps, and keep customer execution inside the customer boundary. A separate commercial path can later fund expert-led staging pilots and a customer-hosted product after security, operations, and independent review gates are met.

## Draft for a funder conversation

**Subject:** Open-source PQC migration tooling for safer infrastructure transitions

Hello [Program team],

I am building PQC Workbench, an early tool for helping infrastructure teams map cryptographic dependencies and plan post-quantum changes in a way engineers can review. The current version is a bounded local heuristic scanner and a staged TLS planning aid; it is not a complete inventory, security certification, or production service.

I am exploring a public-good work package to improve reproducible coverage measurement, build a labeled test corpus, document known blind spots, and make the resulting inventory and migration guidance reusable under an open-source license. The commercial service path would remain customer-controlled and would require specialist review and independent security work before regulated production use.

Would this scope fit your current program, and are there applicant-location or European Dimension requirements we should check before preparing a proposal?

Regards,
[Name / TN-AGE]

This draft is not addressed to a verified person and has not been sent. Replace it with a program-specific note after checking eligibility and deciding what work and budget to request.

## What must be ready before applications

- Confirm the applicant legal entity, location, ownership, team size, and eligibility. Do not select or state a company status without confirmation.
- Decide whether the funded public-good work will be fully open source, including its deliverables and license.
- Agree on a milestone budget that covers qualified cryptography/TLS review, test corpus and coverage work, customer-hosted runner research, and independent security assessment. Do not invent an award request before the program’s cap and eligible costs are known.
- State measurable outcomes: supported languages and rules, corpus size and review method, measured precision/recall, resource-limit tests, evidence/report quality, and a documented threat model.
- Keep security claims narrow. No application should say “100% secure,” “full protection,” “bank-ready,” or imply a customer is vulnerable without authorized evidence.

## Customer outreach sequence

Use the [pricing and market-entry plan](pricing-and-market-entry.md) for the discovery email and service boundaries. First qualify mid-size payment/API providers such as Kora, SeerBit, and Nomba; then larger platforms. Verify each organization, role, and public business contact route before sending. The first email should request a short discovery conversation and should not include source, credentials, private keys, or production configuration.

No email or form has been submitted as part of this research. A specific send or submission needs a confirmed recipient or named program, a purpose, and the final content; grant forms also need the applicant facts and budget confirmed.
