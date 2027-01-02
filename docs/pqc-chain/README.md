# PQC Chain

**Stage:** research-stage chain with a working ten-validator localhost integration. **Near-term milestone:** harden the local testnet foundation, targeted for mid-January 2027 subject to funding and specialist availability.

PQC Chain is a planned smart-contract network for developers and early movers. Its first public product path is transparent transfers, followed by EVM-style contract deployment and execution. The chain-level post-quantum migration design is still evolving. A separate shielded domain and PQC-VOID asset are planned as a later phase.

The public plan is deliberately staged: harden the local testnet, run a public devnet after multi-machine and operator work, then consider mainnet after measured operation and independent review. The separate [PQC Chain repository](https://github.com/Uri3lArchangel/pqc-chain) now contains a ten-validator CometBFT localhost integration using ML-DSA-65 transaction authorization, deterministic commitments, durable binary records, and V2 account proofs. A fresh transfer, supervised restart, and ten-store replay run passed on one host. It has no EVM execution or public network yet. The separate browser-local message demo and PQC Workbench are not chain components.

## Project documents

- [Investor brief](investor-brief.md) — product, adoption thesis, current evidence, and funding target.
- [Investor deck outline](investor-deck.md) — the presentation narrative and proposed use of funds.
- `PQC-Chain-Investor-Deck.pptx` is an older snapshot and is not current; use the updated written [investor deck narrative](investor-deck.md) until the PowerPoint is refreshed.
- [Funding proposal](funding-proposal.md) — milestone-based 12-month budget and partner request.
- [Whitepaper draft](whitepaper.md) — architecture, cryptographic roles, and staged product plan.
- [Technical architecture](technical-architecture.md) — EVM, transaction, consensus, randomness, storage, and privacy design areas.
- [Build evidence](build-evidence.md) — exact local prototype scope, demo behavior, and the remaining network/testnet gates.
- [System overview](system-overview.md) — crypto roles, EVM/SVM choice, PQ integration, and capacity implications.
- [Blockchain foundation](chain-foundation.md) — core blockchain components and a staged build sequence.
- [Native runtime features](runtime-gaps.md) — proposed protocol-level support for account authorization, fees, sessions, atomic calls, and deterministic storage limits.
- [Consensus and validator safety](consensus-design.md) — ten-validator quorum, selection, updates, key lifecycle, partitions, recovery, and funded expert work.
- [Validator selection and onboarding](validator-selection.md) — proposed ten-operator testnet vetting and launch process.
- [Roadmap](roadmap.md) — local testnet, public devnet, mainnet, and shielded-domain milestones.
- [Token and governance design](token-design.md) — proposed PQC and PQC-VOID roles and launch sequence.
- [Tokenomics model](tokenomics-draft.md) — provisional supply, service fees, validator and DAL incentives, vesting, and open parameters.
- [DAL incentives](dal-incentives.md) — full-history retention rewards and optional future DCL delivery economics.
- [Performance and storage research](performance-and-storage.md) — signature-size impact, storage modeling, and optimization areas.
- [Performance target research](performance-targets-research.md) — measured comparison inputs and provisional benchmark targets.
- [PQC Continuity Engine](continuity-engine.md) — proposed key lifecycle and algorithm-transition workflow.
- [Threat model](threat-model.md) — assets, trust assumptions, threats, controls, and release evidence.
- [Technology direction](https://github.com/Uri3lArchangel/pqc-chain/blob/main/docs/tech-stack.md) — Go implementation choice and consensus/EVM framework candidates.
- [Randomness and entropy design](randomness-design.md) — protocol-level verifiable randomness research and entropy-source plan.

## Current evidence

The local integration and browser demo use existing cryptographic components for distinct experiments. The chain code demonstrates signed public transfers, ten local validator processes, deterministic state/block commitments, V2 account proofs, durable records, and replay verification. PQC Workbench is a separate migration-planning project. Multi-machine operation, EVM contract execution, native randomness, and the shielded domain remain planned engineering work.

NIST standardization applies to algorithms; an algorithm name alone does not validate a library, chain, or deployment. Public claims will track implementation evidence and independent review.
