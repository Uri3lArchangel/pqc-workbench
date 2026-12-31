# PQC Chain technical architecture

**Status:** design baseline for a public-access ten-validator developer testnet. Planned v1 supports test-asset transfers and smart-contract deployment and execution for dApp developers and early movers. Stack and protocol versions are subject to the compatibility and review gates below.

## System map

Clients and wallets use proposed ML-DSA transaction signatures and TLS 1.3 with supported PQ or hybrid key establishment. A peer network connects validators. BFT consensus commits public state or future commitment roots. A future private-proof verifier may share the state machine. PQ validator and light-client signatures are mandatory gates.

The separate [local chain prototype](https://github.com/Uri3lArchangel/pqc-chain) now models a single-process public transfer ledger with ML-DSA-65 authorization, deterministic block/state commitments, and replay verification. It does not model consensus, EVM execution, validators, networking, or private proofs. The browser-local message envelope remains a separate demo; it does not connect to the chain prototype.

The proposed PQC Continuity Engine is a separate key lifecycle control plane for account and service signing: inventory and readiness planning, versioned public-key profiles, two-key-authorized transitions, finalized activation, and historical receipts. See [continuity-engine.md](./continuity-engine.md). It is not implemented. Validator key migration remains a BFT-specific design gate. Crypto agility is a design goal, not a guarantee that the system will be foolproof or immune to future cryptanalysis.

## Algorithm roles

| Component | Candidate | Boundary |
| --- | --- | --- |
| KEM | ML-KEM-768 (FIPS 203) | Establishes a shared secret; does not authenticate the peer. |
| Signature | ML-DSA-65 (FIPS 204) | Signs transactions or protocol messages after identity and encoding rules are defined. |
| AEAD | AES-256-GCM | Encrypts payloads; use unique nonces and authenticated associated data. |
| KDF | HKDF-SHA-256 (RFC 5869) | Derives keys with domain-separated context. Specify exact inputs in a protocol. |
| Channel | TLS 1.3 with supported PQ/hybrid group | Use library-supported modes; do not implement a custom KEM combiner. |
| State commitments / ZK | Undecided | Requires post-quantum soundness analysis. A STARK-style design is only a candidate. |

## Demo envelope

The prototype uses @noble/post-quantum 0.8.1 for ML-KEM-768 and ML-DSA-65. Web Crypto provides HKDF and AES-GCM. The envelope contains a fixed protocol domain and suite, recipient fingerprint, KEM ciphertext, HKDF salt and nonce, authenticated ciphertext, and ML-DSA signature over canonical public fields.

The AES-GCM associated data includes domain, version, suite, and recipient identifier. The signature binds that header plus KEM ciphertext, salt, nonce, and encrypted message. The UI verifies the signature before decapsulation and decryption. Keys exist only in tab memory; reset clears byte arrays on a best-effort basis. JavaScript garbage collection does not guarantee secret erasure.

This is a learning demonstrator. The JavaScript integration is not FIPS 140 validated, has not been independently audited as a whole, and does not authenticate real-world identities. Do not handle confidential or production data.

## Consensus and validator design

The leading implementation candidates are documented in the [chain technology direction](https://github.com/Uri3lArchangel/pqc-chain/blob/main/docs/tech-stack.md): Go for the protocol, CometBFT-style BFT, and an EVM application. The local prototype is dependency-free and does not include those frameworks. The planned first validator set has ten equal-power operators: seven votes commit a block, three unavailable operators can leave quorum, and four unavailable operators stop finality. Before adoption, account for validator vote and proposal signatures; enrollment, rotation, recovery, and slashing evidence; light-client and finality proofs; bridge, oracle, admin, and upgrade keys; peer authentication and client APIs; transaction encoding and replay protection; and adversarial load, bandwidth, block size, finality, and recovery.

ML-DSA signature size and lack of assumed standardized aggregation make consensus benchmarking a first-class task. Preserve the selected BFT protocol's safety and liveness arguments after signature changes. A security-critical classical fallback blocks a post-quantum integrity claim.

## Native transaction protocol proposal

The provisional EVM-compatible runtime is only the contract execution choice. The chain still needs its own versioned transaction envelope because ordinary ecosystem defaults do not provide the proposed PQ account authorization. That envelope should bind chain ID, protocol domain/version, key algorithm and generation, nonce, fee payer, operation list, and expiry. It should support bounded session authorization and a separately signed fee sponsor without requiring an external bundler for the basic path.

PQC signature size is a protocol and transport constraint, not just a wallet detail. Solana's current docs describe a 64-byte Ed25519 signature and 4,096-byte v1 transaction maximum; the candidate ML-DSA-65 signature alone is 3,309 bytes. The chain must set its wire limit, fees, verification budget, and multi-signer behavior using the selected PQ profile and actual contract calls. No aggregation or compression benefit is assumed.

For execution, include deterministic gas, signature-verification, payload, call-depth, and state-growth limits. Keep transaction-wide call atomicity explicit. Optional declared read/write sets may later help schedule independent calls in parallel, but the runtime must validate every access and preserve a deterministic fallback. Do not rework EVM semantics around parallelism before the target workload is benchmarked.

EVM compatibility also means inheriting its contract-call behavior; no VM choice makes arbitrary contracts safe. Reentrancy and upgrade mistakes need secure starter contracts, static analysis, fuzzing, and explicit upgrade patterns. Any chain-wide change to EVM call semantics would require a separately specified incompatible VM profile.

The design goal is a Solidity-synchronous `PQCRandom.random(domain)` call, backed by entropy contributors and no application-level fulfillment callback. The proposed protocol order is freeze batch → generate/verify beacon → execute EVM → finalize state. That moves the extra waiting into consensus before contract execution. Local key-generation entropy remains separate. The construction and performance are part of the randomness research workstream. See [randomness and entropy design](./randomness-design.md).

See [native runtime gap design](./runtime-gaps.md) for the EVM/SVM comparison and proposed v1 priorities.

## Performance and storage gate

FIPS 204 signature sizes range from 2,420 B (ML-DSA-44) to 4,627 B (ML-DSA-87); the parameter-set table and formula-backed estimates are in [performance-and-storage.md](./performance-and-storage.md). Use key-version references rather than repeating public keys in each transaction, keep a single canonical transaction/signature body, and make secondary indexes reference it. These choices can reduce duplication, but they do not eliminate the signature bytes.

Benchmark bounded parallel signature verification, invalid-signature load, peer bandwidth, consensus votes, block execution, database writes, snapshots, and recovery on the target validator stack. Keep live state and archival retention policies explicit. No chain performance or storage claim is valid until reproducible multi-validator trials compare the same workload and hardware against named baselines.

### Planned optimization areas

The design will address all five areas below. These are requirements to investigate and benchmark; they do not yet select an implementation or establish a performance claim.

1. **Pruned validators and verified snapshots.** Validators should retain the current state and required recent data, while full-history DAL/archive nodes retain the ledger. New validators should be able to catch up from a verified checkpoint and snapshot.
2. **Bounded deterministic work and state growth.** Blocks, contract execution, proof verification, and storage growth need protocol-defined limits and costs. A storage limit must reject state growth clearly without silently deleting existing state.
3. **Compact canonical data and incremental commitments.** Encode transactions once, avoid duplicated public keys and indexes, and update authenticated state commitments incrementally. Compression must not alter canonical consensus bytes.
4. **Full-history archives with availability checks.** Archive nodes preserve and serve the complete historical ledger. Integrity commitments do not prove continued storage, so the design needs explicit availability and repair mechanisms.
5. **Measured compression and parallelism.** Benchmark at-rest and network compression, independent signature/proof verification, and safe transaction batching. No signature aggregation or compression savings should be assumed without a selected construction and measured evidence.

Throughput is only one outcome. Benchmarks must also report finality latency, transaction/proof bytes, validator CPU/RAM/bandwidth, active-state growth, archive growth, and catch-up time for a clearly specified workload and hardware profile.

See [performance target research](./performance-targets-research.md) for comparison data and a provisional benchmark target proposal. Those numbers are not capabilities or public claims until the implementation meets them in repeatable multi-validator tests.

## Private-lane gate

Candidate flow: construct a private state transition, prove it under a reviewed transparent proof system, submit a commitment and nullifier with an encrypted payload reference, and verify the proof before updating the shared commitment root. The exact circuit, proof library, hash, data availability, and client key scheme are not selected. “Shielded pool” is suitable terminology if the implementation uses a shared note/commitment set and nullifier state; until that state model is selected, use “proposed shielded domain.”

Review assumptions and quantum query bounds; hash and field parameters; setup and verifier-key lifecycle; circuit correctness; prover and verifier costs; denial-of-service limits; relayer, timing, amount, and network leakage; and selective disclosure without a universal secret administrator bypass.

Pairing-based proof systems are not a default for a post-quantum claim. STARK-style systems are not automatically quantum-secure; exact primitives and parameters need specialist review.

## Operations

Keep user and validator secrets out of browser demos, telemetry, logs, and public repositories. Production integrations must use customer-approved key custody, access control, rotation, recovery, hardware support, and change management. Define algorithm agility before protocol formats become immutable. Use reproducible builds, pinned dependencies, SBOMs, signed releases, independent review, fuzzing, interoperability suites, and a disclosure process. A standards label does not imply FIPS validation for the implementation.

## Open decisions

Which BFT protocol supports PQ validator signatures with defensible safety and acceptable bandwidth? How will validator recovery work without classical fallback trust? Which proof family and hash meet a stated quantum target? Which data-availability model supports private payload recovery? How should fees, relayers, policy proofs, and selective disclosure work? Which jurisdiction and operator model should be evaluated before token or mainnet plans?
