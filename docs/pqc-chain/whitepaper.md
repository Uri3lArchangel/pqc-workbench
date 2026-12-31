# PQC Chain — concept paper

**Version:** 0.2 · **Date:** 2026-12-24 · **Stage:** research and prototype planning

## Abstract

PQC Chain is a proposed smart-contract network with a staged path toward post-quantum security. The first product is a transparent public chain for dApp developers and early movers, followed by a shielded transaction domain. The architecture prioritizes familiar EVM development, a ten-operator BFT testnet, and algorithm agility across user authorization, consensus, peer communication, and upgrades.

The project uses standardized algorithms and maintained implementations rather than inventing cryptographic primitives. Current proof of work includes a browser-local message demo, the separate PQC Workbench project, and a [single-process chain prototype](https://github.com/Uri3lArchangel/pqc-chain) that authorizes a public transfer with ML-DSA-65 and commits deterministic block/state roots. The distributed blockchain begins with the local testnet milestone.

## 1. Motivation

Quantum computing creates a long-term migration risk for widely used public-key cryptography. The challenge is system-wide: transaction authorization, validator votes, client proofs, peer channels, bridges, release systems, and key recovery each need an explicit cryptographic plan. AI can help discover implementation and configuration weaknesses, but it does not by itself defeat correctly implemented cryptography.

PQC Chain aims to make this migration path visible to application developers. Solidity-compatible tooling lowers the initial learning cost, while the protocol plan measures the effect of larger post-quantum keys and signatures on bandwidth, storage, verification, and recovery.

## 2. Product stages

### Local testnet

Run a local chain and a ten-validator rehearsal using test assets. The planned v1 supports transparent transfers and smart-contract deployment and execution. The target is mid-January 2027, subject to funding and specialist availability.

### Public devnet

Open a developer network with ten independently operated validators, faucet assets, contract examples, monitoring, and published performance results. Developers and early movers can test application behavior without mainnet assets or customer data.

### Mainnet

Mainnet follows sustained devnet operation, independent security review, incident and key-management readiness, economic modeling, and legal review. The timing is determined by evidence from those gates.

### Shielded domain

Add a second same-chain transaction domain after its proof, metadata, data-availability, fee, and recovery design has been selected and reviewed. PQC-VOID is the planned separate asset for shielded transaction fees and privacy-domain governance, with a selective later distribution and a proposed one-way route to public PQC.

## 3. Architecture

### EVM application runtime

The current runtime direction is EVM-compatible execution with Solidity tooling. A CometBFT-style BFT engine is the leading consensus baseline to evaluate. A pinned-version compatibility spike will determine whether the stack supports the transaction authorization, validator signatures, client proofs, and randomness path required by the design.

### Ten-validator testnet

The local and public developer networks are planned around ten equal-power, independently operated validators. Under the CometBFT-style baseline, a commit requires seven of ten votes. The network can continue to form quorum with up to three unavailable validators; with four unavailable, finality halts safely. Validator admission, changes, key rotation, partition handling, and recovery are described in the [consensus design](consensus-design.md) and [validator onboarding plan](validator-selection.md).

### Post-quantum cryptography

ML-DSA-65 (NIST FIPS 204) is the leading candidate for transaction and validator signatures. ML-KEM-768 (NIST FIPS 203) is a key-establishment candidate for supported authenticated channels. AES-256-GCM and HKDF-SHA-256 are used in the browser demo. Each algorithm has a specific role; the network must define exact encodings, authentication, nonce rules, key lifecycle, and downgrade behavior.

Standard EVM account authorization commonly uses secp256k1, so a post-quantum validator key does not alone create a post-quantum transaction path. The chain's versioned user-authorization envelope and full key path are part of the funded engineering and review work.

### Cryptographic agility

The proposed PQC Continuity Engine tracks versioned key profiles and coordinates key transitions. A transition binds authorization by the current key with proof of possession of the replacement key, activates at a finalized boundary, and preserves a verifiable history. Validator-key changes must also obey the consensus engine's safety rules. Agility is an operational design goal; each supported algorithm and transition still requires implementation and review.

### Randomness

The planned contract interface exposes deterministic, verifiable randomness to contracts without an application callback. The research design freezes a transaction batch, verifies a common entropy-backed beacon, then executes the EVM. Physical entropy devices and quantum-lab sources may contribute inputs, while protocol verification, anti-withholding behavior, and deterministic replay protect consensus. The beacon is not implemented; the construction and performance will be researched and reviewed before use.

### Data and execution efficiency

The design targets bounded execution and state growth, compact canonical transaction encoding, incremental commitments, verified snapshots for validator catch-up, and full-history Data Availability Layer (DAL) nodes. Up to 50 funded full-history slots are proposed for retention coverage, with usage-based retrieval payments. Data Channel Layer (DCL) relays or caches remain an optional upgrade if measured delivery tests show a clear benefit.

### Shielded transactions

The planned shielded domain uses commitments, nullifiers, proofs, and encrypted payload references. The proof system, circuit, hash parameters, and availability design remain to be selected. The goal is to protect specified transaction details while documenting metadata that remains observable. The design will use reviewed components and publish its privacy assumptions.

## 4. Token and service model

PQC is proposed for public-chain fees, validator security, and chain-wide governance. The provisional planning scenario uses a one-billion maximum supply with allocations to validator security, ecosystem development, community distribution, treasury, creator, future contributors, and full-history archive retention. The planning percentages and vesting schedule are in [tokenomics](tokenomics-draft.md) and are not issued terms.

PQC-VOID is proposed for shielded-domain fees and privacy-specific governance after that domain is available. The intended direction is a selective later distribution and one-way exit to PQC; its accounting and rate require a reviewed specification.

Separate fee paths are planned for contract computation, persistent state growth, archive bytes, historical retrieval, and future verified DCL delivery. These paths connect usage to the resources applications consume. Demand depends on useful applications and service reliability; no transaction volume or token return is guaranteed.

## 5. Funding and evidence

The working funding proposal is US$600,000 for a 12-month program covering protocol and EVM engineering, independent review, randomness research, validator infrastructure, and legal and operational setup. The funding goal is to deliver a local testnet, public ten-validator devnet, reproducible performance and recovery evidence, and a mainnet-readiness recommendation.

Potential application use includes games, digital assets, payment experiments, and infrastructure services that need smart-contract execution, planned post-quantum migration, verifiable randomness, or shielded transactions. Developer activity, repeat usage, reliability, and measured fees are the evidence required to validate demand.

## 6. Cryptographic roles

| Role | Candidate | Status |
| --- | --- | --- |
| Key establishment | ML-KEM-768, NIST FIPS 203 | Standardized algorithm; deployment protocol and authentication remain to be integrated. |
| Digital signatures | ML-DSA-65, NIST FIPS 204 | Standardized algorithm; user and validator paths require chain integration and performance testing. |
| Symmetric encryption | AES-256-GCM | Used in the local demo; production nonce and key lifecycle rules require protocol specification. |
| Key derivation | HKDF-SHA-256, RFC 5869 | Used in the local demo with context separation. |
| State hashing and private proofs | To be selected | Requires chain-specific and quantum-aware review. |

## 7. Research and release gates

The funded engineering plan will pin the stack versions, define transaction formats, prove deterministic state transitions, test ten-validator failure cases, measure PQ signature costs, and review randomness and shielded proofs. A public mainnet decision follows sustained devnet evidence, independent audits, closed critical findings, operational runbooks, and legal and economic review.

## References

- [NIST FIPS 203 — ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204 — ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [NIST FIPS 205 — SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- [NIST Post-Quantum Cryptography project](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography)
- [RFC 5869 — HKDF](https://www.rfc-editor.org/rfc/rfc5869)
- [NIST SP 800-38D — GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
