# Conventional blockchain foundation and build plan

**Scope:** this document describes the ordinary engineering needed for a blockchain. It sets post-quantum cryptography aside. It is a planning guide, not a claim that the proposed chain is implemented.

## The core idea

A blockchain is a replicated state machine. Many computers keep copies of the same data and run the same rules. The network agrees on an ordered sequence of transactions; every validating node applies those transactions and arrives at the same state.

```mermaid
flowchart LR
    U[Wallet or application] -->|signed transaction| R[Node API]
    R --> M[Transaction pool]
    M --> P[Block proposer]
    P --> C[Consensus among validators]
    C --> E[Deterministic execution]
    E --> D[Block history and current state]
    D --> G[Peer gossip, queries, and events]
    G --> U
```

The chain is more than linked blocks. A usable network needs agreement rules, transaction execution, networking, persistent storage, node operations, and applications that can safely use it.

## Decisions that define the chain

These choices shape nearly every later component. They should be written down and reviewed before substantial implementation.

1. **Network model:** The build sequence is local testnet, public developer devnet, then mainnet after operating evidence and review. The first local rehearsal uses ten curated equal-power validators.
2. **Consensus and finality:** The ten-validator baseline uses an established BFT engine with a seven-vote commit threshold. Funding supports stack compatibility, fault testing, and specialist review.
3. **State model:** The first developer path is account-based EVM-style execution for transfers and Solidity-style dApps.
4. **Execution rules:** Transactions, fees, resource limits, and state changes must be deterministic across all validators; exact runtime and fee parameters will be measured in testnet work.
5. **Upgrade authority:** Cryptographic suites and protocol versions use staged, versioned transitions with explicit activation boundaries and historical verification.
6. **Service promise:** Give dApp teams a familiar execution environment and a planned, upgradeable post-quantum security path, then test application demand and service economics on devnet.

## Consensus: how nodes agree

Consensus is the rule for selecting one accepted history when messages arrive late, nodes fail, or conflicting blocks are proposed. It must specify membership, block production, voting, fork handling, finality, validator changes, and recovery.

| Family | Typical model | Main benefit | Main cost or assumption |
| --- | --- | --- | --- |
| Proof of work | Miners spend computing resources; nodes follow the valid chain with the most accumulated work | Open participation without a fixed validator list | Probabilistic finality, significant resource use, and security tied to sustained mining economics |
| Proof of stake | Validators lock stake and propose or attest to blocks | Security budget can be tied to an asset and can support explicit finality | Requires careful staking, reward, penalty, unbonding, governance, and validator-selection rules |
| BFT validator protocol | A defined validator set exchanges votes to commit blocks | Can provide fast, deterministic finality under its stated fault assumptions | Membership and voting-power concentration matter; liveness can fail when too many validators are unavailable |

These are families, not plug-compatible settings. The implementation must name a concrete protocol and its safety and liveness assumptions. Bitcoin's developer guide describes a proof-of-work chain and cumulative-work fork choice. Ethereum documents proof-of-stake roles and finality. CometBFT describes BFT state-machine replication for deterministic applications.

**Practical starting point:** use an established consensus implementation for the ten-validator local testnet and public devnet. A small fixed validator set makes it easier to test execution, upgrades, and failures. The planned production security model and validator expansion will be informed by measured operation and independent review.

Do not invent a new consensus protocol as an early differentiator. Consensus bugs can split a network, halt finality, or let conflicting state be accepted. A new protocol needs a formal argument and independent specialist review.

## Transactions and state

A transaction is a request to change state. It normally includes a chain identifier, sender authorization, replay-protection value such as a nonce, operation, fee, and version. The encoding must be canonical: there must be one unambiguous byte representation to sign, hash, store, and relay.

Two common state models are:

- **Account model:** state stores accounts, balances, nonces, and possibly contract storage. It is convenient for applications that think in accounts and contract calls.
- **UTXO model:** transactions consume previous unspent outputs and create new outputs. It makes individual spendable objects explicit and can make some validation and parallelism properties easier to reason about.

For either model, the protocol needs exact rules for authorization, insufficient funds, fees, rounding, transaction ordering, failure/revert behavior, maximum transaction and block sizes, and state transitions. Failed or invalid transactions must have unambiguous effects on fees and state.

Smart contracts are optional. Native asset transfers and a few protocol operations can form a working first chain. Adding a virtual machine brings a large additional surface: language/toolchain compatibility, gas accounting, deterministic execution, contract upgrades, reentrancy and access-control risks, debugging, and contract audits. EVM compatibility can ease access to existing developer tools but does not make the rest of a new chain compatible or secure by itself.

## Blocks, history, and verifiable state

A block generally contains a height, parent-block identifier, time or slot, proposer information, ordered transactions, and commitments such as a transaction root and resulting state root. A cryptographic hash links each block to its parent. A Merkle-style tree lets clients check that an item belongs to a committed set without downloading every item.

Each full validator must check the proposed block against protocol rules, execute it, and independently obtain the committed result. Block hashes alone do not validate transactions or make their meaning correct; the consensus and execution rules do that.

The node needs separate, clearly specified data for:

- the durable block and transaction history;
- the current application state used to validate the next block;
- indexes used to answer queries (which can often be rebuilt from history);
- snapshots or checkpoints used to bootstrap or recover nodes.

Pruning can reduce disk use, but only if the network defines what historical data remains available and how new nodes verify the state they download. Archive, full, and light clients have different storage and trust tradeoffs.

## Node software and peer network

A node is the executable that validates, stores, and communicates according to the protocol. A validator is a node with a role in consensus. An RPC provider serves client requests and may or may not validate or participate in consensus. The design must not imply that a public RPC endpoint is itself the chain.

The peer-to-peer layer must support peer discovery and connection, authentication of protocol identities, transaction and block propagation, synchronization, timeouts, backpressure, peer limits, and abuse handling. It must continue to make progress through ordinary packet loss and node restarts. It also needs defenses against connection exhaustion, spam, oversized messages, eclipse attempts, malformed data, and peers that advertise invalid blocks.

The JSON-RPC or equivalent application API should be separated from validator secrets and consensus controls. Public endpoints need rate limits, request-size limits, authentication where appropriate, monitoring, and a clear policy for data retention. A client should be able to verify important claims from chain data instead of trusting one API operator.

## Wallets, developer access, and user-facing services

At minimum, users and operators need:

- a wallet or reference signer with safe key creation, backup, restore, address display, and transaction confirmation;
- a command-line tool for node operators, genesis setup, queries, and diagnostics;
- a stable client API and maintained SDKs for supported languages;
- a block explorer that displays blocks, transactions, accounts, and finality status;
- test-network faucet and clear developer documentation;
- public status, version, upgrade, and incident information.

Wallet UX is part of protocol security. It must show the destination, amount, fee, network, and operation clearly, and protect against signing for the wrong chain or an ambiguous transaction. An explorer is a convenience; a user should not have to trust it as the source of consensus truth.

## Economics and governance

The protocol must account for who pays to use it, who earns fees or rewards, how validator participation is funded, and how spam is made costly. If using proof of stake, define validator admission, delegation if any, rewards, penalties, lockup and unbonding, slashing evidence, and the behavior of a validator that goes offline. If using proof of work, define the issuance and difficulty rules and evaluate the mining security budget.

Governance covers protocol upgrades and parameter changes. It needs proposal eligibility, decision thresholds, voting period, notice, activation height, software release process, rollback or emergency procedure, and a transparent record. Governance must not be a hidden administrative key that can silently rewrite balances or seize accounts.

Token allocation and fundraising decisions should follow a credible protocol and market design. A token is not required to demonstrate a state machine or devnet. Avoid using speculative token value as a substitute for a clear user need, security model, or working application.

## What a “working chain” should mean

Use explicit milestone names so a local demo is not mistaken for a launch:

1. **Local prototype:** one process creates and validates blocks; transactions cause deterministic state changes; restart recovers the same state.
2. **Multi-node devnet:** independent nodes exchange transactions and blocks, agree on one history, recover after restart, and expose query APIs.
3. **Fault-tested testnet:** nodes are run by separate operators; tests cover partitions, delayed messages, crashes, validator changes, malformed traffic, state divergence, and software upgrades.
4. **Public beta:** documented onboarding, wallets, explorers, node releases, monitoring, support, and a sustained operating period under real external use.
5. **Production launch:** independent protocol and implementation reviews, closed critical findings, tested recovery and incident response, mature key custody, reproducible releases, legal and economic review, and explicit operational ownership.

“100% secure” is not a testable launch criterion. A more responsible gate is a published threat model, evidence from adversarial testing, independent review, and a maintained response process for new vulnerabilities.

## Recommended order for this project

This is the conventional chain baseline before revisiting PQC-specific choices.

1. **Write the product and threat statement.** Name the first user, the action they need to perform, why a chain is needed, what is public, what is private, and which parties may censor, collude, or disappear.
2. **Choose the launch model.** Decide whether the first chain is a permissioned BFT devnet with a later public-network plan, or a public network from the beginning. Do not blur these claims.
3. **Select a mature framework.** Compare a modular application-chain stack with an EVM-compatible stack against the first use case, developer distribution, upgrade model, runtime requirements, operational burden, and crypto migration constraints. Prefer reuse over writing consensus, P2P, storage, and VM from scratch.
4. **Stage the product path.** Build the transparent public EVM path first. The same-chain shielded domain and PQC-VOID asset follow as a later release with their proof, metadata, fee, eligibility, and one-way exit rules specified and reviewed.
5. **Deliver a repeatable multi-validator devnet.** Publish build instructions, genesis creation, validator setup, wallet, faucet, explorer, and a demo transaction. Demonstrate restarts and an agreed upgrade on clean machines.
6. **Measure and attack the system.** Track block time, finality, transaction throughput, state growth, sync time, validator bandwidth, and query reliability on named hardware. Run failure, abuse, property-based, fuzz, and upgrade tests; then get external protocol review.
7. **Use network evidence to finalize economics and mainnet operations.** Refine validator participation, fees and rewards, governance, support, incident response, legal structure, and token distribution from testnet measurements and user requirements.

For a privacy-focused lane, the first public chain is only the base. Encrypting peer traffic does not hide transactions that are published on-chain. A private system needs its own state model, proof and verification design, data-availability and recovery plan, metadata analysis, and user key lifecycle. It should be a separately gated phase.

## Research references

- [Bitcoin Developer Guide: Block Chain](https://developer.bitcoin.org/devguide/block_chain.html) — block linking, node validation, and cumulative-work chain selection.
- [Bitcoin Developer Guide: Transactions](https://developer.bitcoin.org/devguide/transactions.html) — transaction structure and UTXO spending model.
- [Bitcoin Developer Guide: P2P Network](https://developer.bitcoin.org/devguide/p2p_network.html) — peer messages and node-to-node data flow.
- [Ethereum.org: Nodes and clients](https://ethereum.org/en/developers/docs/nodes-and-clients/) — node roles, client diversity, and execution/consensus architecture.
- [Ethereum.org: Proof-of-stake](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/) — validator roles, attestations, and finality in Ethereum's PoS design.
- [CometBFT introduction](https://docs.cosmos.network/cometbft/latest/docs/introduction/intro.md) — BFT state-machine replication and the boundary between consensus infrastructure and an application.

These sources document real systems and useful design patterns. Their parameters and security assumptions are specific to those systems; they are not interchangeable recipes for this chain.
