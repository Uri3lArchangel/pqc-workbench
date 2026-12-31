# PQC Chain roadmap

The build proceeds local first, then a public developer network, and then mainnet. The mid-January 2027 date is a planning target for beginning the local testnet, dependent on funding and specialist availability.

## 0. Design and prototype baseline

Document the architecture and threat model; pin a candidate EVM/BFT stack; scope PQ account and validator authorization; and test the browser-local ML-KEM/ML-DSA message flow. A separate [Go local-chain repository](https://github.com/Uri3lArchangel/pqc-chain) now proves a public ML-DSA-65-signed transfer, deterministic commitments, and ledger replay in one process. The Continuity Engine and native randomness are design workstreams, not chain features yet.

**Evidence:** versioned protocol plan; documented transaction and key-transition states; reproducible browser message demo and local chain transfer; selected test workload; initial dependency inventory; funded engineering and review scope. The local transfer is not multi-validator consensus evidence.

## 1. Local testnet — target mid-January 2027

Build and run the chain locally with ten equal-power validators. Use test assets only. V1 covers transparent transfers and EVM-style smart-contract deployment and execution. Practice node setup, validator onboarding, key lifecycle, snapshots, and recovery before opening the public developer network.

**Evidence:** repeatable ten-node startup; deterministic block execution; 7-of-10 commit behavior; contract deployment and calls; three-validator-outage quorum and four-validator-outage halt; restart and recovery drills; local benchmark report; a published issue list.

## 2. Public devnet

Open the developer network after the local rehearsal. Use ten independently operated validators, faucet assets, dApp examples, monitoring, and developer documentation. Gather application feedback and publish reliability, performance, and storage results. Public participation is for development; it does not imply production readiness.

**Evidence:** operator independence review; measured validator and developer experience; PQ key-path compatibility results; performance under normal and adversarial load; reproducible recovery and upgrade drills; public bug-report and disclosure process; active application experiments.

## 3. Mainnet readiness and launch decision

Use devnet evidence to finish the protocol specification, security reviews, economics, key custody, incident response, and legal setup. Mainnet timing follows these gates and the available funding.

**Evidence:** independent cryptography, consensus, and implementation reviews; critical findings closed; sustained devnet reliability; validated validator and archive economics; documented governance and upgrade process; legal and operational readiness; published residual-risk statement.

## 4. Shielded domain and PQC-VOID

Add the same-chain shielded transaction domain after the commitment, proof, metadata, fee, data-availability, and recovery design has been selected and reviewed. Launch PQC-VOID separately for the shielded domain with published eligibility and one-way exit rules.

**Evidence:** reviewed proof system and circuits; metadata analysis; claim and exit accounting; application and wallet flows; independent review and resolved high-severity findings.

## Optional later upgrades

- **Entropy-backed contract randomness:** benchmark physical and verifiable entropy inputs, anti-withholding behavior, protocol latency, and deterministic execution.
- **Data Channel Layer:** introduce relay/cache software only if testnet delivery measurements show useful improvements to latency, cost, or resilience.
- **Additional language and runtime support:** expand from EVM/Solidity after developer evidence identifies a clear need and the safety model is specified.
