# PQC Chain build evidence

The first chain implementation is in the separate [PQC Chain source
repository](https://github.com/Uri3lArchangel/pqc-chain). It is a local,
single-process prototype that demonstrates one public transfer path:

- ephemeral ML-DSA-65 signing and signature verification;
- chain ID, sender-key/address binding, nonce, balance, and overflow checks;
- deterministic transaction, state, and hash-linked block commitments;
- atomic block application and full replay verification of a saved public
  ledger.

The repository's README has reproducible commands for running the demo and
verifying the ledger. It requires Go 1.27 or newer and currently has no
third-party modules.

This is measurable implementation progress, not a live blockchain network.
The prototype has no peer networking, mempool, validator consensus, EVM,
contract deployment, fees, key persistence, private transactions, or production
key custody. It must not be used with real funds, production keys, confidential
data, or production systems. The ten-validator testnet remains the next
milestone, subject to framework integration, expert review, and funding.

See [technology direction](https://github.com/Uri3lArchangel/pqc-chain/blob/main/docs/tech-stack.md)
for the Go choice and the CometBFT/Cosmos EVM candidates, and
[prototype scope](https://github.com/Uri3lArchangel/pqc-chain/blob/main/docs/prototype-scope.md)
for deferred work and build gates.
