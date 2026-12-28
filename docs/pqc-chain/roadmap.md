# PQC Chain roadmap

Milestones are evidence gates, not promised launch dates.

## Phase 0 — proposal and local demo

Document the architecture, specify the proposed PQC Continuity Engine (QCE), and run a local ML-KEM/ML-DSA message flow in the browser.

**Exit evidence:** repeatable KEM encapsulate/decapsulate; authenticated AES-GCM round-trip; signature verification; tamper rejection; clear data-handling boundary; draft threat model; written account/service key-transition state machine and explicit downgrade behavior. QCE is a design proposal only. The demo does not prove chain security.

## Phase 1 — independent design review

Commission protocol, cryptography, consensus, privacy, and threat-model review. Decide whether a post-quantum BFT chain is feasible without classical validator signatures.

**Exit evidence:** reviewed protocol spec; algorithm inventory; consensus safety argument; justified NIST security category; benchmark workload and named comparison baselines; key lifecycle; QCE transition and failure model reviewed for replay, downgrade, recovery, and finality edge cases; privacy-proof assumptions; legal and operational questions logged.

## Phase 2 — public devnet prototype

Implement a minimal state machine, transaction format, validator signing path, peer-channel setup, client/light-client proofs, and reproducible test harness. Use no mainnet assets or customer data.

**Exit evidence:** multi-validator testnet; interoperability results; Byzantine and failure simulations; reproducible throughput, latency, bandwidth, verification, storage, and recovery results against the published workload; account/service key-rotation tests on a non-production network; SBOM; public issue process. Validator-key migration remains blocked until the BFT safety argument explicitly covers it.

## Phase 3 — private-lane research

Only after Phase 2 review, select and prototype a transparent proof system with quantum-aware assumptions. Include commitments, nullifiers, encrypted payloads, data availability, relayers, and selective-disclosure analysis.

**Exit evidence:** external proof-system review; circuit tests and fuzzing; metadata analysis; stated security parameters; cost model; no unreviewed custom primitives.

## Phase 4 — production decision

Mainnet, token, and institutional deployments are separate decisions. Require sustained public testnet operations, independent audits, a fix window, bug bounty, custody and incident plans, legal review, governance design, and published residual risk. A demo or grant does not satisfy these gates.
