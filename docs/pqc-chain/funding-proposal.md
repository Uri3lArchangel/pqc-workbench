# PQC Chain — funding proposal

**Planning request:** US$600,000 for 12 months. The amount is an early scope estimate, not a priced equity offer or token sale.

## The project

PQC Chain is a planned smart-contract network for dApp developers and early movers. It begins with a transparent EVM-style public chain and a ten-validator developer network, with a planned post-quantum migration path and a later shielded transaction domain.

The project combines familiar Solidity development with work across the full security path: user transaction authorization, validator consensus, authenticated channels, key upgrades, and client verification. It also explores verifiable contract randomness and sustainable full-history delivery. The goal is to make post-quantum migration usable at the application layer while measuring the cost and operating requirements in a real network.

## Why now

Post-quantum cryptography is standardized, but integrating it across a live application stack still requires protocol engineering. EVM account defaults, validator messages, peer channels, bridges, and recovery processes can each leave a classical dependency. Larger signatures and keys affect network cost. Developers need a familiar environment where they can build applications and test these tradeoffs.

## Product and adoption thesis

The first developer release supports transparent transfers and EVM-style contract deployment and execution. Solidity familiarity lowers the cost for teams to experiment. Game and digital-asset developers can also evaluate contract execution and a future verifiable-randomness interface. Infrastructure and payment teams can assess the full-chain migration path.

Adoption can compound through dApp examples, developer grants, returning users, contract calls, and usage-linked infrastructure fees. The planned shielded domain broadens the application set after its privacy and proof system is reviewed. These are testable demand hypotheses; usage, volume, and fee revenue will be measured on devnet rather than forecast as guaranteed outcomes.

## Build sequence

1. **Local testnet:** ten-validator rehearsal, transparent transfers, and contract deployment/execution. Target to begin by mid-January 2027, subject to funding and specialist availability.
2. **Public devnet:** ten independent operators, faucet assets, dApp examples, monitoring, and public benchmark and reliability reports.
3. **Mainnet readiness:** independent cryptography, consensus, and implementation review; economic and legal readiness; operational and incident plans.
4. **Shielded domain:** reviewed commitments, proofs, fee accounting, metadata analysis, and a later PQC-VOID launch.

## Twelve-month outputs

- A version-pinned EVM/BFT implementation baseline and transaction-authorization design.
- A local ten-validator testnet and a public ten-validator devnet.
- PQ signature-path and EVM integration results, including bandwidth, storage, verification, and recovery measurements.
- Smart-contract examples and developer onboarding materials.
- A randomness research prototype plan and partner evaluation for validated entropy sources.
- Independent consensus and cryptography review, a remediation report, and mainnet-readiness criteria.
- Economic evidence for validator operations, archival data retention, and application fee paths.

## Budget estimate

| Workstream | Estimate | Scope |
| --- | ---: | --- |
| Protocol, EVM, and post-quantum engineering | $300,000 | Core engineering, PQ authorization and validator integration, developer experience |
| Independent consensus, cryptography, and security review | $90,000 | Architecture review, adversarial analysis, implementation review, remediation follow-up |
| Entropy and randomness research | $60,000 | Device and lab access, beacon design, partner work, verification prototype |
| Testnet infrastructure and validator operations | $55,000 | Local and public environments, monitoring, operator support, test campaigns |
| Legal, entity, IP, and operating setup | $35,000 | Project structure, IP, privacy and token review, essential administration |
| Delivery contingency and grant administration | $60,000 | Unplanned review or infrastructure costs and reporting |
| **Total** | **$600,000** | **12-month planning estimate** |

The budget will be refined with specialist and infrastructure quotes. Funding can be structured as research grants, technical sponsorship, or milestone-based pre-seed support. The request does not offer a fixed token allocation or guarantee investor returns.

## Current evidence and team needs

Current proof of work is a browser-local cryptographic message demo and the separate open-source PQC Workbench project. There is no implemented blockchain yet. The funding program is intended to move from design and prototype evidence to a measured developer network.

The project is seeking EVM and BFT engineers, post-quantum cryptography reviewers, independent validator operators, an entropy or quantum-randomness lab partner, and early dApp teams.

## Links

- [Investor brief](investor-brief.md)
- [Technical architecture](technical-architecture.md)
- [Ten-validator consensus design](consensus-design.md)
- [Project roadmap](roadmap.md)
- [PQC Workbench demo](https://pqc-workbench.vercel.app/)
- [PQC Workbench source](https://github.com/Uri3lArchangel/pqc-workbench)
