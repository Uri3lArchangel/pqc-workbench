# PQC Chain performance and storage research

**Status:** engineering research plan, not a performance claim. A local single-process ledger prototype now exists in the [PQC Chain repository](https://github.com/Uri3lArchangel/pqc-chain). There is no networked consensus implementation, validator benchmark, or measured chain throughput yet.

## Scope and evidence

No one can responsibly claim to have read or learned every cryptography book. This work uses primary algorithm and protocol standards, plus foundational material, then turns those sources into testable chain decisions. Cryptographic standards define algorithms and security requirements; they do not promise a chain's throughput, latency, or storage efficiency.

The key primary references are:

1. NIST, [FIPS 204: Module-Lattice-Based Digital Signature Standard](https://csrc.nist.gov/pubs/fips/204/final), especially Table 1. It defines ML-DSA-44, ML-DSA-65, and ML-DSA-87 and their parameter sizes.
2. NIST, [FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard](https://csrc.nist.gov/pubs/fips/203/final), for ML-KEM. A KEM establishes a shared secret; it is not a transaction-signature system.
3. NIST, [SP 800-227: Recommendations for Key-Encapsulation Mechanisms](https://csrc.nist.gov/pubs/sp/800/227/final), for KEM security and use guidance.
4. IETF, [RFC 5869: HKDF](https://www.rfc-editor.org/rfc/rfc5869), for extract-and-expand key derivation, and [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446), for the channel protocol boundary.
5. Dan Boneh and Victor Shoup, [A Graduate Course in Applied Cryptography](https://crypto.stanford.edu/~dabo/cryptobook/), an author-hosted online reference for cryptographic definitions and constructions. It is foundational study material, not a substitute for current NIST/IETF specifications or a chain-specific review.

The public standards above were checked for the parameter values used here. The website's current ML-DSA demo uses `@noble/post-quantum` 0.8.1 in JavaScript; the demo and its microbenchmark are not FIPS 140 validated and do not represent a production validator implementation.

## Fixed ML-DSA size floor

FIPS 204 specifies these uncompressed encodings:

| Algorithm | NIST security category | Public key | Secret key | Signature |
| --- | ---: | ---: | ---: | ---: |
| ML-DSA-44 | 2 | 1,312 B | 2,560 B | 2,420 B |
| ML-DSA-65 | 3 | 1,952 B | 4,032 B | 3,309 B |
| ML-DSA-87 | 5 | 2,592 B | 4,896 B | 4,627 B |

The category is NIST's security-category classification. It is not a claim of an exact number of post-quantum security bits. The chain's reviewers must choose and justify a target category before comparing costs. Smaller signatures are not a reason by themselves to choose a weaker category.

For a transaction rate `T` transactions/second, `S` signatures per transaction, and signature size `B` bytes:

```text
raw signature history per day = T × S × B × 86,400 bytes
one-peer raw signature bandwidth = T × S × B × 8 / 1,000,000 Mbps
key registry floor = active signing keys × public-key bytes
```

At 100 transactions/second and one signature per transaction, the signature component alone is about 20.91 GB/day for ML-DSA-44, 28.59 GB/day for ML-DSA-65, and 39.98 GB/day for ML-DSA-87. These decimal figures omit all other data and overhead. At one million registered keys, public-key bytes alone are 1.312 GB, 1.952 GB, or 2.592 GB respectively.

The page's capacity estimator uses those formulas. Its one-peer bandwidth is not a validator's total network use: multicast fan-out, consensus messages, retransmission, framing, and topology change the real value. The storage floor does not include transaction payloads, headers, indexes, state, database amplification, snapshots, replication, or archives.

## Design choices that can improve efficiency without inventing cryptography

### 1. Keep public keys out of every transaction

Register a signing key once in account or validator state and reference it with a canonical account identifier plus key version in each signed object. Define rotation, revocation, replay domains, algorithm identifiers, and historical verification rules before freezing the transaction format. Keep the signature itself in canonical transaction history; a key ID does not replace a signature.

Store one canonical copy of a transaction and signature in the block body. Secondary indexes should refer to its location instead of copying its bytes. This is an implementation target to measure, not a compression claim.

### 2. Use KEMs for channel establishment and symmetric encryption for channel data

Do not run ML-KEM for every transaction or encrypt public-chain data. Establish an authenticated peer channel using a maintained TLS implementation and a supported post-quantum or hybrid mode. Use the channel's symmetric AEAD for transport records. Transaction integrity still needs the chain's separately specified signing and consensus rules.

### 3. Parallelize independent checks within strict bounds

Transaction signature verification can be evaluated for independent transactions in a bounded worker pool before ordered state execution. Preserve deterministic acceptance, transaction ordering, error behavior, and the BFT protocol's safety argument. Cap queued bytes and work per peer, and benchmark adversarial invalid-signature floods as well as valid traffic. Never turn a cache hit into a substitute for checking the exact signature, message, key version, and protocol domain.

Measure signature verification separately from key generation, signing, transaction execution, networking, and disk writes. The current local harness reports only ML-DSA key-generation, signing, and verification microbenchmarks for this JavaScript package.

### 4. Separate live state from archival history

Design the node's hot database around current state and indexes, and define a separate retention policy for historical block bodies and snapshots. Pruned nodes need authenticated checkpoints, deterministic state roots, a recovery procedure, and a clear source for historical transaction data. Pruning can reduce an individual node's retained history; it does not erase bytes from archival nodes or reduce the data that the protocol must make available.

Do not discard transaction bodies or signatures merely to make a storage chart look smaller. First specify what validators, new nodes, light clients, auditors, and private-lane data-availability users must be able to verify and recover.

### 5. Treat consensus signatures as a major cost center

Measure validator proposals, votes, certificates, light-client proofs, bridge/oracle/admin keys, and peer authentication separately. ML-DSA has no standardized aggregate-signature construction in FIPS 204. Do not assume BLS aggregation, custom aggregation, or an unreviewed threshold construction can be carried over as a post-quantum solution. Any alternative must have a published security basis and independent protocol review.

## Benchmark plan before a speed claim

The local `npm run benchmark:pqc` command is an initial algorithm-level baseline. It emits runtime, CPU model, parameter set, key/signature sizes, and median/p95 timings for keygen, sign, and verify. It does not measure consensus or production cryptographic providers.

For a chain comparison, publish the complete workload and environment and collect:

- Sustained accepted transactions/second and p50, p95, and p99 end-to-end latency.
- Time to finality and recovery after validator restarts, partitions, and leader changes.
- Per-validator CPU, peak resident memory, disk reads/writes, and hot-state growth.
- Serialized bytes per transaction and per block; bytes sent and received per validator with topology and fan-out stated.
- ML-DSA verification throughput and invalid-signature denial-of-service behavior.
- Snapshot build/restore time, pruned-node disk use, archival-node growth, and historical data retrieval.
- A stated number of validators, transaction mix, account/key count, network limits, hardware, provider versions, build flags, and dependency hashes.

Run repeatable trials on identical hardware against a clearly named comparison system with the same application semantics and workload. Publish raw results, scripts, configuration, failed runs, and confidence intervals. Establish a minimum security category and safety requirements before tuning. If optimizing makes the protocol unsafe or changes the security target, it is not a valid speedup.

## Study path for the next design review

1. Read the definitions and reduction approach in Boneh/Shoup; use a current modern-cryptography textbook such as Katz/Lindell for a second treatment of security definitions.
2. Read FIPS 203 and 204 directly, including parameter and encoding tables, then NIST SP 800-227 for KEM use.
3. Read the exact TLS and key-derivation specifications used by the peer-channel implementation. Do not infer PQ TLS support from TLS 1.3 alone; confirm the selected provider's implemented groups and interoperability status.
4. Review the selected BFT protocol's safety/liveness arguments with its actual vote encoding and ML-DSA costs substituted.
5. Measure a minimal multi-validator implementation before selecting production architecture, private proof system, or token economics.

This is a deliberately scoped study plan. The cryptography literature is large and evolves; standards and implementation behavior must be rechecked at each design freeze.
