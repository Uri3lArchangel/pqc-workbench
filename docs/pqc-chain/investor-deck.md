# PQC Chain — investor deck draft

**Working title · Research stage · Updated 28 December 2026**

---

## 1 — A chain migration should cover the whole trust path

Long-lived assets and public infrastructure may need to plan for post-quantum cryptography across transaction signing, validators, peer channels, light clients, bridges, and upgrade keys.

PQC Chain is a research proposal for a transparent settlement network that makes those dependencies visible and measurable.

**No live chain, testnet, token, customers, revenue, or security audit exists today.**

---

## 2 — The gap is end-to-end migration

- Replacing a wallet signature alone leaves consensus and operational keys exposed to classical assumptions.
- Public ledger data remains public. Channel encryption does not create transaction privacy.
- PQ algorithms increase key, signature, bandwidth, and integration costs.
- Institutions need a migration path they can review, benchmark, stage, and operate.

The project will measure these trade-offs before making network claims.

---

## 3 — One proposed state machine, two visibility policies

**Public lane — proposed first**
Transparent settlement; transaction authentication with a standardized PQ signature; validator, client, and upgrade coverage designed into the security boundary.

**Private lane — later research**
Commitments and proofs with encrypted payloads. Proof family, parameters, data availability, and metadata defenses are not selected. No anonymity claim is made.

Both lanes would share one network if the private design passes independent review. The private lane is not implemented.

---

## 4 — Use existing standards, not a new cipher

- ML-KEM-768 (NIST FIPS 203) for key establishment
- ML-DSA-65 (NIST FIPS 204) for signature candidate
- TLS 1.3 from maintained libraries for peer channels; evaluate supported PQ or hybrid modes
- AES-256-GCM and HKDF-SHA-256 in the browser-local learning demo
- No custom KEM combiner, signature, proof system, or anonymity primitive

Standardization does not certify a specific implementation or deployment.

---

## 5 — Early proof of work is small and inspectable

Today’s browser demo locally generates ephemeral keys, encapsulates a shared secret, derives an AES-GCM key, signs the encrypted envelope, and checks tampering before decryption.

PQC Workbench is a separate open-source migration planner and heuristic scanner. It shows current engineering direction; it is not evidence of chain security, customer deployments, or FIPS validation.

**Try:** https://pqc-workbench.vercel.app/pqc-chain
**Source:** https://github.com/Uri3lArchangel/pqc-workbench

---

## 6 — The research plan has decision gates

1. Independent cryptography and consensus review; publish protocol boundaries and target security claims, including the proposed account/service key-transition state machine.
2. Review QCE replay, downgrade, recovery, and finality behavior; benchmark ML-DSA consensus traffic, validator signing, client proofs, and operational recovery.
3. Build a public, non-production multi-validator devnet only if the review supports feasibility.
4. Study a transparent proof candidate and metadata leakage separately.
5. Decide whether mainnet and any token are justified after evidence and legal review.

Each phase can stop if safety or performance does not hold.

**QCE remains a design proposal, not implemented chain functionality.** Its product hypothesis is a reusable migration control plane with dependency inventory, policy checks, staged transitions, and reviewable evidence. Validator-key rotation is out of scope until its BFT safety properties are independently established. No zero-downtime or production-readiness claim is made.

---

## 7 — Fund research, not a token sale

The first financing target is non-dilutive research support or a carefully scoped technical pre-seed for independent review, a public specification, reproducible benchmarks, and a small devnet proof.

A planning budget must be validated with specialist quotes before an application is filed. No allocation, supply, price, TGE, yield, validator slot, or investment return is offered.

Possible future operating revenue: PQC migration reviews and staged integration services through Workbench. No revenue is claimed.

---

## 8 — A narrower token plan reduces risk

PQC and PQC-void are working names only. Recommendation: no token now, and no second governance coin.

If a future network needs an asset, evaluate one native fee and validator asset after a consensus design, economic model, distribution plan, capture analysis, and jurisdiction-specific legal review. A separate coin does not make a transfer private.

---

## 9 — What we are asking for

- Cryptography and consensus reviewers willing to challenge the scope
- Research grant support for an open, auditable feasibility study
- Infrastructure partners interested in a later non-production devnet
- Early design partners to define measurable migration and performance requirements

The present ask is for technical scrutiny and milestone-based research funding, not a token purchase.

**Founder:** Babatunde Omole-Ohonsi · TN-AGE (unincorporated solo project)
**Contact:** GitHub profile and project repository linked above.
