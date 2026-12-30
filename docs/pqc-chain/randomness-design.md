# Randomness and entropy design

**Status:** research workstream for physical entropy contributions and a Solidity call that returns randomness during execution without an application-level fulfillment callback. The beacon construction, contributor threshold, and proof system are the funded research questions.

## Design goal

Provide a Solidity-facing synchronous API, for example:

```solidity
uint256 outcome = PQCRandom.random(bytes32("game-round-1"));
```

The EVM call should return a value during contract execution. Developers should not have to write a request/callback/fulfillment flow. Internally, the chain must first create a common, verifiable randomness value that all validators can use for deterministic execution.

There is a hard ordering constraint: validators must execute against the same randomness value to agree on state. A value also cannot be derived from the final block signature after that block's execution if the execution itself depends on the value. The protocol must freeze the transaction batch, produce the beacon value, and only then execute the batch. That gives Solidity a direct call while adding a consensus phase before execution.

## Recommended protocol shape: freeze, beacon, execute, finalize

1. **Freeze the batch.** Validators agree on the canonical transaction batch and its root before any randomness for that batch is exposed. No proposer may add, remove, reorder, or replace a transaction after seeing the beacon result.
2. **Close the contribution round.** Registered entropy contributors submit authenticated contributions for the batch/round. The protocol closes the set according to a fixed rule before deriving output.
3. **Generate and verify the beacon.** A threshold/MPC protocol produces one canonical output and a proof or certificate. Every validator verifies the same round, batch root, contribution transcript, and proof.
4. **Execute EVM synchronously.** The block context exposes that beacon to `PQCRandom.random(domain)`. The system contract derives a call-specific value from the beacon, chain ID, frozen batch root, round, contract address, transaction digest, call index, and domain. This avoids identical results for every call in the block and prevents cross-chain/domain replay.
5. **Finalize state.** Validators execute the batch deterministically and finalize the resulting state root together with the beacon proof. If the beacon phase fails, the batch must not execute with a timestamp/hash fallback. The failure rule must not let a participant choose between a beacon result and a fallback result.

This can be one protocol block with multiple internal phases. It is not a conventional immediate EVM execution path: transactions wait for the batch freeze and beacon phase. The expected latency and throughput effect must be benchmarked. There is no contract-level fulfillment function, but there is protocol-level work before execution.

## Entropy-contributor nodes

Add an **Entropy Contributor** node role. A contributor runs a maintained OS cryptographic RNG, optionally backed by a hardware entropy source, and performs local source-health checks. It does not need to execute contracts or hold the ledger unless it also serves as a validator/DAL.

Candidate round behavior:

- The node generates an entropy contribution locally and publishes a commitment bound to chain ID, round, frozen batch root, node identity, and contribution protocol version.
- After the batch and commitment set are fixed, the node participates in the beacon protocol. The final transcript is canonical and verifiable by validators.
- The mix and output derivation use a reviewed combiner and domain-separated hash/XOF, not application-provided randomness or timestamps.
- Contributors must be independently operated across owners, networks, and failure domains. A testnet can start with validator-operated contributors and invite separate research operators; production must not count multiple processes on one operator as independent entropy sources.

Important limit: a signature or hardware attestation can identify a device or software profile, but it cannot prove to the blockchain that a physical sample had the claimed entropy. The security claim must assume at least one honest, independently operated contributor retains unpredictable entropy until the contribution set is locked, or rely on a separately reviewed threshold construction. Entropy nodes improve source diversity; they do not by themselves prove randomness or solve withholding.

Do not use plain commit-reveal as the final protocol. A participant can withhold a reveal after learning enough about other contributions. Slashing and timeout rules may improve incentives and availability, but a careless fallback can let a participant select between outputs. The threshold/abort-resistance proof must cover this.

## What funding can build

There are two realistic infrastructure paths:

1. **Deploy a fleet of validated quantum entropy modules.** Put independently operated QRNG devices in multiple facilities and connect them to monitored entropy-contributor servers. Verify device identity, firmware, entropy-source validation, health status, calibration, and fail-closed behavior. NIST's CMVP accepts entropy-source validation under SP 800-90B; that validates a source within its scope, not the chain's whole beacon or fairness protocol.
2. **Build a Bell-test-certified quantum beacon.** This can provide a stronger, independently checkable physical-randomness claim, but requires quantum-optics hardware, physically separated measurement systems, calibration, certified extraction, and specialized operators. NIST and CU Boulder have demonstrated an automated public beacon using quantum entanglement and the Twine audit protocol. NIST reports that its first 40 days generated values on 7,434 of 7,454 attempts (99.7%); the service broadcasts daily values, so it is a research precedent rather than a drop-in source for every two-second block.

The sensible route is to start with validated QRNG hardware for a multi-site testnet pilot and partner with a university/quantum-randomness lab to evaluate a Bell-test source. Do not claim that a server farm makes randomness trustless by itself. Each device still has a hardware/software supply chain, operators can fail, and blockchain users need a verifiable transcript and a beacon protocol that prevents any source from choosing or withholding the outcome.

The contributor servers should receive only the round and frozen batch commitment, not transaction payloads. They should not propose blocks or order transactions. If the batch root is public or guessable, it is not confidential; the design only minimizes data access and binds the output to a fixed batch.

An independently auditable output may include a compact proof plus a published transcript/hash commitment that archives can later serve. If full Bell-test transcripts are too large or slow for validators, a reviewed proof-compression or data-availability design is needed; do not assume ordinary signatures alone certify the physical source.

## Why not simply expose prior-block randomness?

The easy implementation is to let `random()` read a beacon from a prior finalized block. It is synchronous in Solidity and needs no extra execution phase. However, the next proposer already knows that value and may censor or reorder transactions based on it. A proposer can also skip a block or manipulate inclusion timing. This is suitable only for explicitly low-stakes uses with documented bias bounds, not the chain's advertised fair RNG.

Ethereum's `PREVRANDAO` is a useful example of a native consensus-derived value, but its EIP documents proposer influence and recommends future lookahead for applications. Flow's developer documentation explains why the current block's randomness source is kept unavailable during transaction execution and recommends a commitment followed by a later reveal transaction to prevent outcome selection. These examples show that a direct syntax does not automatically give strong fairness.

## Post-quantum construction gate

Do not use BLS12-381 threshold signatures as the permanent beacon root. drand documents this widely used threshold beacon construction, but pairing-based BLS is not a post-quantum primitive.

Also do not assume standard ML-DSA can simply be made threshold by splitting its key. Threshold signing research exists, but this is an active field: NIST's first multi-party threshold call is collecting and analyzing candidate schemes, with packages expected in March 2027. A recently disclosed state-reuse flaw in a threshold ML-DSA reference implementation shows why one-use signing state and protocol integration need expert scrutiny. A threshold ML-DSA signature is not automatically a unique-output beacon or a VRF; the beacon must separately prove unbiasability, unpredictability, robustness, and abort behavior.

Production gate for any candidate:

- written security proof under an explicit adversary and fault threshold;
- unique/canonical output for each locked round, or a proof that parties cannot bias among multiple valid outputs;
- resilience to withholding, adaptive corruption, replay, state rollback, and restart;
- independent cryptographic review and implementation review;
- key generation, refresh, recovery, rotation, and emergency replacement procedures;
- deterministic verification in every validator and light-client proof path;
- performance measurements for the ten-validator testnet target and then larger contributor groups;
- reproducible tests covering partitions, missing contributors, malformed shares, and adversarial timing.

Until this passes, the public testnet may run an explicitly experimental beacon, but must not call its output unbiased, truly random, production-safe, or suitable for real-value games.

## Local key generation remains separate

For account, validator, and entropy-node keys, use the operating system's cryptographic RNG, preferring validated platform entropy sources where available. NIST's normal construction combines an entropy source with a cryptographic DRBG; the DRBG is deterministic after seeding, while the seed receives unpredictable physical entropy and the source is health-tested. Do not build a custom noise collector or seed from timestamps, block hashes, counters, or browser data.

Private local seeds never enter consensus or the public beacon. Production key generation must fail closed if the OS RNG reports an error. Test-only deterministic seeds must be accepted only in a marked test configuration.

## Effort estimate

Very rough planning ranges, assuming 2–4 experienced protocol engineers plus a cryptographer, and excluding building the base EVM runtime and the rest of the chain:

| Workstream | Estimate | Confidence |
| --- | ---: | --- |
| Protocol spec, threat model, and synchronous execution phases | 4–8 engineer-weeks | Medium |
| Entropy contributor agent, health telemetry, identity, and round protocol prototype | 6–12 engineer-weeks | Low-medium |
| Multi-site QRNG hardware pilot, device integration, monitoring, and operational runbooks | 8–16 engineer-weeks | Low; procurement and facility lead times are additional |
| Beacon construction and pre-execution consensus integration | 16–32 engineer-weeks after selecting a viable construction | Low; cryptographic research is the main uncertainty |
| Solidity system contract/API, deterministic derivation, and developer tooling | 4–8 engineer-weeks | Medium |
| Fault testing, independent review, fixes, and benchmark work | 12–24 engineer-weeks | Low; review findings can expand scope |

The randomness subsystem with a QRNG hardware pilot is roughly **50–100 engineer-weeks**, with substantial overlap possible. A 3–4 person team might produce a research testnet prototype in about 6–12 months after hardware procurement and a viable cryptographic route are selected. This is not a production-security estimate. Building a Bell-test-certified system from scratch is a separate quantum-physics program; plan for 18–36+ months as an early planning range, with low confidence and specialized academic/lab partners. The threshold PQ beacon may need a longer independent research and review period; its schedule cannot be promised from today's evidence.

For the rest of the protocol features in [runtime gap design](runtime-gaps.md), a first implementation estimate is another 30–55 engineer-weeks for PQ transaction authorization, sponsored fees/session policies, deterministic storage/resource limits, and optional access-set scheduling. That makes the full native-feature prototype a multi-month effort before the base consensus, runtime, wallet, explorer, audits, and operations work are counted.

## References

- [NIST SP 800-90B](https://csrc.nist.gov/pubs/sp/800/90/b/final) specifies entropy-source design and health testing; [SP 800-90A Rev. 1](https://csrc.nist.gov/pubs/sp/800/90/a/r1/final) specifies DRBG mechanisms; [SP 800-90C](https://csrc.nist.gov/pubs/sp/800/90/c/final) specifies RBG constructions combining them.
- [Ethereum EIP-4399](https://eips.ethereum.org/EIPS/eip-4399) documents `PREVRANDAO` proposer influence, predictability, and future-lookahead guidance.
- [Flow randomness guidance](https://developers.flow.com/build/cadence/advanced-concepts/randomness) explains why the current block's source is unavailable inside execution and gives a commit/reveal pattern.
- [drand cryptography](https://docs.drand.love/docs/cryptography/) describes its threshold BLS design and BLS12-381 use.
- [NIST's CURBy report](https://www.nist.gov/news-events/news/2025/06/nist-and-partners-use-quantum-mechanics-make-factory-random-numbers) describes an automated entanglement-based public beacon and Twine traceability; its reported service cadence is daily.
- [NIST entropy validation](https://csrc.nist.gov/Projects/cryptographic-module-validation-program/entropy-validations) explains what SP 800-90B entropy-source validation covers.
- [NIST threshold cryptography project](https://csrc.nist.gov/Projects/threshold-cryptography) tracks multi-party threshold submissions and future review.
- [Threshold ML-DSA state-reuse disclosure](https://research.projecteleven.com/articles/key-recovery-threshold-ml-dsa) explains a reference implementation flaw and the importance of consuming signing state once.
