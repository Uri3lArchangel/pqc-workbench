# PQC Chain — investor deck narrative

**Research stage · Proposed 12-month raise: US$600,000 · Local testnet target: mid-January 2027, funding-dependent**

## 1 — Applications need a post-quantum path across the chain

Quantum migration reaches transaction authorization, validators, client proofs, peer communication, bridges, and key recovery. Larger post-quantum signatures change bandwidth, verification, and storage costs. PQC Chain pairs a whole-chain migration design with familiar Solidity development.

## 2 — Map cryptography across the full network

ML-DSA-65 is the candidate for signatures, and ML-KEM-768 is the candidate for key establishment where supported. A CometBFT-style BFT engine with an EVM application is the current stack baseline to test. The planned Continuity Engine coordinates versioned key transitions and upgrade paths.

## 3 — Public EVM apps lead; shielded transactions broaden the use cases

The public domain supports transparent transfers and EVM contract deployment and execution. A later same-chain shielded domain is planned for users who need specified transaction details protected. Games, digital assets, payment experiments, and future randomness can attract developers and repeat application activity. Devnet will measure adoption, transaction mix, reliability, and service demand.

PQC is proposed for public fees, validator security, and shared governance. PQC-VOID is planned as a later asset for shielded fees and privacy-domain governance, with selective distribution and a one-way exit to PQC.

## 4 — Existing proof previews the cryptographic developer path

The browser demo creates an ML-KEM shared secret, derives an AES-GCM key, signs the envelope with ML-DSA, and checks tampering locally. PQC Workbench is a separate migration-planning and heuristic-scanning project. The demo and Workbench are current proof of related engineering work; the blockchain is the next build milestone.

- Demo: https://pqc-workbench.vercel.app/pqc-chain
- Source: https://github.com/Uri3lArchangel/pqc-workbench

## 5 — Build local first, then public devnet, then mainnet

1. **Local testnet:** ten-validator rehearsal, transparent transfers, and EVM contracts. Target to begin by mid-January 2027, dependent on funding and specialist availability.
2. **Public devnet:** ten independent operators, faucet assets, dApp examples, monitoring, and public performance results.
3. **Mainnet:** launch after sustained devnet operation, independent security reviews, key and incident plans, economics, and legal readiness.
4. **Shielded domain:** add after proof, metadata, fee, recovery, and data-availability design is reviewed; launch PQC-VOID separately.

## 6 — Ten validators have a clear testnet quorum

The baseline is CometBFT-style BFT with EVM execution. Ten equal-power validators require seven votes to commit. Up to three Byzantine validators fit the less-than-one-third fault model. Three unavailable validators leave seven votes; four leave six, so finality pauses until quorum returns. The testnet uses curated, independent operators and no valuable stake. The full plan covers admission, rotation, signer recovery, partitions, and client compatibility.

## 7 — Verifiable randomness could support new contract designs

The planned Solidity interface exposes a verified common value synchronously during contract execution. The protocol freezes a transaction batch, verifies an entropy-backed beacon, and then executes the EVM. Physical entropy providers and quantum-lab sources can contribute input. Funding supports the beacon design, fairness and withholding analysis, device/lab work, and latency measurements.

## 8 — Two assets map to distinct network services

The provisional PQC model uses a one-billion maximum supply with draft allocations of 25% validator/security, 20% ecosystem grants, 15% community distribution, 15% treasury/operations, 10% creator, 5% future contributors, and 10% full-history archive reserve. These are planning inputs; vesting and launch details remain to be finalized.

PQC supports public fees, validator security, and chain-wide governance. PQC-VOID supports shielded fees and privacy-domain governance after that domain is ready. Compute, persistent state, archive bytes, and retrieval have separate proposed fee paths. Market price and returns are not promised.

## 9 — US$600,000 funds a 12-month build program

| Use of funds | Target |
| --- | ---: |
| Protocol, EVM, and post-quantum engineering | $300,000 |
| Independent consensus, cryptography, and security review | $90,000 |
| Entropy/randomness prototype and lab or QRNG access | $60,000 |
| Local testnet, public devnet infrastructure, and validator operations | $55,000 |
| Legal, entity, IP, and operating setup | $35,000 |
| Delivery contingency and grant administration | $60,000 |
| **Total** | **$600,000** |

The estimate funds local and public testnets, PQ/EVM integration, benchmarks, randomness research, independent reviews, and a mainnet-readiness report. Funding can come through grants, technical sponsorship, or milestone-based pre-seed support.

## 10 — Devnet measures reliability and volume drivers

- Consensus operation under validator outages, partitions, and recovery.
- Complete PQ account authorization, validator signatures, and client verification.
- Developer activation, deployed contracts, returning users, and transaction mix.
- Randomness fairness, withholding behavior, and added latency.
- Archive cost, retrieval demand, and funded DAL coverage.

These measures test the adoption and volume thesis before mainnet.

## 11 — Funding and partners

We are seeking US$600,000 for 12 months of engineering and review, post-quantum and EVM specialists, a randomness research partner, and ten independent public-devnet operators. Babatunde Omole-Ohonsi is building PQC Chain as a separate project from PQC Workbench. The Workbench is current evidence of PQC engineering work.
