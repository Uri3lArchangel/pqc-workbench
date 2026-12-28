# PQC Chain — draft research whitepaper

**Version:** 0.1 · **Date:** 2026-12-28 · **Status:** concept and browser demo; not a launched chain or investment offer.

## Abstract

PQC Chain is a research proposal for a settlement network designed to migrate cryptographic integrity and authenticated communication to standardized post-quantum algorithms. It separates a transparent public lane from a future privacy lane that would publish commitments and proofs while keeping private payloads off-chain. It does not claim a novel cipher or zero-knowledge construction.

The current proof of work is a browser-local message demo: ML-KEM-768 establishes a shared secret, HKDF-SHA-256 derives an AES-256-GCM key, and ML-DSA-65 signs the resulting envelope. It is not a chain, production service, certification, or evidence that proposed consensus or privacy works.

## 1. The problem

Quantum migration is an end-to-end systems problem. A chain can use a post-quantum transaction signature and still rely on classical validator signatures, peer channels, bridges, light-client proofs, update systems, or administrator keys. Public ledger data stays public even when peer traffic is encrypted. Privacy needs a separate data model and proof system; a key exchange does not hide an on-chain transaction.

The project asks whether a network can make these boundaries explicit: which data is public, which role each algorithm serves, where compatibility is measured, and what evidence is required before a security claim is made.

## 2. Design principles

1. Use NIST-standardized algorithms for their defined roles: ML-KEM for key establishment and ML-DSA for signatures.
2. Use maintained libraries and protocol standards; do not create a proprietary primitive.
3. Keep public settlement inspectable and make any private path opt-in, separately reviewed, and explicit about metadata leakage.
4. Treat consensus, bridges, clients, and upgrades as part of the quantum-security boundary.
5. Gate token issuance and mainnet claims on working software, independent review, legal advice, and public risk disclosure.

## 3. Proposed system

### Public lane

The public lane would support transparent transfers and application events. Transaction signatures are proposed to use ML-DSA-65 (FIPS 204), subject to benchmarking, wallet support, and reviewed transaction encoding. Public data is not confidential.

The validator consensus protocol is not selected. The network must not inherit Ed25519 validator or light-client signatures and then call itself post-quantum. ML-DSA signatures are much larger than common classical signatures, and standardized threshold or aggregate ML-DSA signatures are not assumed. Consensus throughput, block size, bandwidth, denial-of-service limits, and Byzantine safety need measured prototypes.

### Authenticated peer communication

Peer and client channels should use TLS 1.3 from maintained implementations. Where the chosen library and both endpoints support a published PQ hybrid key-establishment group, evaluate that group in the actual deployment. Do not create a custom combiner. A pure ML-KEM path is appropriate only when the full protocol and implementation support it.

A KEM establishes a shared secret. It does not authenticate the sender and does not encrypt arbitrary data directly. Authentication, KDF context, AEAD, nonce handling, downgrade behavior, and key lifecycle must be part of the selected protocol.

### Key continuity engine

The proposed PQC Continuity Engine coordinates versioned account and service keys across a planned algorithm transition. It stages a replacement key, binds current-key authorization and new-key possession to a domain-separated transition, schedules activation at a finalized boundary, and retains a receipt linking the old and new generations. After cutover, a retired key cannot sign new actions; old records remain verifiable under the policy active at signing time. Normal transactions use one active key, so the two-key authorization is limited to the rotation event.

This is a design proposal, not implemented code. Validator key rotation is gated on the selected BFT protocol and its safety/liveness review. The engine uses maintained implementations and standards; it is not a custom signature scheme or a guarantee of zero downtime. See [PQC Continuity Engine](./continuity-engine.md) for proposed states, security invariants, failure boundaries, and release gates.

### Private-lane candidate

A future private lane could commit to balances or state updates and publish nullifiers plus zero-knowledge proofs. Private payloads would be encrypted for authorized parties and carried off-chain or through an explicitly designed data-availability layer. The chain would verify a proof and update a commitment root.

A transparent STARK-style system is a research candidate because pairing-based proof systems rely on discrete-log assumptions that do not meet this project's post-quantum goal. This does not establish that a selected STARK is secure against quantum attackers. Proof soundness, field and hash choices, quantum margins, circuit correctness, prover and verifier costs, setup assumptions, and denial-of-service resistance require review before selection. Do not invent a replacement anonymity primitive.

Confidentiality is bounded. Amount, timing, transaction size, network origin, relayer behavior, and repeated interactions can reveal patterns. Investigate batching, fees, traffic shaping, selective disclosure, and abuse controls without claiming perfect anonymity or adding a hidden administrator backdoor.

## 4. Cryptographic roles

| Role | Candidate | Status |
| --- | --- | --- |
| KEM | ML-KEM-768, NIST FIPS 203 | Standardized algorithm; implementation and protocol selection remain deployment-specific. |
| Signature | ML-DSA-65, NIST FIPS 204 | Standardized algorithm; wallet, validator, and consensus integration is unbuilt. |
| Symmetric AEAD | AES-256-GCM | Established AEAD; unique nonces and correct key derivation remain mandatory. |
| Key derivation | HKDF-SHA-256, RFC 5869 | Used in the local demo with domain-separated context; production needs a reviewed construction. |
| State hashing and private proofs | Not selected | Requires quantum-aware analysis and independent review. |

NIST standards specify algorithms; they do not certify the browser package, chain, hardware module, or deployment described here.

## 5. Token and governance

PQC and PQC-void are working labels only. No ticker is reserved, and no supply, allocation, price, TGE, sale, or return promise exists. The recommendation is to launch no token while the chain is only a proposal.

If a network later needs an economic asset, evaluate one native asset for fees and validator security. A second governance asset creates additional capture, liquidity, compliance, and incentive complexity without providing privacy by itself. Research fee relayers or privacy-preserving fee flows before considering another utility asset.

## 6. Business model and funding

The near-term work is research and engineering, not a token sale. Potential non-token revenue includes paid PQC migration reviews, scoped staging pilots, protocol integration support, and later operator or developer tooling. None has been validated as revenue.

The first funding milestone should pay for a protocol specification, independent cryptographic and consensus architecture review, a small public testnet prototype, and reproducible benchmark/security tests. Exact budget and round terms remain uncommitted until specialist scope and costs are verified. Grants and research partners are a better first route than selling an unbuilt token.

## 7. Principal risks

Large signatures may make validator messages expensive. Consensus safety may fail if signature replacement changes protocol assumptions. The JavaScript demo is not the intended validator deployment provider. Quantum-safe zero knowledge is a research challenge. Private metadata can deanonymize users. Privacy can conflict with institutional audit needs. Dual-token governance can fragment incentives. A novel L1 has adoption, validator concentration, bridge, and ecosystem risks independent of cryptography.

## References

- [NIST FIPS 203 — ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204 — ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [NIST FIPS 205 — SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- [NIST Post-Quantum Cryptography project](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography)
- [RFC 5869 — HKDF](https://www.rfc-editor.org/rfc/rfc5869)
- [NIST SP 800-38D — GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
- [Noble post-quantum JavaScript library](https://github.com/paulmillr/noble-post-quantum)
