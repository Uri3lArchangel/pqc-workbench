# PQC Continuity Engine

**Status:** proposed control-plane design. No implementation, production integration, or security review exists yet.

## Product thesis

Make cryptographic migration a planned state transition that operators can rehearse, schedule, verify, and audit. The target is a chain account or service key that can move to a vetted post-quantum signature suite without losing identity continuity or silently accepting an older signing key after cutover.

The engine does not invent a cipher, signature, KEM, combiner, aggregate signature, or proof system. It coordinates standard algorithms, maintained providers, versioned public-key state, and explicit activation policy. Its possible commercial value is a reusable migration and evidence layer that other chains, wallets, and institutional services could integrate.

## Why this can be a differentiated product

An institution needs more than a post-quantum algorithm selector. It needs to know which identities use each key, whether their wallets/HSMs/providers can sign and verify the target suite, when every dependent service is ready, what happens at the cutover, how to recover from failure, and how an auditor can reconstruct the decision later.

The differentiator hypothesis is **downgrade-resistant continuity with a reviewable migration receipt**. The chain is a first test environment; a later SDK/controller could support external systems. Demand, willingness to pay, novelty relative to existing crypto-agility products, and feasibility all need customer and specialist validation.

## Proposed scope

### Versioned cryptographic profile

Each account or service identity has a profile containing:

- a stable subject identifier and role;
- current key identifier, algorithm identifier, and generation;
- permitted signature policy and provider/capability metadata;
- activation state and finalized activation height or epoch;
- a link to the signed transition receipt and historical key lineage.

The chain stores public keys and policy metadata only. Private keys stay in the account owner's wallet or an operator-controlled HSM. The first implementation target should be account/service signing. Validator-key rotation is a later, consensus-dependent target because it changes BFT safety and liveness assumptions.

### Two-key transition

For a planned key change, the current key authorizes the transition and the replacement key proves possession by signing the same canonical transition statement. The statement binds at least the chain identifier, subject, role, current key generation, next algorithm and key identifier, activation epoch, unique nonce, expiry, and policy version. The exact encoding and signature context must be specified and independently reviewed before implementation.

This authorization is required for the rotation event only. Normal transactions after activation use the active key under the active policy; they do not carry both signatures.

### State machine

| State | Meaning | Accepted signer for new actions |
| --- | --- | --- |
| `ACTIVE(n)` | Key generation `n` is current. | Key `n` under its registered algorithm. |
| `PREPARED(n→n+1)` | The new public key is registered, possession is proven, and the current key authorized the change. | Key `n`; the candidate cannot yet act for the identity. |
| `SCHEDULED(n→n+1)` | The transition is committed with a future finalized activation boundary. | Key `n` before the boundary. |
| `ACTIVE(n+1)` | The finalized boundary has passed and the new generation is current. | Key `n+1` under the new policy. |
| `RETIRED(n)` | Historical key retained to verify old records and the transition lineage. | No new actions. |
| `EXPIRED` / `CANCELLED` | A prepared transition expired or was cancelled before activation under the current policy. | Current active key remains in force. |

Activation is tied to the selected consensus protocol's finalized state. If a proposed activation is not finalized, it has not taken effect. Once a transition is finalized, old-key signatures cannot be used as a fallback for new actions. Historical records remain verifiable with the key that was active when they were signed.

### Readiness and evidence receipt

Before an operator schedules activation, an off-chain planner should check client/provider support, public-key and signature-size limits, interoperability results, hardware/key-custody readiness, dependent services, rollback limits, and a proposed activation window. Checks are evidence for human approval, not a claim that a third party's deployment is safe.

The finalized receipt should make the old and new key identifiers, algorithms, generations, policy version, activation boundary, transition result, and referenced test evidence reconstructable. It must not include private keys, secret material, or confidential customer payloads. Store a digest/reference for sensitive test evidence when it cannot be public.

## Security invariants

1. Every transition is domain-bound to one chain, identity, role, generation, and policy version; replay on another chain or for another role must fail.
2. The replacement key proves possession before it can be scheduled.
3. A transition is atomic at a finalized boundary; no node may accept both generations as current just because one provider failed.
4. After activation, old keys are rejected for new actions. There is no implicit algorithm fallback or silent downgrade.
5. Historical verification retains the key lineage and the policy that applied at signing time.
6. Recovery after loss of the active key is a separate, delayed, predeclared policy. The candidate key alone cannot seize the identity. Do not add a universal administrator bypass.
7. Key custody, signing, rotation approval, and audit records remain under the account owner/operator's control.
8. Consensus validator migration follows the chosen BFT protocol's quorum and safety rules. This engine cannot invent or override them.

## Failure and recovery boundaries

- If the candidate key or provider fails before activation, expire or cancel the pending transition under the current-key policy.
- If the old key is lost before activation, the engine cannot infer authority from possession of the candidate alone. Recovery must follow a separately enrolled policy with delay and evidence.
- If an activation is finalized and the new key later becomes unavailable, recover through a new authorized transition or the separately reviewed recovery policy. Do not reactivate the retired key automatically.
- If a provider reports a temporary error, retry within bounded limits and surface a clear failure. Provider failure must not enable classical fallback.
- If a chain upgrade changes supported algorithms or encoding, publish the new policy version and activation boundary through normal governance and consensus.

## Performance and storage expectations

The extra dual authorization occurs only when keys rotate, not on every ordinary transaction. The normal signing path still pays the selected signature's fixed size and verification cost. The public key is registered once and later referenced by key identifier and generation; transaction bodies should not repeat it. A transition record adds bytes at rotation time and should be benchmarked in account state, archival history, snapshots, and indexes.

The engine may make rollout failures cheaper to detect and reduce emergency cutover risk. It does not make ML-DSA signatures smaller, make consensus faster by itself, or establish that PQC Chain outperforms other networks.

## Release gates

1. Specify canonical transition bytes, algorithms, signature contexts, error behavior, expiry, finality, and state transitions.
2. Model-check state-machine safety and liveness, including interrupted rollout, stale proofs, replay, concurrent rotation, cancellation, key loss, and reorganizations before finality.
3. Add known-answer, malformed-input, downgrade, cross-chain replay, invalid-signature, provider failure, and recovery tests; fuzz the parser.
4. Implement with maintained algorithm providers and approved key custody. Do not put production keys in the web demo.
5. Test staged changes across wallets, APIs, validators, signing services, and archival/light clients in a multi-node devnet.
6. Obtain independent cryptography, consensus, operational, and legal review before any production or compliance claim.

## Primary references

- NIST, [IR 8547: Transition to Post-Quantum Cryptography Standards](https://csrc.nist.gov/pubs/ir/8547/final).
- NIST, [FIPS 204: ML-DSA](https://csrc.nist.gov/pubs/fips/204/final).
- NIST, [Crypto Agility](https://csrc.nist.gov/Projects/crypto-agility).
- IETF, [RFC 7696: Guidelines for Cryptographic Algorithm Agility and Selection](https://www.rfc-editor.org/rfc/rfc7696).
