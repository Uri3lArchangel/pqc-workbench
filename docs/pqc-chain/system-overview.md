# PQC Chain system overview

**Status:** planning baseline. Current evidence includes a browser-local cryptography demo and the chain architecture documents. The planned v1 is a public-access ten-validator testnet for dApp developers and early movers, with test-asset transfers and smart-contract deployment/execution.

## Short answer on elliptic curves

The intended signature candidates are ML-DSA-65 for validator consensus and a post-quantum account-authorization path. However, the EVM's standard externally owned accounts use secp256k1 signatures by default; choosing an EVM runtime does not remove that elliptic-curve dependency. Account abstraction or a versioned chain transaction-authentication path needs separate design and review. Current Cosmos documentation describes ML-DSA-65 validator-key support, but that still needs a pinned-version integration spike, and existing light clients/IBC paths may not verify it. ML-KEM-768 is a candidate for establishing shared secrets in supported peer or client-channel protocols. None of these mechanisms is implemented in this proposed chain.

That is a different cryptographic family from Bitcoin's ECDSA and Schnorr signatures over the secp256k1 elliptic curve. A sufficiently capable, fault-tolerant quantum computer running Shor's algorithm could solve the discrete-log problem behind those elliptic-curve systems. X25519, commonly used for classical key exchange, is also not post-quantum by itself. The project's proposed lattice algorithms are designed to resist known classical and quantum attacks, but no algorithm should be described as unbreakable or “quantum-proof.”

There is one conditional exception: a maintained TLS implementation might offer a **hybrid** key-establishment group combining ML-KEM with a classical component such as X25519. That would be a channel migration option, not the chain's transaction-signature scheme. The exact group and provider are not selected. If a classical component is included, the protocol's security argument and downgrade behavior must be reviewed; X25519 alone does not satisfy a post-quantum key-establishment claim.

## What exists today

| Area | Present evidence | What that evidence does not establish |
| --- | --- | --- |
| Chain proposal | Public research page, draft whitepaper, architecture, threat, roadmap, token, performance, investor, and continuity-engine documents | A running chain, selected consensus, testnet, production security, or market validation |
| Local message demo | Browser code uses ML-KEM-768, HKDF-SHA-256, AES-256-GCM, and ML-DSA-65 to seal, sign, verify, and open a short message in one tab | Network transport, real identities, wallets, validator behavior, consensus, production key custody, FIPS 140 validation, or an independent audit |
| Capacity estimator | Formula-based estimates from the fixed FIPS 204 ML-DSA public-key and signature sizes | Transactions per second, end-to-end latency, actual database growth, validator fan-out, or proof that the chain is faster than another chain |
| PQC Workbench | Separate migration-planning UI and early heuristic scanner | Proof that PQC Chain's protocol or security design works |

Relevant implementation files are [chainCrypto.js](../../src/chainCrypto.js), [chainSizing.js](../../src/chainSizing.js), and [PqcChainPage.jsx](../../src/PqcChainPage.jsx). The chain design remains in proposal documents; see [technical architecture](technical-architecture.md), [draft whitepaper](whitepaper.md), [roadmap](roadmap.md), and [threat model](threat-model.md).

## Proposed cryptographic roles

| Job | Current candidate | How it fits | Status |
| --- | --- | --- | --- |
| Account and service signatures | ML-DSA-65, NIST FIPS 204, category 3 | Authorizes transactions and service actions under a registered key version | Candidate only; no chain transaction-signing path exists |
| Validator proposals, votes, and finality evidence | Post-quantum signatures, likely an ML-DSA parameter set after review | Protects agreement on blocks, validator changes, and finality proofs | CometBFT-style BFT is the ten-validator baseline; the exact released stack and signature integration are the next engineering gates |
| Peer/client channel key establishment | ML-KEM-768, NIST FIPS 203, in a supported TLS 1.3 PQ or hybrid mode | Establishes shared channel secrets; symmetric encryption then protects records | Exact TLS group, provider, and hybrid composition are not selected |
| Channel and demo payload encryption | AES-256-GCM | Authenticated symmetric encryption after key establishment | Used in the local demo; production protocol details remain to be specified |
| Key derivation | HKDF-SHA-256, RFC 5869 | Derives context-specific keys from a shared secret | Used in the demo; production context and transcript binding need protocol review |
| Account/service migration control | Proposed PQC Continuity Engine (QCE) | Coordinates readiness, signed key transitions, finalized activation, and an audit receipt | Design only; no QCE implementation exists |
| State hashing and private proofs | Undecided; transparent STARK-style systems are a research candidate | Could support a future private lane using commitments, nullifiers, and proofs | Not selected or implemented; quantum security is not automatic |

NIST security categories are comparative classifications, not exact post-quantum bit counts. ML-DSA-65 is category 3. Its signature is 3,309 bytes and its public key is 1,952 bytes. ML-KEM establishes a shared secret; it does not authenticate a peer and does not directly encrypt arbitrary application data.

## V1 VM recommendation: EVM-compatible execution

The working recommendation is an EVM-compatible runtime for the v1 dApp testnet because the stated developer target is Solidity-like smart contracts. The EVM gives a defined, deterministic execution environment and familiar gas-metered contract tooling ([Ethereum EVM documentation](https://ethereum.org/developers/docs/evm/)).

This is not automatically full Ethereum compatibility. The chain must select a concrete runtime/version, JSON-RPC surface, transaction envelope, gas schedule, precompiles, and contract compatibility tests. PQ transaction authentication belongs in the chain's account/transaction-validation layer; it does not come from choosing an EVM. Existing contracts that assume ECDSA recovery through `ecrecover` need an explicit compatibility decision because Ethereum specifies that operation around ECDSA recovery ([Ethereum Yellow Paper](https://ethereum.org/content/developers/tutorials/yellow-paper-evm/yellow-paper-berlin.pdf)).

SVM is the alternative if the project prioritizes Rust/Anchor developers and a runtime that schedules transactions using declared account read/write sets. That model can run non-conflicting state accesses in parallel, while requiring programs to pass their state accounts up front ([Solana instruction account metadata](https://solana.com/developers/docs/core/instructions/instruction-structure)). It changes the contract and state model, so it is a larger departure from the requested Solidity-like path. Parallel scheduling does not guarantee high end-to-end TPS; consensus, PQ signatures, storage, and workload conflicts still need measurement.

The choice of VM does not settle several recurring protocol-level pain points. The proposal is to handle PQ-capable transaction authorization, fee sponsorship, bounded session permissions, atomic multi-call transactions, deterministic resource/storage limits, and staged cryptographic upgrades in the chain's transaction and governance protocols. EVM account abstraction is often supplied through a separate UserOperation/bundler path, while Solana includes a separate fee payer in its transaction model; those are useful design references, not a reason to copy either stack wholesale. The full comparison and v1 priorities are in [native runtime gap design](runtime-gaps.md).

The randomness design goal is physical entropy contributors and a Solidity call that returns randomness directly without an app-level fulfillment callback. The proposed route is to freeze a transaction batch, generate and verify a common beacon, then execute EVM calls with that value in block context. Local key generation remains separate. This adds a consensus phase, and the PQ threshold-beacon construction remains a research gate; see [randomness and entropy design](randomness-design.md).

## How post-quantum engineering reaches the blockchain

“Post-quantum chain” has to describe every security-critical path, not just a wallet signature. The proposed scope is:

1. **Account authorization.** A wallet signs a canonical transaction with its active post-quantum signing key. The transaction format still needs to bind the chain ID, protocol version, account/key version, nonce, operation, and other replay-sensitive fields.
2. **Validator agreement.** Validators receive transactions, verify them, execute deterministic state transitions, and agree on blocks using the CometBFT-style BFT baseline. The pinned release, PQ signature integration, proposal and vote encoding, validator enrollment, validator recovery, and light-client/finality signatures are engineering and review gates. Leaving a security-critical classical validator-signature path in place would block a chain-wide post-quantum integrity claim.
3. **Network channels.** Nodes and clients communicate over maintained TLS implementations with a supported PQ or hybrid key-establishment mode. ML-KEM is used to derive a shared secret; TLS's symmetric record protection carries the traffic. The project must not invent its own KEM combiner.
4. **Key lifecycle.** Public keys, algorithm IDs, generations, revocation rules, recovery, and historical verification must be part of account and validator state. A post-quantum signature algorithm does not solve lost keys, compromised devices, or unsafe recovery policy.
5. **Private data, if later added.** Encrypting a network channel does not hide transactions written to a public ledger. A separate private-state design would need commitments, nullifiers, proof verification, encrypted payload availability, and metadata analysis. This is a later research track, not a current chain feature.

## Proposed PQC Continuity Engine

The QCE is the project's proposed migration-control layer. It is not a new cipher or signature algorithm. Its hypothesized value is making key changes staged, downgrade-resistant, and reconstructable.

For an account or service rotation, the old key authorizes a canonical transition and the new key proves possession. The transition binds the chain, identity, role, key generation, algorithm, activation boundary, nonce, expiry, and policy version. The chain moves through `ACTIVE(n)`, `PREPARED`, `SCHEDULED`, and `ACTIVE(n+1)` at a finalized boundary. After activation, the old key cannot authorize new actions; it remains available for historical verification. Ordinary transactions use one active key. Dual authorization is only for the rotation event.

The first QCE target is account and service keys. Validator-key rotation is separately gated because it changes consensus safety and liveness assumptions. Recovery after key loss must be explicitly designed and must not let possession of a replacement key, or a universal administrator secret, silently seize an identity.

## Performance implications to plan around

PQC signatures are much larger than common elliptic-curve signatures. At 100 transactions per second and one ML-DSA signature per transaction, the signature bytes alone are about 28.59 GB per day for ML-DSA-65. Sending that signature stream to one peer is about 2.65 Mbps before validator fan-out, protocol framing, consensus messages, payloads, indexes, and database overhead. One million registered ML-DSA-65 public keys add about 1.95 GB of raw public-key bytes.

These are arithmetic floors, not chain benchmarks. They do not prove a TPS target or total storage requirement. FIPS 204 does not provide a standardized aggregate-signature construction that the design can assume. Validator signature and vote costs therefore need to be measured in the selected BFT protocol, including adversarial invalid-signature load, block propagation, verification, recovery, snapshots, and historical data availability. The detailed measurement plan is in [performance and storage](performance-and-storage.md).

## Funded engineering validation

- Which BFT protocol can preserve defensible safety and liveness with post-quantum validator signatures and larger messages for the ten-validator testnet?
- Which ML-DSA category and exact signing profile should accounts and validators use?
- Which maintained TLS provider and PQ/hybrid key-establishment group are interoperable on the target platforms?
- Which VM/account model provides a bounded but useful smart-contract testnet with clear developer compatibility?
- Which native transaction facilities and access-scheduling rules belong in the first testnet?
- What audited, post-quantum-compatible randomness beacon can provide contract randomness with acceptable bias resistance and liveness?
- How are transaction encoding, replay protection, fees, execution, block limits, validator membership, and client/light-client verification defined?
- Which hash, proof system, data-availability scheme, and disclosure model could support a future private lane?
- What benchmark workload, hardware, comparison baselines, and minimum security criteria must be met before performance claims?

## Build order

1. Freeze a reviewed protocol specification: algorithm roles, transaction encoding, replay rules, key lifecycle, network profile, and threat model.
2. Select a BFT design only after specialists evaluate its safety/liveness argument with the proposed post-quantum signatures and message sizes.
3. Build the planned ten-validator public-access testnet with test-asset transfers and a bounded smart-contract runtime, and no production assets or customer data.
4. Add reproducible interoperability, Byzantine/failure, invalid-signature, performance, storage, recovery, and account-key-rotation evidence.
5. Review validator-key rotation separately. Specify the planned shielded domain as a later phase, including commitments, proofs, data availability, metadata protection, fees, and recovery.
6. Keep token, mainnet, and institutional production decisions behind independent audit, operational, legal, and sustained-testnet gates.

This sequence is a planning recommendation, not a committed schedule or claim that the chain is underway as running software.
