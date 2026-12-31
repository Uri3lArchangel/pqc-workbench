# PQC Workbench

PQC Workbench helps engineering teams choose an established post-quantum cryptographic path for a concrete use case, then plan and validate the integration in their own stack.

**Current scope:** an early heuristic source/configuration scanner plus use-case planning guidance for TLS key establishment, signing, certificates, data encryption, and messaging. The interactive planner maps each case to established standards and relevant integration checks; it does not implement or deploy cryptography. A separate research page includes a browser-local message demo using standardized algorithms, with its own limits described below. The dashboard uses clearly labeled fictional sample data. Browser scans run in a web worker and have no source upload endpoint; this project has not been validated for regulated production environments.

## Web demo status

The web app is available at [pqc-workbench.vercel.app](https://pqc-workbench.vercel.app/). Its dashboard is a fictional sample. Users can choose a use case to see a standards-based integration pathway and validation checklist. This is guidance only: it does not install libraries, edit configuration, or deploy algorithms. Users can also choose a folder for a bounded browser-local heuristic scan; selected files are read in a web worker, and the report is downloaded locally. The page has no account, analytics, upload endpoint, or server-side scan API. The public Vercel page is for evaluation only: do not use it with regulated source code. A customer-hosted, independently reviewed package is not available yet. To run the app locally, use `npm run dev`.

## PQC Chain research page

The separate /pqc-chain research page presents a proposed public settlement lane and a planned later shielded transaction domain. It includes a proposed key-continuity engine for staged, downgrade-resistant migrations, a local ML-KEM-768, HKDF-SHA-256, AES-256-GCM, and ML-DSA-65 message-envelope demo, plus a size-based estimator for signature bandwidth and storage. A separate [PQC Chain repository](https://github.com/Uri3lArchangel/pqc-chain) now contains the first runnable local ledger prototype: ML-DSA-65-authorized public transfers, deterministic commitments, block replay, and a CLI demo. It is single-process code, not a distributed chain or testnet. The continuity engine remains a design proposal with no implemented key-transition path. `npm run benchmark:pqc` runs a local JavaScript microbenchmark for ML-DSA keygen/sign/verify; it is not a chain or production-provider benchmark. The [build evidence](docs/pqc-chain/build-evidence.md), [continuity engine](docs/pqc-chain/continuity-engine.md), and [performance and storage plan](docs/pqc-chain/performance-and-storage.md) define the current evidence, proposed behavior, sizing formulas, and gates before speed or production claims. The message demo does not connect to a network or establish a real-world identity. There is no peer network, validator consensus, validator testnet, EVM execution, private transaction path, token, FIPS 140 validation, or independent integration audit. Do not use the demos with real secrets or production data.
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

## Scan without cloning

Open the web app to select a cryptographic use case and review its standards references and integration checks, or choose a code folder for a browser-local scan. The browser scan uses bounded file, byte, depth, entry, and finding limits, runs in a web worker, and does not send files to the server. It reports relative paths, line numbers, heuristic candidates, and review actions. The planner provides migration guidance, not a cryptographic implementation. The browser scanner is for early evaluation; public hosted JavaScript and the scanner have not been qualified for regulated workloads.

The CLI runs locally and does not make network requests. It skips dependency/build folders, hidden folders, symbolic links, binary-looking files, and files over 1 MiB. It scans at most 20,000 source files, 100,000 directory entries, 128 MiB of source, and 50,000 findings, with a maximum traversal depth of 32. It stops without returning a partial report if a limit is reached. The report contains relative paths and line numbers but not source snippets or the absolute scan root.

## Accuracy and security boundaries

- Matches are heuristic candidates. A match does not establish that a cryptographic operation is active, exposed, or vulnerable.
- A PQC algorithm name in source does not prove a correct or effective deployment.
- Algorithm selection depends on cryptographic role and deployment context: ML-KEM is for key establishment; ML-DSA and SLH-DSA are signature standards. Symmetric data encryption remains a separate function. Messaging and certificate migrations require protocol and ecosystem-specific review.
- The planner maps use cases to established standards and integration checks. It does not provide cryptographic implementations, generate or modify configuration, or deploy an algorithm.
- Validate your actual build, terminator, clients, negotiated groups, performance, and rollback path with a qualified engineer.
- The browser scan gives review prompts, not automatic fixes. It does not change configuration, connect to repositories, or deploy a migration.
- The public Vercel deployment serves the scanner code to the browser and is not a customer-controlled environment. Do not scan regulated source there.
- Never share private keys, credentials, production configs, or proprietary source in public issues.
- The hosted web demo uses bundled sample data. It has no account, upload, analytics, or scan API.

## For banks and critical infrastructure

The intended service is customer-controlled migration support: select the cryptographic use case, identify a compatible established standard and implementation, integrate it in the customer environment, and verify behavior through staging and change control. The current planner offers guidance only; paid implementation work needs qualified specialists and an agreed scope. See [enterprise readiness and service scope](docs/enterprise-readiness.md) for the target architecture and release gates.

## Market entry and proposed pricing

The proposed first beachhead is API-first payment infrastructure, starting with a customer-selected use case and a bounded, non-production integration pilot. [Pricing, target segments, outreach guidance, and service boundaries](docs/pricing-and-market-entry.md) are planning material; they do not represent a hosted production integration service or a claim that any named company is vulnerable.

The [funding and outreach plan](docs/funding-and-outreach.md) lists verified near-term programs, eligibility caveats, and outreach status. An NLnet eligibility inquiry, Antler pitch inquiry, and Ventures Platform funding application have been submitted. Kora’s Contact Sales form and a SeerBit discovery email have also been sent; each customer approach described the current prototype limits.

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
