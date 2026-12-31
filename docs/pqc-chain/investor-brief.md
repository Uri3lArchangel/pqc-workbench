# PQC Chain investor brief

**Stage:** research plus a runnable single-process local ledger prototype. **Near-term target:** begin a ten-validator local testnet by mid-January 2027, subject to funding and specialist availability.

## Investment thesis

PQC Chain is a proposed EVM-style network built for applications that want familiar smart-contract tooling and a planned path to post-quantum security across accounts, validators, channels, and upgrades. The public chain comes first. A shielded domain and its separate PQC-VOID asset follow after the privacy and proof design is ready.

The project is designed to turn post-quantum migration into a developer-accessible chain feature: teams can deploy contracts, transfer test assets, and integrate services while the network measures larger signatures, validator operation, state growth, and migration costs. Its proposed differentiation combines EVM developer access, chain-wide cryptographic agility, a public-to-shielded product path, and research into native verifiable randomness.

## Why applications could use it

- **Lower adoption friction:** Solidity and familiar EVM tools give dApp developers a practical way to test the chain.
- **Security migration path:** the design accounts for post-quantum signatures and staged algorithm upgrades across more than wallet keys alone.
- **Multiple application types:** transparent apps can use the public domain first; a later shielded domain can support use cases that need transaction confidentiality.
- **Protocol services:** native randomness research and separate compute, archive, and retrieval fees could support games, digital assets, payment experiments, and data services.
- **Ecosystem growth loop:** developer onboarding, grants, usable contracts, and repeat transactions create a path from testnet activity to fee-paying mainnet use.

The volume thesis connects familiar EVM onboarding with applications that generate repeat interactions: game rounds, digital-asset activity, payment experiments, and later shielded transactions. Contract compute, archive retention, retrieval, and a future randomness service create additional usage-linked demand. The devnet will track active developers, returning wallets, deployed contracts, transaction mix, and service demand as these routes are built.

## Architecture and product path

The current consensus baseline is an established CometBFT-style BFT engine with an EVM application. It remains a candidate pending a pinned-version compatibility spike. With ten equal-power validators, the baseline requires seven votes to commit; up to three Byzantine validators fit the less-than-one-third fault assumption. Three unavailable validators leave seven votes; four leave six and stop finality. The [consensus design](consensus-design.md) details admission, rotation, recovery, and PQ signature gates.

The intended validator signature candidate is NIST ML-DSA-65. Current Cosmos documentation describes validator-key support, while identifying 3,309-byte signatures, EVM account-signature limitations, and IBC light-client/relayer compatibility work. The user transaction path must be separately designed so post-quantum validator keys do not leave default secp256k1 EVM authorization as an unaddressed gap. [CometBFT](https://github.com/cometbft/cometbft/blob/main/spec/README.md), [Cosmos EVM](https://docs.cosmos.network/evm/latest/documentation/overview), and [Cosmos post-quantum key guidance](https://docs.cosmos.network/sdk/next/keys/post-quantum-keys) inform the baseline.

For contract randomness, the proposal is to freeze a transaction batch, generate and verify a common entropy-backed beacon, then expose it synchronously during EVM execution. This avoids an app-level fulfillment callback and adds a protocol phase. The multi-site QRNG pilot, quantum-lab partnership, and anti-withholding beacon construction are proposed research work, not existing chain functionality. NIST's entanglement-based CURBy project is a physical-randomness precedent with a daily public cadence, not a per-block implementation.

The product path is:

1. **Local testnet:** locally run chain and ten-validator rehearsal with test assets. Target: mid-January 2027, dependent on funding and team availability.
2. **Public devnet:** ten independently operated validators, developer onboarding, faucet, contract examples, monitoring, and published benchmarks.
3. **Mainnet:** proceed after sustained devnet evidence, independent security reviews, key/incident operations, economic and legal readiness.
4. **Shielded domain:** add the private transaction path and launch PQC-VOID later, after proof, metadata, recovery, and fee reviews.

## Current proof of work

- Browser-local cryptographic demo using ML-KEM-768, HKDF-SHA-256, AES-256-GCM, and ML-DSA-65.
- [Local chain code prototype](https://github.com/Uri3lArchangel/pqc-chain): an ML-DSA-65-authorized public transfer, deterministic state/block commitments, and replay-verified saved ledger. It is single-process code without networking, consensus, or EVM execution.
- PQC Workbench, a separate open-source migration-planning project and heuristic crypto inventory.
- Published design work for the proposed chain, ten-validator consensus model, two-asset token plan, and randomness research.

The browser message demo and Workbench show adjacent engineering direction. The local chain prototype demonstrates one executable transfer path, but it is not a distributed testnet and does not establish customer deployments, production security, or certification.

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

Babatunde Omole-Ohonsi is building PQC Workbench and leading the PQC Chain proposal. The Workbench is separate from the chain and is evidence of ongoing PQC engineering work.

- Workbench demo: https://pqc-workbench.vercel.app/
- Workbench source: https://github.com/Uri3lArchangel/pqc-workbench

The project seeks BFT and post-quantum cryptography reviewers, EVM engineers, quantum-randomness laboratory partners, ten independent devnet operators, and application teams for developer testing. No validator seat or token allocation is being sold through this proposal.
