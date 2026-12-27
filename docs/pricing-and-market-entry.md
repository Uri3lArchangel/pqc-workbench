# Pricing and market entry

## Recommended first market

Start with API-first payment infrastructure in Nigeria: payment gateways, payment service providers, processors, and B2B fintech platforms. Begin with a customer-selected cryptographic use case and a bounded integration in a non-production service. A focused product boundary is easier to scope than a bank-wide cryptographic program. That is a sales hypothesis to test with buyer interviews, not a guarantee of shorter procurement or a claim that any named organization is vulnerable.

The first conversation should be with a CTO, CISO, head of infrastructure, platform engineering lead, or security architect. Ask about their cryptographic inventory, vendor change process, TLS termination points, data retention, and migration ownership. Do not ask for production secrets, private keys, or proprietary source during discovery.

### Target order

1. **Mid-size payment and API infrastructure providers.** This is the first design-partner segment. Qualify candidate accounts such as Kora, SeerBit, and Nomba before outreach; verify the company, current role, and approved contact route first.
2. **Scaled fintech and payment platforms.** Paystack, Flutterwave, and Moniepoint are examples to qualify after the offer and delivery partner are ready. OPay and PalmPay are valuable later targets, with larger security and vendor-review expectations.
3. **B2B messaging and communications APIs.** The planner includes a protocol-specific E2EE pathway. Any paid integration needs the protocol owner’s supported PQC path and review of identities, key distribution, mixed-version clients, downgrade behavior, groups, and recovery. Do not offer a universal drop-in change.
4. **Banks and core financial infrastructure.** Approach GTCO/GTBank and similar institutions after a qualified cryptography/TLS delivery partner, a measured pilot, independent security review, and customer-hosted operating model are in place. Bank procurement and assurance requirements are likely to be heavier.

These examples are prospecting hypotheses, not statements that a company's systems are exposed or that it needs this product. Do not describe an organization as quantum-vulnerable without evidence from an authorized assessment.

## Offer ladder and indicative pricing

Prices are initial planning ranges in USD for scoped services, not quotes from a completed market survey. Scope, specialist availability, customer engineering time, taxes, travel, and third-party tools affect a statement of work. For Nigerian invoices, quote the agreed naira amount and conversion date in the contract.

| Offer | Indicative price | Scope and deliverables | Availability boundary |
| --- | ---: | --- | --- |
| Community CLI | $0 | Local heuristic scan, JSON or Markdown output, and self-service docs. Source stays on the user's machine. | Available now; no SLA, support, complete coverage, or production assurance. |
| Design-partner readiness sprint | First 2–3 partners: $2,500–$4,000; later standard range: $5,000–$8,000 | One product, one customer-selected cryptographic use case, up to 10 agreed service boundaries, about 2 weeks. Map dependencies and current stack; review standards and maintained implementation fit; set compatibility, evidence, and acceptance criteria; produce a staged integration roadmap. No production changes. | The public scanner cannot independently produce a complete inventory. Do not sell this as an expert assessment until a qualified cryptography/TLS reviewer is contracted and the customer approves the data-handling plan. |
| Staging migration pilot | $10,000–$25,000 per service boundary | About 4–6 weeks for one agreed non-production use case. Select an existing standard and maintained library/provider for the customer's stack; support integration in customer staging; verify interoperability, performance, failure behavior, monitoring, and rollback; prepare a customer change pack. | Partner-led only after the specialist is engaged and the use case, stack, library versions, peers, and staging controls are agreed. No automatic or unsupervised production rollout. |
| Migration partner retainer | $5,000–$12,000 per month, 3-month minimum | One product team and one active migration workstream at a time; roadmap upkeep, engineering/security review sessions, pilot planning, and implementation support under a monthly statement of work. | Offer after a successful scoped pilot. This is hands-on service work, not a current SaaS subscription. |

### Software pricing later

The public web planner provides use-case guidance, not a turnkey hosted integration service. The dashboard is a static sample; the browser-local scanner and CLI are early heuristic prototypes. The browser convenience path is for evaluation only and should not receive regulated source. After a customer-hosted integration runner, identity and access controls, audit trail, update process, evidence store, and independent security review exist, test a private-runner license around **$15,000–$40,000 per year per business unit**. Isolated, air-gapped, or multi-entity deployments should be custom-scoped only after those capabilities and support obligations exist. Treat these as future pricing hypotheses, not available products.

## What “implementation” means

The service should start from the customer's use case: key establishment, signatures, certificates/PKI, data encryption, or protocol-specific messaging. It can help match that role to a published standard and maintained implementation, map integration points, prepare a reviewable change, test behavior in staging, and document rollback. It does not invent algorithms or confer “full protection.” A KEM is not a signature algorithm, and neither replaces the symmetric cipher that encrypts data. Messaging and PKI changes require protocol and ecosystem-specific review.

Until the scanner's language and configuration coverage is measured, reports must separate confirmed observations, heuristic matches, customer-provided assertions, and unknown coverage. “No matches” is not a clean bill of health. Every recommendation and configuration change needs qualified human review and customer change approval.

## First 30 days

1. Engage a credentialed cryptography/TLS migration specialist as a delivery partner. Agree on review responsibilities, liability, customer data handling, and what claims the team can support.
2. Prepare a two-page scope for the readiness sprint, a sanitized sample report, and a staging-pilot acceptance checklist. Use only fictional sample data in public materials.
3. Build a list of 15–20 payment/API providers and contact the CTO, CISO, platform, or security-architecture owner through verified business channels. Start with a short discovery request, not a claim that a company is vulnerable.
4. Ask for a 20-minute conversation about cryptographic inventory ownership, TLS termination, supported stacks, and their post-quantum planning window. Do not request source code, keys, credentials, or production configuration.
5. Convert only a qualified and approved conversation into a fixed-scope, customer-controlled design-partner engagement. Capture the customer's acceptance criteria and permission before scanning anything.

## First outreach draft

**Subject:** Short PQC readiness discussion for [Company]'s API edge

Hi [Name],

I'm building PQC Workbench to help engineering teams choose and integrate established post-quantum standards for a specific cryptographic use case in their existing stack. The public web planner offers guidance and the local scanner is an early heuristic prototype; neither is a complete inventory or a certification. We are looking for a small number of payment/API infrastructure teams to help shape a customer-controlled readiness sprint around one product and a bounded integration path.

Would you be open to a 20-minute conversation about how your team tracks cryptographic dependencies and selects TLS changes for staging? The first discussion needs no source code, keys, credentials, or production configuration. If there is a fit, we would agree on scope, handling rules, review ownership, and success criteria before any assessment.

Thanks,
[Name / TN-AGE]

Do not send this message until a qualified delivery reviewer is lined up and the sender can explain the scope and limits accurately. Use the recipient's verified business contact route; do not guess addresses or use support inboxes for security sales.

## Qualification questions

- Who owns TLS termination and cryptographic library upgrades for the selected product?
- Which protocol and library versions run at both ends, including proxies and managed services?
- Is there a representative non-production environment with realistic clients and rollback controls?
- What evidence can the customer collect locally, and what sanitized metadata may leave its boundary?
- What must be true for security, architecture, and change-management owners to accept a pilot?
- Who will independently review recommendations and approve configuration changes?

## Stop conditions

Decline or pause work when the customer expects guaranteed detection, a compliance certification, an automatic production migration, or unsupported end-to-end messaging changes; when approved access and data handling are unclear; or when no qualified specialist can review the work. The current product has not passed independent audit, penetration testing, or regulated-production qualification. See [enterprise readiness](enterprise-readiness.md).
