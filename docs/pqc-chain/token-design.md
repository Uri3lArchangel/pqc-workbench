# PQC Chain token and governance design

**Status:** proposed two-asset design for the planned public chain and later shielded domain. Neither asset has been issued. Current supply and allocation inputs are in the [tokenomics model](tokenomics-draft.md).

## Asset roles

- **PQC** is the proposed public-chain asset for transaction fees, validator security, and chain-wide governance.
- **PQC-VOID** is the proposed shielded-domain asset for private transaction fees and privacy-domain governance. The founder's direction is for a selective later launch, after the public network establishes participation and the shielded system is ready.
- The proposed cross-domain route is one-way from PQC-VOID to public PQC. A PQC-to-PQC-VOID route is not planned. The exact exit mechanism and exchange rate need a reviewed design before use.
- Full-history DALs may earn capped retention rewards from an archive reserve, alongside usage-based retrieval payments. The current planning target is up to 50 funded slots, based on storage and coverage costs.
- DCL relay/cache software is a later network upgrade. If benchmarks show a user benefit, verified delivery fees would be its primary revenue source.

The assets have distinct governance scopes. PQC covers shared chain economics and protocol proposals, subject to validator safety and timelocks. PQC-VOID covers shielded-domain parameters and privacy-specific spending. A token vote cannot bypass transaction verification or consensus finality.

## Planned network and token sequence

1. **Local testnet:** use test assets for implementation and fault rehearsal. These assets have no intended market value.
2. **Public devnet:** use faucet assets while developers test transfers and contracts across ten validators. Publish usage, performance, and reliability results.
3. **Mainnet:** after testnet evidence, independent security review, economic readiness, and legal review, launch the public chain with PQC as its fee and governance asset.
4. **Shielded domain:** bring the private transaction path online after proof, metadata, data-availability, and recovery reviews. Launch PQC-VOID separately with a disclosed selective distribution and the one-way exit design.

This sequence gives the public chain an initial period to build applications and establish verifiable ecosystem participation before the shielded asset is distributed. The eligibility formula, snapshot, anti-Sybil process, and privacy-preserving claim mechanism are to be specified before the PQC-VOID distribution.

## Economic model

The proposed PQC model uses a 1 billion maximum supply for planning. It allocates 25% to validator/security rewards, 20% to ecosystem grants, 15% to community distribution, 15% to treasury/operations, 10% to the creator, 5% to future core contributors, and 10% to a full-history archive reserve. The detailed vesting, fee flows, DAL funding rules, and stress cases are in the [tokenomics model](tokenomics-draft.md).

Network usage is expected to support several fee paths: contract compute, durable archive bytes, persistent contract state, and historical data retrieval. The public token's demand thesis therefore depends on useful dApps and reliable chain services. PQC-VOID's utility depends on actual shielded transactions. Market prices will depend on supply, demand, and market conditions; no price or return is promised.

## Governance boundaries

- PQC proposals cover shared chain parameters, the public treasury, and protocol upgrades. Validator consensus remains responsible for block safety and finality.
- PQC-VOID proposals cover shielded-domain parameters and its privacy-specific budget.
- Shared changes follow the chain's published review, delay, and consensus process.
- The creator allocation is a vested token grant under the draft model, not company equity or a claim on protocol revenue.

The token model will be updated with measured validator, archive, and application costs from the local testnet and public devnet. Final supply, vesting, launch mechanics, distribution rules, and governance thresholds will be included in the public specification before any mainnet token distribution.
