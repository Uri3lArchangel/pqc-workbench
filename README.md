# PQC Workbench

Local-first cryptographic inventory and post-quantum migration planning for engineering teams.

**Current scope:** an early heuristic source/configuration scanner, a staged OpenSSL-backed TLS planning aid, and a static web demo using clearly labeled sample data. The web app does not receive source code or run scans on a user's behalf. This project has not been validated for regulated production environments.

## Web demo status

The public static demo is available at [pqc-workbench.vercel.app](https://pqc-workbench.vercel.app/). It serves a sample workspace with fictional, illustrative findings; it is not connected to a real repository or deployment. The web app has no account, upload, analytics, or scan API. To run the app locally, use `npm run dev`.

## Run locally

Requirements: Node.js 20 or newer.

```powershell
git clone https://github.com/Uri3lArchangel/pqc-workbench.git
cd pqc-workbench
npm install
npm run dev
```

In a second terminal, scan a repository on your machine:

```powershell
node packages/cli/pqc-workbench.mjs scan C:\path\to\repo
node packages/cli/pqc-workbench.mjs scan C:\path\to\repo --json
node packages/cli/pqc-workbench.mjs plan --target openssl-tls --output pqc-migration-plan.md
```

The CLI runs locally and does not make network requests. It skips dependency/build folders, hidden folders, symbolic links, binary-looking files, and files over 1 MiB. It scans at most 20,000 source files, 100,000 directory entries, 128 MiB of source, and 50,000 findings, with a maximum traversal depth of 32. It stops without returning a partial report if a limit is reached. The report contains relative paths and line numbers but not source snippets or the absolute scan root.

## Accuracy and security boundaries

- Matches are heuristic candidates. A match does not establish that a cryptographic operation is active, exposed, or vulnerable.
- A PQC algorithm name in source does not prove a correct or effective deployment.
- The planning aid is limited to staged TLS key-exchange work for OpenSSL-backed services. It does not generate or modify production configuration.
- Validate your actual build, terminator, clients, negotiated groups, performance, and rollback path with a qualified engineer.
- Never share private keys, credentials, production configs, or proprietary source in public issues.
- The hosted web demo uses bundled sample data. It has no account, upload, analytics, or scan API.

## For banks and critical infrastructure

The intended direction is customer-controlled discovery and reviewed migration support: work inside the customer boundary, report evidence and coverage, and keep production changes behind customer change control. The current prototype is not a bank-ready scanner or service platform. See [enterprise readiness and service scope](docs/enterprise-readiness.md) for the target architecture and release gates.

## Market entry and proposed pricing

The proposed first beachhead is API-first payment infrastructure, starting with a customer-controlled readiness sprint and a bounded non-production TLS pilot. [Pricing, target segments, outreach guidance, and service boundaries](docs/pricing-and-market-entry.md) are planning material; they do not represent a hosted scanner subscription or a claim that any named company is vulnerable.

## Development

```powershell
npm install
npm test
npm run build
```

## References

- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography)
- [FIPS 203: ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [FIPS 204: ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [FIPS 205: SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- [NIST Crypto Agility](https://csrc.nist.gov/Projects/crypto-agility)
- [OpenSSL 3.5 TLS configuration reference](https://docs.openssl.org/3.5/man3/SSL_CONF_cmd/)

## License

Apache-2.0. See [LICENSE](LICENSE).
