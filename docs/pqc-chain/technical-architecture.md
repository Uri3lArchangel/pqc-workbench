# PQC Chain technical architecture

**Status:** research proposal. No chain or consensus implementation exists. This records design gates, not a production specification.

## System map

Clients and wallets use proposed ML-DSA transaction signatures and TLS 1.3 with supported PQ or hybrid key establishment. A peer network connects validators. BFT consensus commits public state or future commitment roots. A future private-proof verifier may share the state machine. PQ validator and light-client signatures are mandatory gates.

The current demo covers only a local message envelope. It does not model consensus, transaction execution, validators, networking, or private proofs.

The proposed PQC Continuity Engine is a separate key lifecycle control plane for account and service signing: inventory and readiness planning, versioned public-key profiles, two-key-authorized transitions, finalized activation, and historical receipts. See [continuity-engine.md](./continuity-engine.md). It is not implemented. Validator key migration remains a BFT-specific design gate.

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

## Consensus gate

No consensus engine is selected. Before calling a future chain post-quantum, account for validator vote and proposal signatures; enrollment, rotation, recovery, and slashing evidence; light-client and finality proofs; bridge, oracle, sequencer, admin, and upgrade keys; peer authentication and client APIs; transaction encoding and replay protection; and adversarial load, bandwidth, block size, finality, and recovery.

ML-DSA signature size and lack of assumed standardized aggregation make consensus benchmarking a first-class task. Preserve the selected BFT protocol's safety and liveness arguments after signature changes. A security-critical classical fallback blocks a post-quantum integrity claim.

## Performance and storage gate

FIPS 204 signature sizes range from 2,420 B (ML-DSA-44) to 4,627 B (ML-DSA-87); the parameter-set table and formula-backed estimates are in [performance-and-storage.md](./performance-and-storage.md). Use key-version references rather than repeating public keys in each transaction, keep a single canonical transaction/signature body, and make secondary indexes reference it. These choices can reduce duplication, but they do not eliminate the signature bytes.

Benchmark bounded parallel signature verification, invalid-signature load, peer bandwidth, consensus votes, block execution, database writes, snapshots, and recovery on the target validator stack. Keep live state and archival retention policies explicit. No chain performance or storage claim is valid until reproducible multi-validator trials compare the same workload and hardware against named baselines.

## Private-lane gate

Candidate flow: construct a private state transition, prove it under a reviewed transparent proof system, submit a commitment and nullifier with an encrypted payload reference, and verify the proof before updating the shared commitment root. The exact circuit, proof library, hash, data availability, and client key scheme are not selected.

Review assumptions and quantum query bounds; hash and field parameters; setup and verifier-key lifecycle; circuit correctness; prover and verifier costs; denial-of-service limits; relayer, timing, amount, and network leakage; and selective disclosure without a universal secret administrator bypass.

Pairing-based proof systems are not a default for a post-quantum claim. STARK-style systems are not automatically quantum-secure; exact primitives and parameters need specialist review.

## Operations

Keep user and validator secrets out of browser demos, telemetry, logs, and public repositories. Production integrations must use customer-approved key custody, access control, rotation, recovery, hardware support, and change management. Define algorithm agility before protocol formats become immutable. Use reproducible builds, pinned dependencies, SBOMs, signed releases, independent review, fuzzing, interoperability suites, and a disclosure process. A standards label does not imply FIPS validation for the implementation.

## Open decisions

Which BFT protocol supports PQ validator signatures with defensible safety and acceptable bandwidth? How will validator recovery work without classical fallback trust? Which proof family and hash meet a stated quantum target? Which data-availability model supports private payload recovery? How should fees, relayers, policy proofs, and selective disclosure work? Which jurisdiction and operator model should be evaluated before token or mainnet plans?
