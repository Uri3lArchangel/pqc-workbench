# PQC Chain build evidence

The chain implementation is in the separate [PQC Chain source
repository](https://github.com/Uri3lArchangel/pqc-chain). The current build is
a local integration prototype. It demonstrates a public transfer path and a
ten-validator CometBFT localhost run:

- ephemeral ML-DSA-65 signing and signature verification;
- chain ID, sender-key/address binding, nonce, balance, and overflow checks;
- deterministic transaction, state, and hash-linked block commitments;
- atomic block application, durable binary block records, and full replay
  verification;
- V2 count-bound account Merkle roots with inclusion and non-inclusion proofs;
- a ten-validator, twenty-process localhost integration. A fresh run passed a
  transfer, supervised restart of one validator/app pair, catch-up, and replay
  verification of all ten stores on one host.

The repository's README has reproducible commands for the standalone demo and
the localnet transfer. It requires Go 1.27 or newer. The network integration
pins CometBFT v0.40.1 and Pebble v2.1.7.

This is measurable implementation progress, not a public testnet. The local
integration has peer networking and validator consensus only within a single
host rehearsal. It has no EVM execution, contract deployment, fees, production
key custody, shielded transactions, or multi-machine operation. It must not be
used with real funds, production keys, confidential data, or production
systems. The next milestones are adversarial recovery testing, independent
review, multi-machine operation, and later EVM integration, subject to funding
and specialist availability.

See [technology direction](https://github.com/Uri3lArchangel/pqc-chain/blob/main/docs/tech-stack.md)
for the Go and CometBFT integration choices, and
[prototype scope](https://github.com/Uri3lArchangel/pqc-chain/blob/main/docs/prototype-scope.md)
for deferred work and build gates.
