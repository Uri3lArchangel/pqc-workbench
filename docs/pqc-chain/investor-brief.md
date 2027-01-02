# PQC Chain investor brief

**Stage:** research-stage chain with a working ten-validator localhost integration. **Near-term target:** harden the local testnet foundation and publish a developer testnet plan by mid-January 2027, subject to funding and specialist availability.

## Investment thesis

PQC Chain is a proposed smart-contract network for developers who want a measured migration path toward post-quantum cryptography. The current code is a Go ledger and CometBFT integration spike using ML-DSA-65 transaction authorization; EVM execution is not implemented. The public chain comes first. A shielded transaction domain and its separate PQC-VOID asset are later design work, not current functionality.

The project is designed to make post-quantum migration measurable at protocol level: transaction authorization, validator operation, client proofs, state growth, and future algorithm transitions. Its proposed differentiation combines familiar Solidity-compatible development (a future milestone), versioned cryptographic migration, a public-to-shielded product path, and research into native verifiable randomness. None of the latter three are complete chain-wide features today.

## Why applications could use it

- **Lower adoption friction (planned):** Solidity and familiar EVM tools are the intended contract path, but EVM execution has not been implemented.
- **Security migration path:** the design accounts for post-quantum signatures and staged algorithm upgrades across more than wallet keys alone.
- **Multiple application types:** transparent apps can use the public domain first; a later shielded domain can support use cases that need transaction confidentiality.
- **Protocol services:** native randomness research and separate compute, archive, and retrieval fees could support games, digital assets, payment experiments, and data services.
- **Ecosystem growth loop:** developer onboarding, grants, usable contracts, and repeat transactions create a path from testnet activity to fee-paying mainnet use.

The adoption thesis is that familiar developer tooling and repeat-use applications could attract transactions over time. Games, digital-asset activity, payment experiments, and later shielded transactions are hypotheses, not validated demand. Contract compute, archive retention, retrieval, and a future randomness service are proposed usage-linked services. A public devnet would track active developers, returning wallets, deployed contracts, transaction mix, and service demand before any volume claim is made.

## Architecture and product path

The current network integration uses CometBFT v0.40.1 with ten equal-power local validators. A fresh V2 run passed one signed transfer, a supervised validator restart, and replay verification of all ten stores across twenty processes on one host. Its expected commit threshold is seven votes; four unavailable validators would stop finality. This is an integration spike, not an independently operated or geographically distributed testnet. The [consensus design](consensus-design.md) details admission, rotation, recovery, and PQ signature gates.

The intended validator signature candidate is NIST ML-DSA-65. Current Cosmos documentation describes validator-key support, while identifying 3,309-byte signatures, EVM account-signature limitations, and IBC light-client/relayer compatibility work. The user transaction path must be separately designed so post-quantum validator keys do not leave default secp256k1 EVM authorization as an unaddressed gap. [CometBFT](https://github.com/cometbft/cometbft/blob/main/spec/README.md), [Cosmos EVM](https://docs.cosmos.network/evm/latest/documentation/overview), and [Cosmos post-quantum key guidance](https://docs.cosmos.network/sdk/next/keys/post-quantum-keys) inform the baseline.

For contract randomness, the proposal is to freeze a transaction batch, generate and verify a common entropy-backed beacon, then expose it synchronously during EVM execution. This avoids an app-level fulfillment callback and adds a protocol phase. The multi-site QRNG pilot, quantum-lab partnership, and anti-withholding beacon construction are proposed research work, not existing chain functionality. NIST's entanglement-based CURBy project is a physical-randomness precedent with a daily public cadence, not a per-block implementation.

The product path is:

1. **Local testnet foundation:** harden the current ten-validator localhost integration, add adversarial/recovery coverage, and document reproducible runs. Mid-January 2027 is a planning target, dependent on funding and specialist availability.
2. **Public devnet:** only after multi-machine operation is tested; add independent validator operators, developer onboarding, faucet, contract examples after EVM work, monitoring, and published benchmarks.
3. **Mainnet:** proceed only after sustained devnet evidence, independent security reviews, key/incident operations, economic and legal readiness.
4. **Shielded domain:** add the private transaction path and launch PQC-VOID later, after proof, metadata, recovery, and fee reviews.

## Current proof of work

- Browser-local cryptographic demo using ML-KEM-768, HKDF-SHA-256, AES-256-GCM, and ML-DSA-65.
- [Local chain code prototype](https://github.com/Uri3lArchangel/pqc-chain): ML-DSA-65-authorized public transfers, deterministic state/block commitments, V2 account inclusion/non-inclusion proofs, durable binary block records, and a CometBFT ten-validator localhost integration. The latest recorded run used twenty local processes on one host and passed transfer, supervised restart, and replay checks. It has no EVM execution, public network, or independent security review.
- PQC Workbench, a separate open-source migration-planning project and heuristic crypto inventory.
- Published design work for the proposed chain, ten-validator consensus model, two-asset token plan, and randomness research.

The browser message demo and Workbench show adjacent engineering direction. The local integration demonstrates a replicated transfer path on one host, but it is not a public or geographically distributed testnet and does not establish customer deployments, production security, or certification.

## Funding proposal

**Target: US$600,000 for 12 months**, pursued through research grants and a milestone-based technical pre-seed. This planning estimate supports a lean engineering team, independent reviews, ten-validator development, and a modest randomness pilot. It is an estimate rather than a vendor quote or priced investment offer.

| Use of funds | Target |
| --- | ---: |
| Protocol, EVM, and post-quantum engineering | $300,000 |
| Independent consensus, cryptography, and security review | $90,000 |
| Entropy/randomness prototype and lab or QRNG access | $60,000 |
| Local testnet, public devnet infrastructure, and validator operations | $55,000 |
| Legal, entity, IP, and operating setup | $35,000 |
| Delivery contingency and grant administration | $60,000 |
| **Total** | **$600,000** |

Funded deliverables: a local testnet and implementation baseline; a public ten-validator devnet; measured EVM/PQ performance and validator recovery; randomness research with hardware/lab partners; independent protocol and implementation reviews; and a mainnet readiness recommendation. A mainnet launch is not promised within this first funding period.

## Token model

PQC is proposed as the public-chain fee, validator-security, and chain-wide governance asset. The provisional model uses a 1 billion maximum supply: 25% validator/security reserve, 20% ecosystem grants, 15% community distribution, 15% treasury/operations, 10% creator, 5% future core contributors, and 10% full-history archive reserve. These are planning inputs for discussion, not issued terms.

PQC-VOID is proposed as a separate fee and governance asset for the later shielded domain, with a selective distribution based on publicly defined ecosystem metrics and a one-way route to public PQC. The [token design](token-design.md) describes these roles and the staged launch. Asset price and returns are not guaranteed.

Compute, persistent state, archive bytes, and retrieval have separate fee paths. Archive-data fees support a reserve for up to 50 funded full-history DAL slots; requesters pay separately for retrieval. DCL relays/caches are a later upgrade if verified delivery tests show a measurable benefit.

## Founder and partners

Babatunde Omole-Ohonsi is the solo founder leading the PQC Chain proposal. PQC Workbench is a separate project and adjacent evidence of ongoing PQC engineering work; it is not a component of the chain.

- Workbench demo: https://pqc-workbench.vercel.app/
- Workbench source: https://github.com/Uri3lArchangel/pqc-workbench

The project seeks BFT and post-quantum cryptography reviewers, EVM engineers, quantum-randomness laboratory partners, ten independent devnet operators, and application teams for developer testing. No validator seat or token allocation is being sold through this proposal.
