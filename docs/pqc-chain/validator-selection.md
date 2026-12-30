# V1 validator selection and onboarding plan

**Status:** recommended public-testnet process, not a live validator program. A CometBFT-style BFT engine with EVM execution is the current baseline candidate, pending a compatibility spike and expert review. See [consensus and validator safety proposal](consensus-design.md).

## Recommended V1 model

Run ten equal-voting-power validators operated by ten independent organizations or accountable individuals. The testnet is public for developers and early movers, while validator membership is curated. Do not use token stake, paid seats, or social popularity to choose the first ten. There are no production funds to secure and no testnet token should be represented as valuable collateral.

Under the baseline CometBFT-style rule, a commit needs **more than two-thirds of total voting power** and the BFT guarantee assumes faulty or malicious voting power stays below one-third. With ten equal validators, seven votes are needed to commit. Three Byzantine validators are within that fault envelope; three unavailable validators leave seven votes and can still form quorum, while four unavailable validators leave six and stop finality. These numbers must be recalculated if the selected engine uses different rules. [CometBFT consensus specification](https://github.com/cometbft/cometbft/blob/main/spec/README.md)

The current key candidate is ML-DSA-65 for consensus, because current Cosmos documentation describes CometBFT validator-key support. That choice is conditional on pinning and testing a released stack. ML-DSA signatures are much larger than Ed25519, and the docs warn that existing IBC clients/relayers may not verify them. Standard EVM accounts also remain secp256k1 by default. These are funded compatibility and PQ authorization research items, not solved by selecting ten operators. See [consensus and validator safety proposal](consensus-design.md).

## Consensus operations and safe changes

- Use the selected engine's deterministic proposer rotation, locking, round-change, and commit rules. Never add a separate longest-chain recovery rule.
- If seven votes cannot be assembled, finality stops. Do not create a fallback committee, manually edit a live validator set, or resolve a partition by deleting finalized history.
- Keep v1 voting power equal and non-economic. There is no testnet stake or valuable collateral.
- Add, remove, or rotate a validator only through a public, deterministic validator-update transition at the engine-defined effective height. The current proposed testnet gate is approval by seven of the ten operators and at most one seat change per activation; formal review may change this before genesis.
- Require a new consensus key to prove possession and the current key to authorize ordinary rotation. Use a documented quorum-approved recovery for a lost/compromised key. Persist anti-double-sign state and do not run a failover signer that can sign conflicting votes.
- For v1 downtime, measure and remediate; do not slash. Consider future penalties only after objective evidence, outage windows, correlated failures, and economic effects have been reviewed.

Ten processes under one company or cloud account are not ten independent validators. If ten independent operators are not ready, keep the network clearly labeled a rehearsal devnet and do not imply that it has ten independent failure domains.

## Eligibility gates

Every candidate must pass all gates before scoring:

1. One validator seat per independent controlling organization. Disclose ownership, shared directors, funding, contractors, cloud accounts, and any other validator roles.
2. Name an accountable primary operator, a backup operator, and a 24/7 incident contact. Provide a tested way to reach both.
3. Document host access, signing-key custody, backups, access control, change approval, monitoring, incident response, and key-compromise escalation.
4. Agree to run the pinned, reproducible testnet release and not to share signing keys or operate a second validator under the same identity.
5. Pass a rehearsal covering catch-up, restart, clock drift, invalid blocks, missed votes, software upgrade, and key rotation.

## Candidate scoring

Score candidates from 0–5 in each category. Convert each rating to weighted points as `rating / 5 × category weight`; select only candidates scoring at least 75/100 **and** passing every eligibility gate. Publish the criteria and selected operator identities; keep sensitive network and key-handling details private.

| Category | Weight | What to check |
| --- | ---: | --- |
| Independence and conflicts | 30 | Separate control, administrators, funding relationships, and hosting accounts |
| Key and host security | 25 | Signing-key protection, least privilege, release verification, backup and recovery plan |
| Operational readiness | 20 | On-call coverage, monitoring, runbooks, upgrade participation, incident response |
| Infrastructure and network | 15 | Capacity, stable connectivity, provider/ASN and region diversity, measured latency |
| Developer contribution | 10 | Reproducible setup, clear bug reports, dApp and testnet support |

Choose the final ten as a set: avoid common parent companies, cloud control planes, network providers, and single-region outage domains. Measure pairwise latency before fixing locations. Do not sacrifice quorum diversity to claim a global footprint or a speed figure.

## Onboarding sequence

1. **Application and review:** collect identity and control disclosures, operations plan, infrastructure outline, security contact, and conflicts. Confirm the operator is willing to publish its role and testnet status.
2. **Preflight:** give the candidate the same pinned release, genesis rehearsal, monitoring checklist, and fault drills. Record results against a common form.
3. **Key ceremony:** after the consensus key type is selected, generate each validator key independently in the operator's controlled environment. Verify public keys and proof-of-possession; test backup, restore, and rotation. Never collect private keys centrally or place them in shared genesis files. Select an HSM or remote signer only if the chosen post-quantum implementation supports it and its failure behavior is tested.
4. **Genesis lock:** publish the ten public validator identities, voting powers, software commit, chain ID, genesis hash, and activation height. Each operator independently verifies the same genesis hash before starting.
5. **Launch rehearsal:** run the ten-node rehearsal first, then exercise one-, two-, and three-validator outages, four-node loss, partitions, equivocation evidence, delayed messages, restart, upgrade, and replacement. Under the assumed threshold, up to three unavailable nodes can leave seven votes; four unavailable nodes leave six and should halt finality safely.
6. **Public testnet:** launch with faucet-only assets and a visible testnet label. Publish status, validator-set changes, release versions, incidents, and known limitations. The testnet does not provide private transactions.

## Monitoring and replacement

Measure proposal/vote participation, missed rounds, latency, peer diversity, restarts, software version, disk growth, signature-verification load, and time to recover. Set exact warning and removal thresholds after the consensus prototype establishes realistic baselines.

Use a documented remediation path for repeated downtime: notify, diagnose, allow a bounded cure period, then remove or replace the operator at a defined validator-set transition. Treat credible key compromise or equivocation as an urgent safety event under a prewritten procedure. Never let one administrator silently change the validator set or rewrite finalized history. Define the authorized transition and quorum rules before genesis.

## Later production selection

Do not carry this fixed ten-member set directly into a production decentralization claim. A production network needs a separately reviewed membership model, Sybil resistance, economic security budget, delegation rules if any, slashing evidence, unbonding, governance, geographic resilience, and an objective path to grow beyond ten. Re-evaluate whether stake should influence voting power only after the public testnet and threat model provide evidence.
