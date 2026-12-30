# PQC Chain tokenomics draft

**Status:** proposed planning model, not approved token terms. No token exists, and this is not a sale, yield, price, or return promise. Numerical allocations below are a starting model for review; final supply and schedules depend on consensus, storage-cost, legal, and privacy designs.

## 1. Economic goals

The token system should fund consensus security, durable ledger history, and useful applications without making rewards depend on unlimited issuance. It should pay for each resource separately:

- Consensus participation is paid from validator/security rewards and validator fee revenue.
- Full-history retention is paid from an archive reserve and data-added archive fees.
- DCL delivery, if enabled after testing, is paid mainly by the users or applications receiving the data.
- Smart-contract execution and persistent state growth are charged to the contracts that use them.

No node should receive a reward simply for registering. Service rewards depend on the service actually provided and verified.

## 2. Asset roles

| Asset | Proposed purpose | Proposed governance scope | Launch plan |
| --- | --- | --- | --- |
| `PQC` | Native public-chain fee asset; validator bond/stake; public fee and treasury accounting | Chain-wide economic and protocol proposals, bounded by consensus safety and timelocks | Public TGE only after testnet and security/legal gates |
| `PQC-VOID` | Separate shielded-domain asset; shielded transaction fees | Shielded-domain parameters and privacy-specific treasury, not unilateral control of consensus or validators | Separate, later selective TGE after proof system and fee accounting review |

`PQC-VOID` and `PQC` are distinct assets, so they have independent markets unless a conversion mechanism explicitly connects them. The planned route is one-way from `PQC-VOID` to `PQC`; its burn, lock, or release accounting is a named design task. No exchange rate is part of the current proposal, and no fixed value or premium is promised.

### Launch dependency

The public chain and PQC launch first. The shielded transaction domain and PQC-VOID follow as a later product release. Before the shielded domain opens, its fee path will be specified around the PQC-VOID issuance and one-way exit plan, or an explicitly reviewed sponsor model.

## 3. `PQC` supply and allocation proposal

For economic modeling, use a **1,000,000,000 `PQC` maximum supply with 18 decimal places** as a provisional denomination. No uncapped inflation is proposed. Allocation shares below are percentages of that maximum supply, not the amount that would circulate at TGE. The 1 billion unit count is not a value claim or a scarcity guarantee; the supply cap can be changed before any TGE if the final security budget or legal structure requires it.

| Allocation | Draft share | Draft use and release condition |
| --- | ---: | --- |
| Validator and security reserve | 25% | Released over a declining, multi-year schedule to active bonded validators/delegators that meet consensus duties. No fixed APR; no rewards for inactive stake. Exact curve waits for consensus and validator-cost modeling. |
| Ecosystem and developer grants | 20% | Milestone-based grants, audits, SDKs, clients, and applications. Publish awards and unlocks; unused funds stay reserved. |
| Community and public distribution | 15% | User participation, testnet/community contributions, and launch distribution. Use staged claims and anti-Sybil rules; do not unlock all at TGE. |
| Protocol treasury and operations | 15% | Audits, infrastructure, legal work, incidents, and approved protocol budgets. Use published budgets, multisig controls, and a timelock before full decentralization. |
| Creator/founder | 10% | Explicit allocation for the creator and founding work. Draft vesting: four years with a one-year cliff, then monthly vesting. Unvested tokens do not vote. This is a token grant, not company equity or a claim on protocol revenue. |
| Future core team | 5% | Reserve for hires and long-term contributors who join after the initial founding work. Draft vesting: four years with a one-year cliff; grants disclosed before they vest. |
| DAL archive reserve | 10% | Small retention rewards for up to 50 funded full-history slots, conditional on storage and availability checks. Actual payouts follow modeled costs; unused reserve remains locked. |
| **Total** | **100%** | No additional minting beyond the cap under this draft. |

These percentages are a scenario, not a final allocation. Before using them publicly, model validator security under low and high usage, DAL costs at the accepted TPS targets, expected ledger growth, runway, grants, contributor needs, and governance concentration. The 10% archive reserve is a ceiling in this draft, not a target to spend. This draft has no reserved investor-token allocation; fundraise terms should be worked out separately and must not be implied by the creator grant.

The creator allocation is 10% of the provisional maximum supply (100 million units if the 1 billion cap is retained), subject to the vesting schedule above. Token units do not establish dollar value, equity ownership, or future returns. The allocation is meaningful but locked over time to align it with continued work. Governance concentration still needs modeling: empirical studies of existing token-governed protocols have found voting power concentrated among a small number of holders, so distribution percentages alone do not guarantee distributed control. [Study of Compound, Uniswap, and ENS governance](https://www.sciencedirect.com/science/article/pii/S2096720924000216).

### Capacity and funding scenarios

These are engineering-capacity scenarios, not forecasts of adoption or token price. Use them to test reserve sufficiency:

| Scenario | Assumption | Storage implication from signatures alone | Tokenomics implication |
| --- | --- | --- | --- |
| Early low-demand scenario | 10 sustained transactions/second | About 1.04 TB/year per full archive copy; about 52 TB/year for 50 copies | Fee income may be low, so retention depends on the treasury-seeded archive reserve. Do not expand funded slots without runway. |
| Accepted mixed-workload gate | 250 sustained transactions/second | About 26.1 TB/year per full archive copy; about 1.31 PB/year for 50 copies | The 10% archive allocation is not validated until real archive bytes and operator costs are measured. |
| Stretch capacity | 1,000 simple public transactions/second | About 104.4 TB/year per full archive copy; about 5.22 PB/year for 50 copies | Do not assume the 50-copy target remains affordable at this load. Reprice archive fees and storage policy from benchmarks. |

These estimates assume one 3,309-byte ML-DSA-65 signature per transaction and omit transaction bodies, proofs, headers, receipts, indexes, and replication overhead. They are derived from the [performance target research](performance-targets-research.md), which links the standards size table. The 10 TPS early-load case is a scenario input, not a prediction. Actual costs require a full byte-profile and provider quotes.

## 4.1 Reserve and stress-test rules

The draft needs automatic brakes so a growth spike or price drop does not silently create an unfunded promise:

- Track validator-reserve runway and archive-reserve runway separately, in token units and against current service obligations.
- Do not activate a new DAL slot unless the archive reserve can cover at least 12 months of its forecast retention payments after activation. Treat 12 months as a proposed initial floor, to revisit after provider-cost data.
- If the archive reserve falls below 12 months of committed payments, stop slot expansion and publish a replenishment/coverage plan. If it falls below six months, trigger a public risk notice and a timelocked governance decision; do not silently cut a provider’s current epoch reward.
- Release validator rewards only from the published security reserve schedule plus fee revenue. No fixed APR or uncapped emergency minting.
- Recalculate fee and reserve assumptions on a published cadence using measured bytes, retrieval demand, participating providers, and actual expenses. Any protocol fee change has notice and a timelock; don’t rely on a single fiat price oracle to set rewards.
- If reserve capacity is insufficient, reduce future funded-slot commitments or seek a disclosed funding source; don’t describe unfinanced storage as guaranteed.

Stress-test at least: transaction fees near zero for a year; PQC purchasing power down 70%; archive costs twice the estimate; 20% of DAL slots unavailable; and validator participation below the intended quorum margin. These are adverse test assumptions, not predictions.

## 5. Transaction and service fee design

Use distinct fee components instead of hiding all infrastructure costs in one gas number:

| Fee | Payer and basis | Draft destination |
| --- | --- | --- |
| Compute base fee | Transaction sender; measured execution/gas, adjusted with demand | Burn the base fee to avoid making the proposer the direct beneficiary of the protocol base price. This follows the EIP-1559 pattern; it is a candidate, not a selected implementation. |
| Priority tip | Sender who wants faster inclusion | Validator reward pool, distributed under the selected consensus rules rather than automatically all to one proposer. |
| Archive-data fee | Sender adding durable block/transaction bytes; priced by data size and target replica model | 100% to the archive reserve, which funds DAL retention independently of query traffic. Fee rate and storage horizon must be modeled. |
| Contract state-growth charge | Contract/user that creates persistent state | A separate state-maintenance reserve or protocol treasury. State growth beyond a deterministic quota fails atomically; contracts do not expire and user assets are not confiscated. |
| Retrieval/delivery fee | User/application requesting historical data | Paid to the serving DAL or optional DCL based on verified service. Aggregate small payments through a suitable settlement mechanism. |
| Shielded transaction fee | Shielded transaction sender, denominated in `PQC-VOID` per the current plan | Exact burn/reward/treasury split remains open until the proof, privacy, and `PQC-VOID` exit models are specified. |

The archive-data fee is the durable-storage funding path. Retrieval charges pay for bandwidth and request work; they must not be mistaken for a retention subsidy. The archive reserve starts with a finite treasury allocation, then receives archive-data fees. Capped issuance should be a last-resort, explicitly approved bootstrap source, not an automatic reward for each new DAL.

Ethereum’s EIP-1559 is a reference for a demand-adjusted base fee and a separate priority fee; Cosmos documents one approach to distributing fee/reward revenue among validators and delegators. These are precedents, not decisions to copy wholesale. [EIP-1559](https://eips.ethereum.org/EIPS/eip-1559), [Cosmos distribution module](https://docs.cosmos.network/sdk/latest/modules/distribution/README).

## 6. Validator economics

- `PQC` is the proposed validator bond/staking asset. `PQC-VOID` should not secure consensus in v1.
- The developer-network baseline is ten equal-power BFT validators, with a 7-of-10 commit threshold. Production staking, expansion rules, minimum bond, and delegation model remain part of the mainnet economics design.
- Rewards come from the capped validator/security reserve plus priority fees. Distribute them based on active voting power and protocol-defined participation; do not publish an APR before the validator set and emission curve are modeled.
- Reward honest operation and decentralization; cap or taper the influence of a single operator if needed. A token stake does not prove operators are independent.
- Slash provable safety violations such as equivocation under a documented evidence process. Treat ordinary missed votes through missed rewards/jailing thresholds unless the selected consensus justifies stronger penalties. Set unbonding longer than the evidence window.
- Make validator rewards decline on a disclosed schedule and plan for fees to fund more security as usage grows. Do not assume token price appreciation will secure the chain.
- Before locking the fixed-supply model, demonstrate that the security reserve plus conservative fee revenue can fund validators after reserve emissions taper. If it cannot, choose openly between a capped tail-emission budget, a revised fee/security design, or a smaller validator/security commitment. Do not promise both a hard cap and perpetual validator rewards without a funding source.

## 7. DAL and DCL economics

### Full-history DALs

- Planning target: up to 50 funded full-history slots, selected across required regions and independent operators, not awarded to the first 50 identities.
- Pay a small fixed retainer per active funded slot per epoch for verified storage, even when the history is rarely requested.
- Fund retainers from the archive reserve. Require unpredictable historical-data challenges, service checks, and reassignment after a verified failure.
- Additional DALs may operate and earn for actual retrieval service, but do not automatically split the fixed retention pool.
- Derive the retainer from measured storage/egress cost and projected bytes over time. A nominal reward too small to offset any operating cost is not a credible retention incentive.

Filecoin illustrates protocol rewards conditioned on storage proofs and uses collateral in storage deals. It is a reference for proof-conditioned rewards, not a design to copy directly. [Filecoin built-in actors](https://docs.filecoin.io/reference/built-in-actors).

### Optional DCL upgrade

DCL relay/cache software is not a v1 or consensus dependency. Keep it as an upgrade path. If benchmarks show useful gains, pay primarily from verified request/application delivery fees. Add a limited, time-bound standby subsidy only if testnet shows a region needs capacity before there is enough traffic, with a published cap and sunset. If the software does not improve latency, bandwidth cost, or resilience, do not deploy it or allocate tokens to it.

## 8. `PQC-VOID` distribution and governance

The later `PQC-VOID` TGE should be selective, based on defined public-path activity metrics, with:

- A published snapshot, eligibility formula, anti-Sybil process, and appeal period.
- A privacy-preserving claim design so eligibility can be proved without publicly linking a qualifying public wallet to a shielded recipient wallet. Use one-time nullifiers to prevent duplicate claims.
- A separate supply cap and allocation schedule only after the team specifies whether `PQC-VOID` is a fully independent token, how its fee accounting works, and how the one-way exit works.
- No fixed exchange ratio and no promise of premium value. A smaller token-unit supply does not itself create higher price or value.
- Shielded one-token-one-vote proposals, if implemented, must prevent double voting without revealing which shielded account voted. `PQC-VOID` votes should be limited to privacy-domain decisions; base-chain consensus and validator safety remain outside its unilateral authority.

The separate `PQC-VOID` supply, allocations, vesting, fee split, and governance thresholds are intentionally not invented in this draft. They depend on a conversion/accounting decision that is still open. This is the main incomplete tokenomics item.

## 9. Treasury and governance controls

- Publish allocation addresses, vesting contracts, reserve balances, emissions, and each epoch’s validator/DAL payouts.
- Use multisig and timelocks for early treasury control; migrate to a reviewable on-chain process only after the chain has operated reliably.
- Use `PQC` for chain-wide economic and protocol proposals. Limit `PQC-VOID` to the shielded domain. Any shared protocol upgrade must still satisfy validator consensus and safety invariants.
- Keep emergency powers narrow, time-limited, and reviewable. Neither token vote may bypass transaction validity, proof checks, or finality.
- Make grant, creator, team, and treasury allocations visible with vesting and conflict-of-interest rules. Keep unvested contributor tokens non-voting in the draft model.

## 10. Launch sequence

1. Testnet uses faucet/test tokens only; no token sale or value claim.
2. Complete consensus, fee, validator, and state-growth simulations; benchmark DAL storage at the accepted workload; demonstrate multi-year validator and archive reserve solvency under downside assumptions.
3. Complete independent protocol, cryptographic, and smart-contract reviews, then close critical findings.
4. If launch gates are met, consider a `PQC` TGE with a deliberately limited initial circulating supply, clear vesting, and no guaranteed returns.
5. Launch `PQC-VOID` separately only after the shielded system, eligibility/claim process, fee accounting, and one-way exit rules are reviewed. Until then, shielded fee-paying transactions remain off or use an explicitly reviewed sponsor model.
6. Add DCL software only as a later upgrade if direct peer-to-peer/DAL benchmarks show a material benefit.

## 11. Risks and unresolved parameters

Before TGE, the project still needs to settle: whether the 1-billion `PQC` cap and draft allocations fit legal/funding needs; whether a fixed cap can sustain validator rewards; creator/team vesting and voting treatment; consensus and validator rewards; exact base-fee behavior; archive-byte fee and retention runway; 50-slot region/operator model; `PQC-VOID` cap/allocation/conversion; shielded fee distribution; governance thresholds; and jurisdiction-specific token and privacy review.

This is a planning model for discussion. Any future launch materials will publish the finalized supply, allocations, vesting, rights, and risk disclosures after technical, legal, and economic review. Token prices and returns are not guaranteed.
