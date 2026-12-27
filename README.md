# PQC Workbench

Local-first cryptographic inventory and post-quantum migration planning for engineering teams.

**Current scope:** a heuristic source/configuration scanner, a staged OpenSSL-backed TLS planning aid, and a web demo using clearly labeled sample data. The web app does not receive source code or run scans on a user's behalf.

## Try the web demo

The hosted interface is a sample workspace. Its findings are illustrative and are not connected to a real repository.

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

The CLI runs locally and does not make network requests. It skips dependency/build folders, hidden folders, symbolic links, binary-looking files, and files over 1 MiB. The report includes paths and line numbers but not source snippets.

## Accuracy and security boundaries

- Matches are heuristic candidates. A match does not establish that a cryptographic operation is active, exposed, or vulnerable.
- A PQC algorithm name in source does not prove a correct or effective deployment.
- The planning aid is limited to staged TLS key-exchange work for OpenSSL-backed services. It does not generate or modify production configuration.
- Validate your actual build, terminator, clients, negotiated groups, performance, and rollback path with a qualified engineer.
- Never share private keys, credentials, production configs, or proprietary source in public issues.
- The hosted web demo uses bundled sample data. It has no account, upload, analytics, or scan API.

## Development

```powershell
npm install
npm test
npm run build
```

## References

- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography)
- [NIST Crypto Agility](https://csrc.nist.gov/Projects/crypto-agility)
- [OpenSSL 3.5 TLS configuration reference](https://docs.openssl.org/3.5/man3/SSL_CONF_cmd/)

## License

Apache-2.0. See [LICENSE](LICENSE).
