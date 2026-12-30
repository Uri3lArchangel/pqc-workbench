# PQC Chain threat model

**Status:** initial research worksheet; not a security assessment or assurance statement.

## Security objectives

Preserve integrity and authenticity of transactions, consensus votes, upgrades, and client proofs against stated classical and future quantum threats. Keep private payloads confidential from unauthorized parties, subject to encryption and key management. Prevent replay, downgrade, key substitution, malformed proof, and state-transition attacks. Make public/private boundaries, metadata exposure, and residual risks understandable. Fail closed on invalid signatures, malformed envelopes, unsupported versions, failed authentication tags, and invalid proofs.

## Assets and adversaries

Assets include validator signing keys and consensus state; user signing and KEM keys; transaction ordering, finality, balances, state roots, and bridge messages; private payloads, commitments, nullifiers, and proofs; upgrade keys and release pipeline; network metadata, timing, relayer relationships, and customer data.

Adversaries include remote unauthenticated peers, malicious clients, compromised validators, future quantum-capable attackers, malicious dependencies or build systems, chain analysts linking transfers by metadata, and insiders attempting key substitution, downgrade, validator capture, censorship, or emergency-key abuse.

## Trust assumptions

FIPS 203 and FIPS 204 algorithms are implemented according to final specifications by the selected dependency. Random generation is healthy, keys are stored securely, and encodings are canonical. The selected BFT protocol retains safety and liveness after signature and message-size changes. The chosen ZK system has stated assumptions and a valid security analysis; this remains unselected. TLS libraries, operating systems, hardware modules, wallets, bridges, and operators add independent failure modes.

## Out of scope today

There is no live network, consensus implementation, validator operation, bridge, wallet, private lane, token, customer environment, or production key custody. The browser demo is not an institutional security control or proof of chain security.

## Threats and required evidence

| Threat | Required control / evidence |
| --- | --- |
| Classical validator key remains critical | Enumerate every signature path; replace or scope each dependency before a chain-level PQ claim. |
| KEM key substitution or MITM | Authenticate keys through a reviewed identity/protocol layer; KEM alone is not authentication. |
| Downgrade to classical-only handshake | Use protocol-supported negotiation and downgrade protection; test mixed-version behavior. |
| Nonce reuse or unsafe key reuse | Derive scoped session keys; specify nonce rules; test limits. |
| Malformed ciphertext or signature | Strict encoding and size limits, maintained primitives, fail-closed parsing. |
| Replay across networks or message types | Bind chain ID, version, role, and domain into transaction and signature encodings. |
| Oversized PQ signatures enable DoS | Benchmark, cap message and proof sizes, meter verification, test adversarial load. |
| BFT safety changes under larger messages | Review protocol assumptions and simulate Byzantine partitions and delays. |
| ZK proof relies on quantum-vulnerable assumptions | Review exact proof system and hash; exclude pairing-based defaults from the PQ claim. |
| Private transaction graph is deanonymized | Measure amount, timing, network and relayer leakage; make no perfect-anonymity claim. |
| Selective disclosure becomes a backdoor | Avoid universal secret view keys; design user-scoped disclosure with review. |
| Key loss or compromise | Define custody, rotation, recovery, validator exit, and incident response. |
| Supply-chain compromise | Pin dependencies, generate SBOMs, review signatures and build provenance, reproduce releases. |
| Token governance capture | Keep PQC governance scoped to shared-chain matters and PQC-VOID governance scoped to the shielded domain; model concentration, distribution, timelocks, and emergency controls. |

## Release gates

No production-readiness claim until protocol specification review; end-to-end PQ key-path inventory; consensus safety and performance review; independent cryptographic audit; penetration, fuzz, and interoperability testing; public issue disclosure; operational incident response; legal review; and sustained testnet evidence. A privacy feature has separate proof-system and metadata-analysis gates.
