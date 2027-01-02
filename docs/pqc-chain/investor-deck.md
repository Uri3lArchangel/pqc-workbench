# PQC Chain — investor deck narrative

**Research stage · Proposed 12-month funding target: US$600,000 · Local testnet hardening target: mid-January 2027, funding-dependent**

## 1 — A chain designed to measure post-quantum migration

PQC Chain is a proposed smart-contract network for developers who need a credible way to evaluate post-quantum cryptography across transaction authorization, validators, client proofs, and protocol upgrades. The goal is standards-based migration engineering, not a claim that quantum attacks are imminent or that any network can be made “foolproof.”

## 2 — The technical problem is larger than swapping a signature

Post-quantum signatures are larger and affect bandwidth, verification, storage, wallets, validators, light clients, and upgrade procedures. Existing cryptographic components must be integrated and measured as a system. PQC Chain’s hypothesis is that an upgradeable protocol with explicit cryptographic version boundaries can make those transitions easier to review and operate.

## 3 — What runs today

The Go repository implements ML-DSA-65-authorized public transfers, deterministic block and state commitments, V2 account inclusion/non-inclusion proofs, and durable binary block records. A fresh CometBFT v0.40.1 localhost run used ten validators and twenty processes on one host. It passed a transfer, a supervised validator/app restart, catch-up, and replay verification of all ten stores. The project has no EVM execution, public network, customer, revenue, or independent security audit.

- Source: https://github.com/Uri3lArchangel/pqc-chain
- Recorded run: https://github.com/Uri3lArchangel/pqc-chain/blob/main/docs/results/first-localnet-transfer.md

## 4 — Product path and adoption hypothesis

The planned v1 is a public developer testnet: transparent asset transfers first, then Solidity-compatible contracts if the EVM integration supports the required post-quantum account authorization safely. Games, digital assets, and payment experiments are candidate use cases, not validated demand. A later shielded domain and PQC-VOID asset depend on separate privacy, proof, metadata, and recovery reviews. Public devnet measurements will test developer activation, returning users, deployed contracts, transaction mix, and real service demand.

## 5 — Ten validators: first local evidence, distributed operations still ahead

The local CometBFT configuration uses ten equal-power validators and an expected seven-vote commit threshold. Four unavailable validators stop finality in this configuration. The current result is a one-host integration rehearsal, not independent operator diversity or geographic resilience. Next work includes adversarial failure testing, independent review, multi-machine deployment, and a documented admission and key-rotation process.

## 6 — Upgradeability needs a safety process

The design intends versioned cryptographic interfaces so future algorithm transitions can be proposed and reviewed. Cryptographic agility is not yet implemented across all chain components. The project must define compatibility, downgrade prevention, governance thresholds, staged activation, recovery, and emergency procedures before claiming chain-wide agility.

## 7 — Native randomness is a funded research track

The proposal studies a common verifiable randomness service for contracts, including entropy sourcing, withholding resistance, fairness, latency, and operational cost. Physical entropy devices or lab sources are possible research inputs, not a current network feature. The initial funded work should produce a threat model, protocol options, and measured prototype before selecting a production design.

## 8 — Token and privacy plans remain provisional

PQC is proposed for public fees, validator security, and shared governance. A draft one-billion maximum supply allocates 25% to validator/security, 20% ecosystem grants, 15% community, 15% treasury/operations, 10% creator, 5% future contributors, and 10% full-history archive reserve. These are planning inputs; no token is issued and no investment return is offered. PQC-VOID is a later proposal for shielded fees and privacy-domain governance, not a current asset or feature.

## 9 — US$600,000 funds a 12-month build and review program

| Use of funds | Target |
| --- | ---: |
| Protocol, EVM, and post-quantum engineering | $300,000 |
| Independent consensus, cryptography, and security review | $90,000 |
| Entropy/randomness prototype and lab or QRNG access | $60,000 |
| Local testnet, public devnet infrastructure, and validator operations | $55,000 |
| Legal, entity, IP, and operating setup | $35,000 |
| Delivery contingency and grant administration | $60,000 |
| **Total** | **$600,000** |

This is a planning estimate, not a vendor quote or priced investment offer. Funded milestones would include a reviewable protocol specification, reproducible benchmarks, multi-machine devnet readiness, independent reviews, and a randomness research report. A mainnet launch is not promised in this period.

## 10 — Why now, and what still needs proof

NIST has published post-quantum standards, giving developers stable primitives to evaluate, while integration choices and migration procedures still need practical evidence. The main risks are unvalidated customer demand, signature and storage overhead, EVM account compatibility, consensus and key lifecycle safety, and the complexity of any shielded domain. The immediate ask is funding and access to independent cryptography, consensus, EVM, and security specialists who can test the design and help build a non-production developer network.

## Founder and adjacent work

Babatunde Omole-Ohonsi is the solo founder leading PQC Chain. PQC Workbench is a separate project with an open-source repository and browser-local cryptographic demo; it is adjacent evidence of engineering work, not a chain component.

- Workbench demo: https://pqc-workbench.vercel.app/
- Workbench source: https://github.com/Uri3lArchangel/pqc-workbench
