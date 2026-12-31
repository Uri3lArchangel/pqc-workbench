# PQC Chain

**Stage:** research plus a runnable local single-process ledger prototype. **Near-term milestone:** a locally run ten-validator testnet, targeted for mid-January 2027 subject to funding and specialist availability.

PQC Chain is a planned smart-contract network for developers and early movers. Its first public product path is transparent transfers and EVM-style contract deployment and execution, with cryptographic agility designed into accounts, validators, channels, and protocol upgrades. A separate shielded domain and PQC-VOID asset are planned as a later phase.

The public plan is deliberately staged: local testnet, public devnet, then mainnet after measured operation and independent review. The first runnable chain code is in the separate [PQC Chain repository](https://github.com/Uri3lArchangel/pqc-chain). It implements only a local transfer ledger with ML-DSA-65 authorization and deterministic commitments; it has no networking, consensus, EVM, or smart contracts. The separate browser-local message demo and PQC Workbench are not chain components.

## Project documents

- [Investor brief](investor-brief.md) — product, adoption thesis, current evidence, and funding target.
- [Investor deck outline](investor-deck.md) — the presentation narrative and proposed use of funds.
- [Investor deck PowerPoint](PQC-Chain-Investor-Deck.pptx) — 12-slide editable investor presentation.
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

The local chain prototype and browser demo use existing cryptographic components for distinct experiments. The chain code demonstrates a signed public transfer, deterministic state/block commitments, and replay verification. PQC Workbench is a separate migration-planning project. The distributed chain, validator consensus, contract execution, native randomness beacon, and shielded domain remain planned engineering work.

NIST standardization applies to algorithms; an algorithm name alone does not validate a library, chain, or deployment. Public claims will track implementation evidence and independent review.
