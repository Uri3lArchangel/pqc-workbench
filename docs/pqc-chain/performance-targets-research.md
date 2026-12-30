# Performance and resource target research

**Status:** provisional v1 engineering gates for testnet benchmarking. These figures define measurements for the ten-validator network and are not current capabilities.

## What public chain data says

| Reference | Reported observation | How to use it |
| --- | --- | --- |
| Ethereum L1 | A recent comparative report measured about 21 TPS in October 2026, with 12-second block intervals and roughly 13-minute finality. | Useful baseline for a broadly used smart-contract L1. Do not treat its slower finality as a target. |
| Solana L1 | Solana averaged about 1,786 non-vote TPS in Q3 2026. Non-vote means user-facing transactions after excluding consensus votes. Its official validator guide recommends 12 CPU cores and 256 GB RAM, plus separate high-performance ledger and accounts disks. | A high-throughput and high-validator-resource reference. Its workload, implementation, and hardware differ from ours. |
| BNB Smart Chain | The same October 2026 comparison measured about 119 TPS. | A mid-range live throughput reference. |
| Sui L1 | A one-day public dashboard snapshot showed about 169 TPS. Sui’s own docs report a 200,000 TPS controlled benchmark and about 0.5-second consensus commit, while explicitly saying the benchmark is not a production metric. | Shows why live traffic, controlled benchmarks, and theoretical maximums must be reported separately. |

Sources: [BlackRock’s October 2026 chain comparison](https://www.blackrock.com/us/individual/literature/whitepaper/smart-contract-blockchains.pdf#page=15), [Bitwise’s Q3 2026 Solana network report](https://s3.us-east-1.amazonaws.com/static.bitwiseinvestments.com/Research/Bitwise-Staking-Report-Q4-2026.pdf#page=28), [Solana validator requirements](https://beta.docs.solanalabs.com/operations/requirements), [Sui consensus and benchmark documentation](https://docs.sui.io/develop/sui-architecture/consensus), and [Chainspect’s live-data dashboard](https://chainspect.app/dashboard?range-cm=day).

These figures are not a direct contest. TPS depends on what counts as a transaction, whether failed operations and votes are included, the work in each transaction, hardware, and finality rules. Sui’s documented controlled result and Solana’s observed user throughput are different kinds of evidence. A benchmark must describe all of those conditions.

## Our current workload changes the comparison

The current candidate ML-DSA-65 signature is 3,309 bytes. The [IETF RFC 9958 comparison table](https://www.rfc-editor.org/rfc/rfc9958.html#section-12) lists that size. If every top-level transaction carried one such signature, the signature component alone would be:

| Signed transactions per second | Signature bytes per day | Signature bytes per year, per complete archive copy |
| ---: | ---: | ---: |
| 100 | 28.6 GB | 10.4 TB |
| 250 | 71.5 GB | 26.1 TB |
| 1,000 | 285.9 GB | 104.4 TB |

These are decimal-unit arithmetic estimates. They omit transaction fields, block headers, contract data, receipts, indexes, private proofs, and replication overhead. If seven DAL nodes each keep a complete copy, 250 such TPS implies about 183 TB/year of signature bytes across those seven copies alone. Compression should not be counted on to reduce signature bytes significantly.

This means “light” should describe the **validator role**, which can prune old block history and use verified snapshots. A DAL node required to keep the complete ledger is intentionally storage-heavy. Raising TPS raises archive requirements unless the transaction format, signature profile, data retention model, or replication policy changes.

## Accepted provisional planning gates

These numbers aim above the observed throughput of Ethereum and BNB Smart Chain, below Solana’s recent observed throughput for the initial mixed-workload gate, and keep a more aggressive public-transfer stretch target. They are not predictions.

### Network and hardware profile

- Ten active BFT validators, distributed across at least three independent geographic regions, assuming that architecture remains selected.
- Validator evaluation machine: 8 vCPU, 32 GiB RAM, 1 TB NVMe, symmetric 1 Gbit/s networking, no GPU. This is a target profile to test, not an assertion that it is sufficient.
- Validator storage target: at most 1 TB of active state, snapshots, and recent consensus data after pruning. Full-history DAL storage is reported separately and is not subject to that cap.
- Run one 60-minute steady-state test and one 24-hour soak test. Separately test one, two, and three unavailable validators and four-node loss; do not mix the degraded runs into the headline TPS figure.

### Throughput and latency gates

| Gate | Proposed pass target |
| --- | --- |
| Mixed production-shaped workload | 250 successful finalized top-level user transactions/second sustained for 60 minutes. Test mix: 60% public transfers, 25% fixed-profile smart-contract calls, 10% shielded transfers, and 5% `SC-XP` exits. |
| Public-transfer stress | 1,000 successful finalized simple public transfers/second for 60 minutes on the same validator profile. This is a stretch target, not the mixed-workload claim. |
| Shielded lane stress | 50 successful finalized shielded transfers/second in a separate test, and the 10% share in the mixed test. Exact proof parameters must be fixed before the result counts. |
| Finality | p95 submit-to-finality at or below 2 seconds and p99 at or below 5 seconds in normal operation. Measure proof-generation time separately from network finality. |

Count one finalized protocol transaction as one TPS. Exclude validator votes, retries, failed transactions, and contract-internal instructions. Report failures and retries separately. Fix contract bytecode, state size, signature type, proof circuit/parameters, payload size, hardware, validator geography, and client arrival pattern in every published run.

## Limits we should not set yet

- A maximum transaction or block byte limit should be derived after choosing the canonical encoding and shielded proof system. The target must accommodate realistic proof and contract payloads while bounding validator bandwidth and storage growth.
- Do not use the Sui 200,000 TPS controlled result, any theoretical TPS field, or a simple-transfer-only stress run as our whole-chain speed claim.
- Do not lower signature security solely to hit TPS. Compare standardized algorithm sizes, actual verification throughput, and security requirements together.
- Do not claim the 8-vCPU/32-GiB target, 250 mixed TPS, or 1,000 public TPS until the ten-validator benchmark demonstrates them with repeatable logs and named software versions.

## Decision record

The provisional gates are **250 mixed finalized TPS and 2-second p95 finality**, with **1,000 simple public finalized TPS as a stretch gate**. Keep the ten-validator resource profile separate from the full-history DAL storage profile. Revisit them after selecting the consensus/runtime, ML-DSA parameter set, and zero-knowledge proof system, since those choices determine the real CPU, bandwidth, and ledger footprint.
