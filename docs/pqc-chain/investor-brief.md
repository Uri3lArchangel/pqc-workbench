# PQC Chain investor brief

**Working title:** PQC Chain · **Stage:** research proposal with a browser-local cryptographic demo.

## The idea

Explore a settlement network whose security model explicitly covers post-quantum transaction signatures, validator consensus, peer communication, light clients, and upgrades. A transparent public lane is the proposed starting point. A private lane using commitments and zero-knowledge proofs is a later research track, not a working feature. The proposed PQC Continuity Engine would stage account/service key changes, tie activation to finality, reject downgrade after cutover, and preserve a verifiable key lineage.

A chain is not post-quantum because one algorithm name appears in a whitepaper. The whole chain of trust has to be inventoried, implemented, measured, and reviewed.

## What exists now

- Browser-local demo using ML-KEM-768, HKDF-SHA-256, AES-256-GCM, and ML-DSA-65.
- PQC Workbench, a separate open-source project for use-case planning and heuristic crypto inventory.
- Draft whitepaper, architecture, token-design recommendation, initial threat model, and a written QCE design proposal.
- QCE is a product and protocol hypothesis. There is no implemented key-transition engine or chain migration path.

## What does not exist

No blockchain, consensus implementation, validator testnet, privacy lane, user base, customer, chain revenue, token, grant award, production certification, or independent security audit is claimed.

## Why it may matter

Banks, payment platforms, wallets, and infrastructure operators need migration plans for algorithms, protocols, keys, and long-lived data. A future chain may be a useful research testbed for PQ transaction integrity and private settlement, but demand and feasibility are unproven. Existing projects already claim quantum-resistant chain features; this project will not claim to be first. Its differentiation hypothesis is measurable end-to-end coverage and a carefully gated public/private design.

## Funding direction

The first step is a non-dilutive research grant or carefully scoped technical pre-seed to fund independent cryptography and consensus architecture review, a protocol specification, benchmark harness, and small public devnet prototype. The continuity-engine design is an additional hypothesis to validate with wallet, custody, and payment operators. Exact budget and round terms are not set until specialist scope and costs are verified. There is no token sale or promise of returns.

Potential near-term revenue is separate from token economics: paid PQC migration reviews and staging pilots through Workbench may support the founder while chain research proceeds. No customer revenue is claimed.

## Founder and evidence

Babatunde Omole-Ohonsi is building PQC Workbench as a practical migration-planning project. Its demo and repository are evidence of current work, not a claim of bank deployments or cryptographic certification.

- Workbench demo: https://pqc-workbench.vercel.app/
- Workbench source: https://github.com/Uri3lArchangel/pqc-workbench
- [Proposed PQC Continuity Engine](continuity-engine.md)
- Draft protocol docs: docs/pqc-chain/

## Open risks and conversation sought

Consensus integration with large PQ signatures; validator and light-client migration; quantum security of any proof system; metadata leakage; key custody; future token legal treatment; and competition from existing projects are open risks. We seek protocol reviewers, research-grant partners, and design partners willing to critique the threat model and test a non-production devnet if one is built. No token allocation or validator slot is being sold.
