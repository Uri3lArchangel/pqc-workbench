# Enterprise and critical-infrastructure readiness

## Current status

PQC Workbench is an early migration workbench for selecting and integrating established post-quantum standards into existing systems. The public page now includes use-case pathways for TLS key establishment, signing, certificates and PKI, data encryption, and messaging. These pathways are standards-based guidance: they do not install a cryptographic library, modify configuration, deploy a change, or certify a system. The public page also has a fictional sample dashboard and a browser-local folder scanner. The browser scan runs in a web worker without a source upload or server-side scan endpoint, but it is delivered as public JavaScript and is not a customer-controlled execution environment. Do not use the public Vercel deployment with regulated source. The local CLI and browser scanner use a small set of text patterns and emit heuristic candidates; neither is a complete cryptographic inventory, vulnerability scanner, or compliance assessment. The project has not been independently audited, penetration tested, or qualified for regulated production use. Do not send sensitive source, configurations, credentials, key material, or customer data to the public demo or this public repository.

The current CLI is designed to read local files and make no network requests. It skips hidden and selected build/dependency folders, symbolic links, binary-looking files, and oversized files. It applies bounded file, traversal, byte, and finding limits. These controls reduce accidental exposure and resource exhaustion; they are not a sandbox against a hostile local process or filesystem.

## Customer-controlled deployment direction

For banks and critical infrastructure, the product path should let a customer choose a cryptographic use case and execute discovery and integration inside its trust boundary:

- A use-case selector that maps the cryptographic job to a published standard and a maintained, compatible library/provider already supported by the customer’s stack.
- A read-only, customer-operated discovery and integration runner in an approved workstation, build environment, or isolated on-premises network.
- No source upload and no outbound network dependency during scans. Any update or telemetry path must be separately documented, disabled by default, and approved by the customer.
- Explicit scope, least-privilege filesystem access, resource quotas, and a disposable or tightly controlled runtime for untrusted repositories.
- An optional control plane should receive only the minimum reviewed inventory evidence that the customer chooses to share. It must not receive private keys, secrets, source snippets, or raw production configuration by default.
- Production changes remain behind customer change control. A separate change process requires service-owner approval, staged verification, monitoring, and a tested rollback.

This deployment model is a product direction, not a packaged one-click integration capability delivered by this repository today. The use-case planner is available as guidance; the browser-local scan improves evaluation for non-regulated source. Production use requires a customer-controlled, signed and independently reviewed package plus customer-specific compatibility and change validation.

```mermaid
flowchart LR
  A[Customer selects cryptographic use case] --> B[Map role to published standard]
  B --> C[Check maintained library and stack support]
  C --> D[Customer-controlled discovery and integration]
  D --> E[Staging interoperability and performance tests]
  E --> F[Customer review and change approval]
  F --> G[Monitored rollout and rollback controls]
  D -. optional, approved metadata only .-> H[Future control plane]
```

## Evidence model needed before high-assurance use

Every reported item should identify its evidence source and scope, and distinguish a confirmed observation from a likely match or a mere name mention. A useful inventory needs at least:

- The asset, owner, environment, protocol, library/provider and version, and location where the evidence was observed.
- The cryptographic role: key establishment or transport, signature, certificate, symmetric cipher, hash, or random-number generation.
- The relevant algorithm and parameters, plus whether the observation is source text, dependency metadata, configuration, or measured runtime behavior.
- Coverage and exclusions, scan/rule-set version, collection time, and a review trail. “No matches” must never be presented as proof that a system is safe or quantum-resistant.
- A prioritized migration option, compatibility requirements, test evidence, approval state, and rollback plan. Recommendations must be reviewed by qualified engineers.

For post-quantum transition work, do not use “encryption” as a catch-all. Key establishment, signatures, certificates, and symmetric encryption have different migration paths. NIST FIPS 203 specifies ML-KEM for key establishment; FIPS 204 specifies ML-DSA signatures; and FIPS 205 specifies SLH-DSA signatures. These published standards and existing implementations are the integration building blocks; PQC Workbench does not create replacement cryptographic algorithms. A named algorithm in source does not establish that it is correctly deployed or negotiated in production, and a standardized algorithm does not by itself validate a particular library or system integration.

## Paid service path

A responsible first engagement can be scoped as a customer-led integration service:

1. Agree on systems, data handling, access, exclusions, owners, and customer approval gates.
2. Build an evidence-based inventory in the customer's environment and label uncertainty and coverage gaps.
3. Match that role to a published standard and a maintained implementation compatible with the customer's stack.
4. Support a non-production integration pilot and verify interoperability, performance, monitoring, and rollback with the customer's engineering and security teams.

The deliverable is an evidence-backed plan and reviewed pilot. It is not a claim of certification, universal vulnerability detection, or guaranteed security.

## Release gates before a bank production claim

Before this project is offered as production software for a bank or critical infrastructure, it needs a defined threat model; a representative labeled test corpus with measured precision and recall by language and rule; adversarial and resource-exhaustion testing; secure release and dependency provenance; SBOM and vulnerability handling; independent code review and penetration testing; documented data retention and access controls; and customer-specific deployment, operational, and change-control validation. Any hosted control plane would need its own tenant-isolation, identity, audit, backup, incident-response, and data-residency design and assessment.

No software can be guaranteed to be flawless or 100% secure. The goal is to make scope, evidence, failure modes, and assurance work explicit and reviewable.

## References

- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography)
- [FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard](https://csrc.nist.gov/pubs/fips/203/final)
- [FIPS 204: Module-Lattice-Based Digital Signature Standard](https://csrc.nist.gov/pubs/fips/204/final)
- [FIPS 205: Stateless Hash-Based Digital Signature Standard](https://csrc.nist.gov/pubs/fips/205/final)
- [NIST Crypto Agility](https://csrc.nist.gov/Projects/crypto-agility)
