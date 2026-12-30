# DAL incentive design

**Status:** provisional design recommendation for founder review. The founder's direction is for DAL/archive nodes to retain the complete ledger history and improve regional access. No reward amount, token emission, storage proof, or operator policy has been finalized.

The founder proposed a small, fixed retention reward for an initial set of up to **50 funded DAL slots**, with actual usage fees as the main earnings opportunity. This is a planning target to evaluate, not a settled count or payout promise.

## First separate two jobs

“Data availability” and “historical retrievability” are related but different jobs. Current-block availability means validators and other nodes can get the data needed to verify a proposed block before finalization. Historical retrievability means operators keep old ledger data available for sync and queries after finalization. Ethereum’s docs make this distinction explicitly; its archive nodes are useful for historical queries, while ordinary nodes can operate without retaining every historical state. [Ethereum data availability](https://ethereum.org/developers/docs/data-availability/), [Ethereum archive nodes](https://ethereum.org/developers/docs/nodes-and-clients/archive-nodes/).

For this design, a DAL/archive node is currently intended to keep the full ledger history. Validators should receive and verify the current proposal through the peer-to-peer consensus path and maintain the current execution state needed for deterministic validation. A validator should not have to fetch each proposal from one chosen archive/DAL. If the chain later makes a distinct provider responsible for current-block availability, define and reward that as a separate protocol role.

Celestia is a useful example of the distinction: light-node sampling is used to check current block availability, while archival providers keep older data retrievable. Its exact architecture is not a drop-in design for this chain. [Celestia data availability](https://docs.celestia.org/learn/celestia-101/data-availability/), [Celestia retrievability](https://docs.celestia.org/learn/celestia-101/retrievability/).

## Assessment of the two proposals

### 1. Pay the DAL that served the block

This resembles a CDN and could help reward useful regional service. It has a good fit for **user-requested history and sync traffic**: the requester can pay a retrieval fee and the provider can return verifiable data.

It is a poor default for block-finalization rewards. Historical DAL service is not necessarily needed to finalize a block. Making consensus depend on a selected DAL could add latency, create a provider bottleneck, and let outages or censorship by that provider interfere with block production. “Most used” also needs authenticated measurement: a provider could fabricate requests, and popular regions could absorb rewards while less-covered regions go unrewarded.

### 2. Pay every DAL equally for every finalized block

This gives an easy-to-understand baseline for keeping history, but payment grows with the number of registered nodes if the per-node amount is fixed. That creates an inflation/cost problem and a Sybil incentive to register duplicate nodes. If instead the total pool is fixed, each additional provider dilutes everyone else's reward. Equal payments also treat a well-replicated region the same as an underserved region and pay operators that cannot actually serve data unless eligibility is verified.

A public state or ledger hash alone is not enough: it commits to data but does not prove a node still holds the historical bytes. Ethereum describes historical retrievability as a separate service from current block availability. Any payment for storage needs a verifiable service condition. [Ethereum data availability and retrievability](https://ethereum.org/developers/docs/data-availability/).

## Pay for retention separately from bandwidth

The founder clarified that DALs should earn for maintaining verified full history even when a particular record is rarely requested. Bandwidth and retrieval work should be charged to actual users. These are two distinct services and should have two distinct payment paths:

- **Retention retainer:** epoch-based compensation for keeping the required full-history replica available, regardless of request volume. Base the eligible storage workload on verified bytes retained over time and the funded replica/region slots, not on the count of requests.
- **Retrieval fee:** a requester pays the DAL that actually serves a query, sync range, or bootstrap package. This covers bandwidth and request-specific work.

To fund the retention retainer as the ledger grows, the strongest candidate is a protocol **archive-reserve fee** charged when new data is committed. The fee could scale with bytes added and the network’s target replica count, then accumulate in a reserve that pays qualified DAL slots over time. This is separate from the execution fee and from any contract-storage charge. Exact fee units, pricing horizon, and adjustment mechanism need storage-cost modeling; no rate is set yet.

At launch, a finite preallocated treasury reserve can seed the archive reserve because fee income will initially be low. Transaction archive fees can replenish it as usage grows. Capped issuance is a last-resort bootstrap source and must be included in the token supply/inflation plan. If low usage means the reserve cannot cover the required replicas, the network must reduce the funded-slot count, find another explicitly approved funding source, or revise its retention promise; it should not silently promise perpetual storage without funding.

## Where the reward pool can come from

There are four possible funding sources, with different tradeoffs:

1. **A preallocated treasury reserve:** dedicate a disclosed portion of the launch treasury to DAL rewards for a fixed runway. This does not add tokens beyond the allocation if the supply is already minted, but it spends treasury tokens that could fund other work.
2. **A share of transaction fees:** route a defined fraction of fees to archive service. This scales with usage and does not require new issuance, but can be too small or volatile early on.
3. **A capped issuance schedule:** mint a predeclared amount for storage rewards, with a maximum and end/decay rule in tokenomics. This can bootstrap the network, but it dilutes holders and must be counted as inflation.
4. **Paid archive service:** applications, wallets, explorers, or users pay for retrieval, historical queries, and bootstrap/snapshot service. This ties payment to demand but does not guarantee enough revenue for minimum network-wide redundancy.

Filecoin is an example of protocol rewards tied to proven storage power, and it also has storage deals with provider collateral. Arweave documents storage rewards funded through upload pricing, with fees split between miners and an endowment; it explicitly distinguishes storage rewards from bandwidth service. These are useful economic patterns, not mechanisms to copy without adapting to our full-history requirement. [Filecoin built-in actors](https://docs.filecoin.io/reference/built-in-actors), [Arweave development overview](https://docs.arweave.org/developers/development).

For an early network, the provisional funding order is: seed a disclosed archive reserve from treasury; replenish it through an archive fee on data added; use capped new issuance only if the reserve and archive fees cannot sustain the minimum required replicas. Retrieval fees pay for the actual serving work and bandwidth. The tokenomics must show the reserve, fee split, issuance ceiling, and end/decay conditions before any reward promise is made.

## Provisional recommendation: funded slots plus retrieval fees

Use two separate reward streams:

1. **Verified archive-maintenance pool:** allocate a fixed, explicit retention budget per epoch to a bounded set of funded full-history service slots. Define how many copies and regions the network needs, and select eligible providers for those slots through a transparent rule. A node can be eligible to serve but is not automatically entitled to a subsidy. Seed the archive reserve with finite treasury funds, replenish it through a fee on data added, and use capped issuance only if needed to meet the minimum redundancy target. Do not mint an unbounded fixed amount per DAL or per block.
2. **On-demand retrieval fees:** charge applications or users for history queries, bootstrap/sync service, or other metered archive work. Pay the provider that returned the requested data after the client can verify it against the chain’s committed data. This fee pays actual bandwidth/service and remains separate from the retention retainer and validator block rewards.

The maintenance pool should pay for **verified storage and coverage**, not raw request counts. Eligibility should require operator registration, declared service regions/capacity, and repeated unpredictable retrieval challenges over old as well as recent data. Fund only the number of replicas and regional service slots needed for the current redundancy target. If more eligible providers apply than there are funded slots, use a transparent rotation or selection rule; the others can still serve clients and earn retrieval fees, but do not receive the epoch subsidy. Increase the number of slots only when measured coverage, demand, or failure risk shows the network needs them and the budget can sustain them.

### Proposed initial 50-slot policy

- Treat 50 as the initial maximum number of subsidized full-history slots, not the maximum number of DALs that may run.
- Do not automatically award the slots to the first 50 sign-ups. First-come registration is vulnerable to Sybil accounts and can leave regional coverage concentrated. Select eligible operators against published regional and independence requirements, then use a transparent rotation/waitlist for qualified overflow.
- Pay a modest fixed retention amount per filled slot per epoch, conditional on successful storage challenges and availability checks. Missing the checks pauses or removes that slot's payout; the exact remedy and appeal window remain to be designed.
- Let all other DALs operate permissionlessly and earn from retrieval/service fees. They can enter the funded pool when a slot opens or when a measured expansion is approved.
- Set the token amount only after estimating ledger growth, bytes per full copy, storage/egress cost, number of independent operators and regions, and reserve runway. A reward too small to offset any meaningful operating cost may not retain providers over time; “small” should mean a bounded contribution, not a promise of costless storage.
- Review the 50-slot target after testnet measurements. It is not a forever cap and should change only through a documented, budget-backed rule.

If each filled slot receives `r` tokens per epoch, the maximum base payout is `50 × r` tokens per epoch. This prevents provider growth beyond 50 funded slots from diluting the base amount. It does not guarantee the reward's market value or that 50 copies cover every region; those are separate economics and coverage questions.

For a fixed total pool `B` shared equally among `N` providers, each receives `B/N`; the per-provider reward falls as eligible providers increase. Keeping a fixed per-provider reward `r` requires total spend of `N × r`, which grows with provider count. The proposed funded-slot model makes this tradeoff explicit by setting a maximum budget and number of retention slots, while leaving self-funded nodes and usage-based earnings open.

Eligibility should also account for successful challenges, uptime, response quality, and a planned coverage score. Use per-operator and per-region caps so one entity cannot capture the pool by creating many node identities. Distinguishing independent operators is difficult in a permissionless network; collateral alone does not prove that two nodes are controlled independently. Exact identity/anti-Sybil controls, deposits, penalties, and appeals still need design.

Do not pay every archive node the same amount automatically. Start with a bounded pool and a target number of funded full-copy service slots, assigned across required regions. Pay each slot only while its provider passes the service checks; reassign a failed slot. Keep any remaining budget in treasury or roll it forward instead of splitting it across unlimited identities. A retrieval fee can reward real demand without making block finality depend on the node serving the request.

## Optional DCL delivery network

Keep **Data Channel Layer (DCL)** software as a planned optional upgrade path for moving data quickly to users and applications. “DCL” is a project term, not yet a defined protocol component. It is not a v1 dependency and must stay outside consensus. Prototype a distributed transport/service plane with independent relays and optional caches when the baseline exists; activate it only if benchmarks show a useful improvement.

- A **relay DCL** forwards a request and response but does not promise durable storage.
- A **cache DCL** temporarily or selectively stores data it expects to serve, but does not have to keep the complete ledger.
- A **full-history DAL** remains responsible for the required complete archive copy and the retention checks described above.

DCLs can route content from DALs or other sources to clients. A nearby cache may reduce latency for repeated historical reads or bootstrap data; a pass-through relay adds a hop and may be slower. Benchmark both against direct DAL and peer-to-peer paths before enabling the upgrade. They must not be authoritative: clients verify returned chunks against chain commitments or authenticated indexes, and can try another DCL or query a DAL directly. DCL availability must not be a prerequisite for block finalization. Keep live consensus traffic on direct peer-to-peer paths unless a separately measured propagation optimization proves worthwhile.

### DCL payment and tokenomics

- If DCLs are retained, make actual, verified delivery the main earning path. A user or application pays based on the service delivered (for example, authenticated bytes or a completed data range), and the provider or providers that served it receive the fee.
- Use signed request/response receipts and end-to-end content verification. Do not pay based on provider-reported traffic counters alone. Prevent operators from manufacturing billable demand among identities they control.
- Batch or aggregate small payments (such as through payment channels or periodic settlement) so the on-chain settlement cost does not exceed the delivery fee.
- If a request passes through several DCLs, define a transparent route receipt and fee split. Avoid paying every hop unless it measurably contributed to the delivery.
- Keep DCL bandwidth/service fees separate from the DAL archive-retention reserve and validator rewards. A DCL that also earns a funded DAL slot must satisfy the separate full-history requirements for that slot.
- Do not promise a permanent fixed DCL reward merely for registering. If launch testing shows a region lacks enough ready capacity before traffic exists, consider a small, capped, time-limited standby payment for measured capacity and uptime, with an explicit treasury budget and sunset date. If benchmarks show no meaningful benefit, do not deploy the service or allocate a reward pool to it.

Transport encryption protects content in transit but does not automatically hide who requested which data, when, or through which route. DCL threat modeling must include timing, IP-level, and access-pattern metadata, especially for shielded-domain users. Privacy claims need to reflect those limits.

### Security and integration boundary

DCLs can be fully integrated into client software and service APIs without becoming trusted authorities. Wallets, SDKs, RPC clients, explorers, and applications can use them for retrieval, while retaining alternate routes to another DCL or a DAL. Validators keep their consensus peer-to-peer path and verify proposals independently.

The goal is not to trust a DCL but to make its responses independently checkable:

- Bind each response to a finalized block/header and the exact requested range or object.
- Include a Merkle proof or another authenticated proof back to a commitment validators finalized. If a response type has no proof format, treat it as convenience data and cross-check it; do not present it as trustless.
- Verify data and proofs in the client before accepting the response or authorizing payment. Reject invalid, stale, wrong-range, or wrong-chain responses.
- Keep retries and fallback routes. A proof can expose tampering, but it cannot force a relay to answer, prevent censorship, or guarantee low latency.
- Use encrypted transport and end-to-end encryption where content confidentiality is required. Transport encryption alone does not prevent the DCL operator from seeing data it handles or from observing access metadata.
- For shielded users, assess IP, timing, request-size, and route-correlation leaks. Multiple DCLs reduce reliance on one operator but do not by themselves provide anonymity.
- Do not route consensus-critical block delivery through a single DCL. If DCLs assist with live propagation, they remain optional accelerators with validator-to-validator fallback.

This pattern is consistent with the general approach in data-availability systems: clients verify data shares against commitments, while availability still depends on network assumptions and access to honest peers. Celestia documents Merkle-proof checks and also names assumptions such as reaching an honest bridge node; proofs improve integrity but do not remove availability assumptions. [Celestia data-availability FAQ](https://docs.celestia.org/learn/celestia-101/data-availability-faq/), [Celestia DA design](https://docs.celestia.org/learn/celestia-101/data-availability/).

## Tokenomics ledger for node roles

| Role | What earns payment | Primary payment source | What the payment must not imply |
| --- | --- | --- | --- |
| Validator | Consensus participation and protocol duties | Validator fee share and separately budgeted validator rewards | That the validator stores every historical record |
| Full-history DAL | Verified retention, required replica/region slot, and availability checks | Archive reserve seeded by treasury and replenished by data-added archive fees; capped issuance only if approved | That a ledger hash alone proves storage, or that the node is used for every block |
| DCL relay/cache | Verified data delivery or specifically approved standby capacity | Requester/application-paid delivery fees; optional capped bootstrap budget | That the DCL is authoritative, a validator, or a full archive |

This makes the cost paths visible: **new data pays toward long-term retention; data requests pay delivery bandwidth; consensus fees/rewards pay validators.** Any transfer between these budgets needs an explicit tokenomics rule rather than an implied shared reward pot.

## Proof and enforcement requirements

- Commit the canonical historical data in block headers or another explicitly defined authenticated structure so clients can verify returned chunks.
- Define what “full history” includes: block headers, transactions, receipts/events, and whether indexes or every historical state version are required.
- Require unpredictable challenges for historical ranges, not only provider-supplied recent samples. Verify responses against commitments and record failures.
- Treat spot challenges as evidence about sampled data, not mathematical proof that every byte is continuously held. A stronger proof-of-retrievability design needs cryptographic review and a defined adversary model.
- Use multiple independent providers and regions for critical history. Define repair and reassignment when an operator fails a challenge or disappears.
- Prevent fake demand from earning service fees: bind requests to authenticated clients or protocol service jobs, impose rate limits, and avoid rewarding self-generated traffic.
- Publish the reward formula and epoch accounting so operators can estimate costs and users can audit payouts.

## Questions to resolve before implementation

1. Is the paid service only historical retrieval, or should DALs also serve snapshots and bootstrap packages?
2. Does “complete ledger” mean all block data only, or all historical state versions and indexes too?
3. Will every DAL store one complete copy, or will a later version use erasure-coded copies? The current direction is full copies; changing this alters guarantees and incentives.
4. What minimum number of independent providers and regions must retain each history range?
5. What cryptographic storage/retrievability proof is practical for this data format and PQ security profile?
6. Can 50 funded full-history slots meet the initial independent-operator and region targets at the expected ledger growth rate? What bounded epoch budget, per-slot reward, treasury reserve, archive fee, and issuance ceiling can token economics sustain, and how does the subsidy phase down?
7. What operator identity, stake/deposit, challenge-failure, slashing, appeal, and recovery rules are proportionate?

## Recommendation summary

Keep validator compensation for consensus work. Evaluate an initial target of up to 50 funded full-history slots, each receiving a small fixed epoch retainer from an archive reserve seeded by finite treasury funds and replenished by a fee on data added; use only explicitly capped issuance if needed. The retainer pays for keeping required replicas and regional coverage available during low-traffic periods. Pay retrieval bandwidth from actual user/application fees, which should be the primary DAL earnings opportunity. Use authenticated availability checks and anti-Sybil limits. Do not route validator finalization through the most popular DAL, and do not reward every node merely because it registered. This remains a proposal pending storage-cost, coverage, and token-budget modeling.
