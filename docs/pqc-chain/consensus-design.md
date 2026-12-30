# Consensus and validator safety proposal

**Status:** ten-validator developer-testnet baseline for a CometBFT-style BFT engine with an EVM application. The pinned-version compatibility spike and independent review are the next engineering gates.

## Recommendation

Evaluate an established CometBFT-style Byzantine fault-tolerant (BFT) consensus engine with an EVM application. Cosmos EVM and its `evmd` reference application are a concrete comparison target because Cosmos EVM embeds the EVM in a CometBFT-based chain. Reuse the consensus and EVM implementations as much as possible; do not write a new consensus algorithm for v1. This is a baseline to evaluate, not a final engine selection. The spike must check released-version compatibility, PQ signatures, validator updates, account authorization, light clients, and the proposed pre-execution randomness phase.

CometBFT's documented assumptions are straightforward enough to plan around: validators take turns proposing, commit requires more than two-thirds of current voting power, and the safety/liveness guarantee assumes less than one-third of voting power is faulty or malicious. Its round changes and locking rules are the consensus mechanism; the application must not add an alternate “longest chain” fork choice.

## Ten-validator quorum and fault behavior

Start the testnet with ten independent operators and equal voting power. Do not let token holdings or wealth change voting power in this testnet.

| Condition | Ten equal-power validators | Expected protocol behavior |
| --- | ---: | --- |
| Commit threshold | 7 of 10 | A block needs more than two-thirds of current power to commit. |
| Byzantine fault envelope | Up to 3 of 10 | Safety and liveness are claimed only under the engine's network assumptions and below one-third Byzantine voting power. |
| 1, 2, or 3 unavailable | 9, 8, or 7 available | A quorum can still form if the remaining validators can communicate and complete the protocol. |
| 4 unavailable | 6 available | No quorum; finality stops. Preserve safety and wait for recovery. |
| 4 Byzantine | 4 of 10 | The stated BFT guarantee no longer applies. Do not claim conflicting-finality resistance beyond the threshold. |

The proposer should follow the selected engine's deterministic, voting-power-based rotation. A proposal timeout advances the round and proposer; it does not let a proposer choose a competing finalized history. Validators use the engine's locking and commit rules. If no valid quorum forms, the chain waits. A partition that cannot produce a quorum cannot finalize blocks. A branch that does finalize must still satisfy the quorum-intersection safety assumptions; the protocol must not silently reconcile two conflicting finalized histories.

These are conditional guarantees, not a promise that ten validators are decentralized or resilient to common ownership, hosting, software, or network failures. Independence is an operational property to vet and monitor.

## Admission, removal, and reconfiguration

### Testnet admission

- Curate the ten genesis seats from independent operators using the published eligibility and scoring process in [validator selection and onboarding](validator-selection.md).
- Permit public developer use of the testnet while keeping validator membership curated. A public testnet does not imply permissionless validator admission.
- Require one seat per independent controlling organization, disclose ownership and infrastructure dependencies, and reject a set that shares one meaningful failure domain.
- Publish operator identities, validator public keys, voting powers, software versions, chain ID, and genesis hash. Do not publish private keys or sensitive operational details.

### Changes after genesis

No single administrator should edit validator files after launch. For the testnet, the recommended policy is a public validator-change proposal approved by at least 7 of the 10 current equal-power operators, followed by the consensus engine's deterministic validator-update mechanism and delayed effective height. That threshold and the exact transaction path still need formal review; governance is not yet implemented.

Use the pinned engine's specified update timing exactly. Current CometBFT ABCI documentation describes validator updates as height-delayed rather than taking effect halfway through a block. The implementation must encode the transition in consensus state, and all nodes must derive the same next validator set from the same finalized application result.

As a conservative testnet operating rule, change at most one validator seat per activation and wait for that transition to finalize before scheduling the next. A joining operator must sync from a trusted finalized checkpoint, verify the active chain and validator set, and pass the same preflight before activation. A larger validator-set change, a change to voting power, or a rapid succession of changes is a separate design requiring explicit model checking.

## Voting power, staking, and downtime

- **Testnet:** equal voting power, no valuable stake, no token sale, and no financial penalty for downtime. Track participation, missed rounds, latency, restarts, and recovery time. Notify and remediate operators before proposing a removal.
- **Production research:** do not use stake-weighted voting until concentration, bribery, custody, delegation, and security-budget models are reviewed. The testnet's ten seats are not a production validator model.
- **Objective misconduct:** consensus evidence can make conflicting votes objectively provable. If a later production network uses slashing, restrict initial slashable offenses to evidence the protocol can verify deterministically, such as equivocation, and define evidence windows and appeal/incident procedures before value is at risk.
- **Downtime:** do not slash merely for short outages in v1. Any future availability penalty should be bounded, based on an objectively measured window, and tested against regional outages and correlated failures. Missing quorum halts finality regardless of the penalty policy.

CometBFT's evidence mechanism can detect and publish duplicate-vote evidence; the application decides what punishment follows. Detection is not itself an economic security model, and evidence may be censored when the fault threshold is exceeded.

## Key lifecycle and post-quantum compatibility

Use a distinct consensus signing key for each validator and an independently stored peer-identity key. Never share a consensus private key across operators or run an active/standby signer without persistent anti-double-sign protection. A remote signer, HSM, backup, and failover design must be proven compatible with the selected key algorithm; do not assume classical HSM support carries over to ML-DSA.

ML-DSA-65 is the preferred consensus-key candidate for the PQ testnet because it is standardized as NIST FIPS 204 and current Cosmos documentation describes it as a supported CometBFT/Cosmos validator key type. It is not a complete post-quantum chain profile by itself. The published ML-DSA-65 public key is 1,952 bytes and signature is 3,309 bytes, so the team must measure commit-message, storage, bandwidth, verification, light-client, and sync costs using the exact released stack.

The same documentation warns that enabling ML-DSA consensus keys can break existing IBC light clients and relayers that cannot verify those signatures. Do not enable IBC or advertise interoperability until every counterparty and client path is verified. Standard EVM user accounts also use secp256k1 by default; a post-quantum validator signature does not make EVM transaction authorization post-quantum. The transaction authorization design must separately choose a versioned PQ account/authorization envelope or reviewed account-abstraction path, and prove that no classical fallback silently signs for the same account.

For planned key rotation, keep the validator identity stable while changing only its consensus key through an engine-supported validator-set update. Require the current key to authorize the rotation and the new key to prove possession, unless an independently reviewed recovery path is used after key compromise. Activate at an agreed future height. A validator must persist signing state across restart; backup restoration must not permit signing a different vote for an already signed height/round/step.

## Partition, conflict, and recovery rules

1. **Normal round:** validators validate one proposal, prevote, and precommit according to the chosen BFT engine. A block is final only when the engine's commit certificate is valid.
2. **Missing quorum:** do not execute or announce a block as final. Advance rounds only as the engine specifies; wait for network recovery.
3. **Conflicting proposals:** each validator follows the engine's lock/unlock rules and records equivocation evidence. A client accepts only a valid commit under the trusted validator set.
4. **Partition recovery:** reconnect and synchronize from finalized history using the engine's verified state-sync/block-sync path. Never roll back a finalized block merely because another branch is longer.
5. **Quorum cannot be restored:** stop and coordinate a separately reviewed software/validator-set recovery process. There is no designed administrator override that can rewrite finalized history. The incident and any social coordination must be public and must not be presented as automatic protocol recovery.

## Expert work and funding milestones

The ten-validator baseline provides a concrete starting point for implementation. Funding will bring in BFT, post-quantum, EVM, and reliability specialists to complete and review:

1. **Stack compatibility report:** compare a pinned CometBFT/Cosmos EVM path with alternatives; build a minimal ten-node spike using candidate ML-DSA consensus keys; measure signature traffic, verification, block propagation, and restart behavior.
2. **Protocol specification:** state safety and liveness assumptions, quorum math, proposal/round rules, validator admission/removal, delayed activation, voting power, evidence, key rotation, downtime, partitions, and emergency response.
3. **Formal and adversarial review:** model-check the ten-validator safety invariants and validator-set transitions; test three faulty validators, three unavailable validators, four unavailable validators, conflicting proposals, network partitions, signer restarts, and correlated failures.
4. **Full-stack PQ profile:** define the user transaction authorization path, consensus keys, node identity, upgrade keys, and light-client/bridge verification. Document unsupported interoperability instead of claiming broad PQ coverage.
5. **Independent sign-off:** commission cryptography and consensus review, remediate critical findings, and publish a scope-limited report before any testnet security claim.

An initial testnet should be explicitly non-production. Its exit gate is reproducible fault evidence and review, not “100% secure.” The work packages need specialist and infrastructure quotes before a funding amount or schedule is promised.

## Sources

- [CometBFT specification](https://github.com/cometbft/cometbft/blob/main/spec/README.md) — weighted validator sets, more-than-two-thirds commit, and the less-than-one-third fault assumption.
- [CometBFT ABCI application requirements](https://github.com/cometbft/cometbft/blob/main/spec/abci/abci%2B%2B_app_requirements.md) — application-provided validator-set updates and deterministic consensus parameters.
- [Cosmos EVM overview](https://docs.cosmos.network/evm/latest/documentation/overview) — EVM application on CometBFT and standard Solidity tooling.
- [Cosmos post-quantum key guidance](https://docs.cosmos.network/sdk/next/keys/post-quantum-keys) — ML-DSA-65 validator/account support, signature sizes, EVM account caveat, and IBC limitations. The `next` docs are not a release pin; verify against the versions selected for the spike.
- [CometBFT evidence specification](https://github.com/cometbft/cometbft/blob/main/spec/consensus/evidence.md) — duplicate-vote evidence and the distinction between evidence detection and application punishment.
