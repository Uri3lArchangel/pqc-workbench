import { useEffect, useState } from 'react';
import { clearDemoSession, createDemoSession, demoEnvelopeStats, openDemoMessage, sealDemoMessage } from './chainCrypto.js';
import { calculateSignatureCapacity } from './chainSizing.js';

const GITHUB_URL = 'https://github.com/Uri3lArchangel/pqc-workbench';
const DOCUMENTS_URL = `${GITHUB_URL}/tree/main/docs/pqc-chain`;
const DEFAULT_MESSAGE = 'Hello. This message is sealed for the recipient in this browser.';

function Arrow() {
  return <span className="chain-arrow" aria-hidden="true">↗</span>;
}

function ChainMark() {
  return <img className="chain-mark" src="/brand/pqc-chain-icon.svg" alt="" />;
}

function PqcChainPage() {
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [envelope, setEnvelope] = useState(null);
  const [recovered, setRecovered] = useState(null);
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState('Generate a fresh demo session to begin.');
  const [error, setError] = useState('');
  const [transactionsPerSecond, setTransactionsPerSecond] = useState('100');
  const [signaturesPerTransaction, setSignaturesPerTransaction] = useState('1');
  const [activeKeys, setActiveKeys] = useState('1000000');

  useEffect(() => {
    document.title = 'PQC Chain research prototype — Standards before claims';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', 'A post-quantum chain research proposal with a browser-local ML-KEM and ML-DSA message-encryption demo. No live network or token.');
  }, []);

  async function generateSession() {
    setBusy('keys');
    setError('');
    setEnvelope(null);
    setRecovered(null);
    clearDemoSession(session);
    try {
      const nextSession = await createDemoSession();
      setSession(nextSession);
      setStatus('Fresh recipient and sender keys are ready in this browser tab.');
    } catch (cause) {
      setSession(null);
      setError(cause instanceof Error ? cause.message : 'Key generation failed.');
      setStatus('The demo session could not be created.');
    } finally {
      setBusy('');
    }
  }

  async function sealMessage() {
    setBusy('seal');
    setError('');
    setRecovered(null);
    try {
      const nextEnvelope = await sealDemoMessage(session, message);
      setEnvelope(nextEnvelope);
      setStatus('Message encrypted and signed locally. Nothing was sent to a server.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The message could not be sealed.');
      setStatus('Sealing failed.');
    } finally {
      setBusy('');
    }
  }

  async function openMessage() {
    setBusy('open');
    setError('');
    setRecovered(null);
    try {
      const plaintext = await openDemoMessage(session, envelope);
      setRecovered(plaintext);
      setStatus('ML-DSA signature verified, then AES-GCM authentication and decryption succeeded.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The message could not be opened.');
      setStatus('Verification or decryption failed.');
    } finally {
      setBusy('');
    }
  }

  function resetDemo() {
    clearDemoSession(session);
    setSession(null);
    setEnvelope(null);
    setRecovered(null);
    setMessage(DEFAULT_MESSAGE);
    setError('');
    setStatus('Demo session reset. Key bytes were cleared on a best-effort basis.');
  }

  const stats = envelope ? demoEnvelopeStats(envelope) : null;
  const busyLabel = busy === 'keys' ? 'Generating keys…' : busy === 'seal' ? 'Encrypting and signing…' : busy === 'open' ? 'Verifying and decrypting…' : '';

  return (
    <div className="chain-page">
      <header className="chain-topbar">
        <a className="chain-brand" href="/" aria-label="Return to PQC Workbench">
          <ChainMark />
          <span><img className="chain-wordmark" src="/brand/pqc-chain-logo.svg" alt="PQC Chain" /><small>RESEARCH PROTOTYPE</small></span>
        </a>
        <nav aria-label="PQC Chain navigation">
          <a href="#architecture">Architecture</a>
          <a href="#continuity">Engine</a>
          <a href="#capacity">Capacity</a>
          <a href="#demo">Local demo</a>
          <a href="#token-design">Token design</a>
        </nav>
        <a className="chain-top-link" href="/">PQC Workbench <Arrow /></a>
      </header>

      <main>
        <section className="chain-hero">
          <div className="chain-hero-copy">
            <div className="chain-eyebrow"><span /> RESEARCH STAGE · NO LIVE CHAIN OR TOKEN</div>
            <h1>Post-quantum by design. <em>Proof before promises.</em></h1>
            <p className="chain-lede">A proposal for a settlement chain that uses standardized post-quantum cryptography for authenticated communication and transaction signing, with private transfers treated as a separate, review-gated research track.</p>
            <div className="chain-hero-actions">
              <a className="chain-button chain-button-primary" href="#demo">Try the local encryption demo <span aria-hidden="true">↓</span></a>
              <a className="chain-button chain-button-quiet" href={`${DOCUMENTS_URL}/whitepaper.md`} target="_blank" rel="noreferrer">Read the draft whitepaper <Arrow /></a>
            </div>
            <div className="chain-hero-note"><b>Working title:</b> PQC Chain. <span>No production network, token sale, or audited chain exists today.</span></div>
          </div>
          <div className="chain-hero-visual" aria-label="Illustration of public and private transaction lanes sharing a post-quantum consensus layer">
            <div className="chain-orbit chain-orbit-one" /><div className="chain-orbit chain-orbit-two" />
            <div className="chain-core"><span>POST-QUANTUM</span><b>Q</b><small>PROPOSED NETWORK</small></div>
            <div className="chain-node chain-node-public"><i /> PUBLIC LANE <small>visible state</small></div>
            <div className="chain-node chain-node-private"><i /> PRIVATE LANE <small>proof-gated research</small></div>
            <div className="chain-node chain-node-consensus"><i /> CONSENSUS <small>design gate open</small></div>
            <span className="chain-visual-caption">ONE STATE MACHINE · TWO DATA POLICIES</span>
          </div>
        </section>

        <section className="chain-standards" aria-label="Proposed cryptographic building blocks">
          <div><span>KEY ESTABLISHMENT</span><strong>ML-KEM-768</strong><small>NIST FIPS 203</small></div>
          <div><span>TRANSACTION SIGNATURES</span><strong>ML-DSA-65</strong><small>NIST FIPS 204</small></div>
          <div><span>MESSAGE ENCRYPTION</span><strong>AES-256-GCM</strong><small>HKDF-SHA-256 key derivation</small></div>
          <div><span>PRIVATE EXECUTION</span><strong>STARK candidate</strong><small>Not selected or implemented</small></div>
        </section>

        <section className="chain-capacity-section" id="capacity">
          <div className="chain-section-heading">
            <div><div className="chain-eyebrow">CAPACITY ESTIMATOR · EXACT SIGNATURE BYTES</div><h2>Count the bytes before setting a TPS target.</h2></div>
            <p>ML-DSA signature size is fixed by its NIST parameter set. This scenario estimates signature-history growth and key registry bytes; it does not predict throughput or total node storage.</p>
          </div>
          <div className="chain-capacity-card">
            <div className="chain-capacity-controls">
              <label>Transactions per second<input aria-label="Transactions per second" type="number" min="0" max="1000000" step="any" value={transactionsPerSecond} onChange={(event) => setTransactionsPerSecond(event.target.value)} /></label>
              <label>Signatures per transaction<input aria-label="Signatures per transaction" type="number" min="1" max="64" step="1" value={signaturesPerTransaction} onChange={(event) => setSignaturesPerTransaction(event.target.value)} /></label>
              <label>Registered signing keys<input aria-label="Registered signing keys" type="number" min="0" max="1000000000" step="1" value={activeKeys} onChange={(event) => setActiveKeys(event.target.value)} /></label>
            </div>
            {(() => {
              const tps = Number(transactionsPerSecond);
              const signatureCount = Number(signaturesPerTransaction);
              const keyCount = Number(activeKeys);
              const valid = Number.isFinite(tps) && tps >= 0 && tps <= 1_000_000
                && Number.isInteger(signatureCount) && signatureCount >= 1 && signatureCount <= 64
                && Number.isInteger(keyCount) && keyCount >= 0 && keyCount <= 1_000_000_000;
              const rows = valid ? calculateSignatureCapacity({ transactionsPerSecond: tps, signaturesPerTransaction: signatureCount, activeKeys: keyCount }) : [];
              const format = (value) => new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format(value);
              return valid ? (
                <div className="chain-capacity-table-wrap">
                  <table className="chain-capacity-table">
                    <thead><tr><th scope="col">Parameter set</th><th scope="col">NIST cat.</th><th scope="col">Public key</th><th scope="col">Signature</th><th scope="col">Raw signatures / day</th><th scope="col">One-peer bandwidth</th><th scope="col">Key registry</th></tr></thead>
                    <tbody>{rows.map((row) => <tr key={row.id}><th scope="row">{row.id}</th><td>{row.category}</td><td>{format(row.publicKeyBytes)} B</td><td>{format(row.signatureBytes)} B</td><td>{format(row.signatureDecimalGbPerDay)} GB</td><td>{format(row.oneHopMegabitsPerSecond)} Mbps</td><td>{format(row.registeredPublicKeyDecimalGb)} GB</td></tr>)}</tbody>
                  </table>
                </div>
              ) : <p className="chain-capacity-error" role="alert">Enter TPS from 0 to 1,000,000, 1–64 signatures per transaction, and 0–1,000,000,000 registered keys.</p>;
            })()}
            <div className="chain-capacity-notes">
              <p><strong>How to read this:</strong> values use decimal GB. “Raw signatures / day” assumes every transaction is retained with the selected number of fixed-size signatures. “One-peer bandwidth” assumes one copy is sent to one peer; validator fan-out and protocol overhead add more.</p>
              <p><strong>Not included:</strong> payloads, headers, indexes, state, block framing, consensus votes, snapshots, database overhead, replication, compression, pruning, or archival redundancy. A smaller signature set also does not prove higher TPS; verify the security target and benchmark the full protocol.</p>
            </div>
          </div>
        </section>

        <section className="chain-section" id="architecture">
          <div className="chain-section-heading">
            <div><div className="chain-eyebrow">01 · PROTOCOL DIRECTION</div><h2>One chain. Two visibility policies.</h2></div>
            <p>Encryption does not make public blockchain data private. The public lane stays inspectable. A private lane would post commitments and proofs, with sensitive payloads kept off-chain under a separately reviewed design.</p>
          </div>
          <div className="chain-lanes">
            <article className="chain-lane chain-lane-public">
              <div className="chain-lane-top"><span className="chain-lane-number">A</span><span className="chain-lane-badge">PROPOSED FIRST</span></div>
              <h3>Public settlement lane</h3>
              <p>Public transfers and application events with post-quantum transaction authentication. Every validator and client path must be covered before the chain can claim post-quantum integrity.</p>
              <ul><li>ML-DSA-65 transaction signatures</li><li>Peer channels use maintained TLS implementations and supported PQ or hybrid key establishment</li><li>Consensus signature migration is a release gate, not a later patch</li></ul>
            </article>
            <article className="chain-lane chain-lane-private">
              <div className="chain-lane-top"><span className="chain-lane-number">B</span><span className="chain-lane-badge">RESEARCH GATE</span></div>
              <h3>Private transfer lane</h3>
              <p>Selective disclosure through commitments and zero-knowledge proofs is a candidate direction. The proof system, hash assumptions, metadata leakage, and compliance model still need expert review.</p>
              <ul><li>Do not use pairing-based proofs for a post-quantum claim without a new security basis</li><li>Evaluate transparent STARK-style proofs and hash choices against quantum security margins</li><li>Amounts, timing, relayers, and network metadata can still leak information</li></ul>
            </article>
          </div>
          <div className="chain-design-note"><strong>Design decision:</strong> use existing standards and maintained implementations. No custom cipher, signature scheme, or anonymity primitive is proposed.</div>
        </section>

        <section className="chain-continuity-section" id="continuity">
          <div className="chain-section-heading">
            <div><div className="chain-eyebrow">02 · PROPOSED ENGINE</div><h2>Move keys without losing identity continuity.</h2></div>
            <p>The PQC Continuity Engine would stage, schedule, and record key migrations for accounts and services. Its edge is migration safety and audit evidence around vetted algorithms, not a new cryptographic primitive.</p>
          </div>
          <div className="chain-continuity-grid">
            <article><span>01 · PLAN</span><h3>Check the path first</h3><p>Map dependent clients and providers, test support for the target signature suite, and surface rollout blockers before any key changes.</p></article>
            <article><span>02 · PREPARE</span><h3>Bind the key handoff</h3><p>The current key authorizes a versioned transition. The replacement key proves possession over the same chain, identity, role, and activation policy.</p></article>
            <article><span>03 · ACTIVATE</span><h3>Cut over at finality</h3><p>Activate at a finalized boundary. After cutover, new actions require the new key; there is no automatic fallback to a retired key.</p></article>
            <article><span>04 · PROVE</span><h3>Keep an audit trail</h3><p>Record key lineage, policy version, activation height, and test evidence so operators can reconstruct what changed and when.</p></article>
          </div>
          <div className="chain-continuity-boundary"><strong>Scope boundary:</strong> only account and service signing are proposed as a first target. Validator-key rotation stays gated on a selected BFT protocol and an independent safety review. This engine is a design proposal; no migration code or transition tests exist yet.</div>
        </section>

        <section className="chain-demo-section" id="demo">
          <div className="chain-section-heading">
            <div><div className="chain-eyebrow">04 · INTERACTIVE LOCAL DEMO</div><h2>Set up a PQC message channel.</h2></div>
            <p>This simulates the cryptographic handshake locally: ML-KEM establishes a shared secret, HKDF derives an AES key, and ML-DSA authenticates the encrypted envelope.</p>
          </div>
          <div className="chain-demo-card">
            <div className="chain-demo-main">
              <div className="chain-demo-card-top"><div><span className="chain-demo-label">BROWSER-LOCAL SANDBOX</span><h3>Alice → Bob</h3></div><span className="chain-local-pill"><i /> NO NETWORK</span></div>
            <div className="chain-demo-step">
                <div className="chain-step-index">01</div>
                <div className="chain-step-content"><strong>Generate session keys</strong><p>This tab creates Bob’s ML-KEM-768 recipient keypair and Alice’s ML-DSA-65 signing keypair. The demo pins Alice’s verification key locally; it does not establish a real person or device identity.</p></div>
                <button className="chain-step-button" type="button" onClick={generateSession} disabled={Boolean(busy)}>{busy === 'keys' ? busyLabel : session ? 'Regenerate' : 'Generate keys'}</button>
              </div>
              <label className="chain-message-label" htmlFor="chain-message">Message to seal <span>Maximum 4 KiB</span></label>
              <textarea id="chain-message" value={message} maxLength={2000} onChange={(event) => { setMessage(event.target.value); setEnvelope(null); setRecovered(null); setError(''); }} placeholder="Write a harmless test message" />
              <div className="chain-demo-actions">
                <button className="chain-button chain-button-primary" type="button" onClick={sealMessage} disabled={!session || Boolean(busy)}>{busy === 'seal' ? busyLabel : 'Seal and sign message'}</button>
                <button className="chain-button chain-button-quiet" type="button" onClick={openMessage} disabled={!session || !envelope || Boolean(busy)}>{busy === 'open' ? busyLabel : 'Verify and open'}</button>
                <button className="chain-reset-button" type="button" onClick={resetDemo} disabled={Boolean(busy)}>Reset session</button>
              </div>
              <p className="chain-demo-status" role="status" aria-live="polite">{status}</p>
              {error && <p className="chain-demo-error" role="alert">{error}</p>}
              {recovered !== null && <div className="chain-recovered"><span>AUTHENTICATED PLAINTEXT</span><p>{recovered}</p></div>}
            </div>
            <aside className="chain-demo-side">
              <span className="chain-demo-label">ENVELOPE INSPECTION</span>
              <div className="chain-algorithm-list"><div><span>Key encapsulation</span><strong>ML-KEM-768</strong></div><div><span>Key derivation</span><strong>HKDF-SHA-256</strong></div><div><span>Authenticated encryption</span><strong>AES-256-GCM</strong></div><div><span>Sender authentication</span><strong>ML-DSA-65</strong></div></div>
              {session && <div className="chain-fingerprint"><span>Recipient key fingerprint</span><code>{session.recipientKeyId}</code><span>Sender key fingerprint</span><code>{session.senderKeyId}</code></div>}
              {stats ? <div className="chain-envelope-stats"><div><span>KEM ciphertext</span><strong>{stats.kemCiphertextBytes.toLocaleString()} B</strong></div><div><span>Encrypted message</span><strong>{stats.encryptedMessageBytes.toLocaleString()} B</strong></div><div><span>ML-DSA signature</span><strong>{stats.signatureBytes.toLocaleString()} B</strong></div></div> : <div className="chain-envelope-empty">Seal a message to inspect the public envelope sizes. Private keys never appear here.</div>}
            </aside>
          </div>
          <div className="chain-demo-boundary"><strong>Demo boundary:</strong> this page uses the JavaScript package @noble/post-quantum 0.8.1 and browser Web Crypto. The algorithms are standardized; this library integration is not FIPS 140 validated or independently audited. The sender key is generated and trusted only inside this demo session, so this is not real-world identity authentication. Do not enter real secrets or production data. Production work must use a customer-approved provider, key custody, protocol review, interoperability tests, and independent assessment.</div>
        </section>

        <section className="chain-token-section" id="token-design">
          <div className="chain-section-heading">
            <div><div className="chain-eyebrow">05 · ECONOMICS AND GOVERNANCE</div><h2>Build the network before selling a token.</h2></div>
            <p>The proposed PQC and PQC-void names are working labels. No ticker, allocation, supply, price, TGE, or token-sale terms are set.</p>
          </div>
          <div className="chain-token-grid">
            <article><span className="chain-token-number">01</span><h3>One native asset, if the network needs one</h3><p>Use one asset for fees and validator economics after the consensus model and legal structure are defined. Start governance with documented, reviewable controls rather than promising token-holder rule before the system exists.</p></article>
            <article><span className="chain-token-number">02</span><h3>Defer PQC-void</h3><p>A second governance coin adds capture, liquidity, and regulatory complexity without making transactions private. Private-lane fees can be researched through relayers or the same native asset with carefully designed privacy-preserving fee flows.</p></article>
            <article><span className="chain-token-number">03</span><h3>Gate any TGE on evidence</h3><p>Token issuance should wait for working public testnet, threat model, independent reviews, validator economics, jurisdiction-specific counsel, and a public risk disclosure. No return or price claims belong in the pitch.</p></article>
          </div>
        </section>

        <section className="chain-proof-section">
          <div className="chain-section-heading">
            <div><div className="chain-eyebrow">06 · HONEST READINESS</div><h2>What exists. What still has to be proven.</h2></div>
            <p>The Workbench is a separate open-source migration-planning project and a reference for the founder’s focus. It does not prove that this proposed chain is secure or production-ready.</p>
          </div>
          <div className="chain-proof-grid">
            <article className="chain-proof-card chain-proof-now"><span>EXISTS TODAY</span><ul><li>A browser-local ML-KEM and ML-DSA message demo</li><li>A published-standard integration and migration workbench</li><li>Draft continuity-engine, architecture, threat, and performance plans</li></ul></article>
            <article className="chain-proof-card chain-proof-next"><span>NOT YET PROVEN</span><ul><li>No implemented key-transition engine, consensus, or validator testnet</li><li>No production private lane or selected ZK system</li><li>No independent security audit or FIPS 140 validation</li><li>No users, chain revenue, token, or grant award claimed</li></ul></article>
          </div>
          <div className="chain-doc-links"><a href={`${DOCUMENTS_URL}/investor-brief.md`} target="_blank" rel="noreferrer">Investor brief <Arrow /></a><a href={`${DOCUMENTS_URL}/investor-deck.md`} target="_blank" rel="noreferrer">Investor deck draft <Arrow /></a><a href={`${DOCUMENTS_URL}/continuity-engine.md`} target="_blank" rel="noreferrer">Continuity engine design <Arrow /></a><a href={`${DOCUMENTS_URL}/technical-architecture.md`} target="_blank" rel="noreferrer">Technical architecture <Arrow /></a><a href={`${DOCUMENTS_URL}/performance-and-storage.md`} target="_blank" rel="noreferrer">Performance and storage plan <Arrow /></a><a href={`${DOCUMENTS_URL}/threat-model.md`} target="_blank" rel="noreferrer">Threat model <Arrow /></a><a href={`${DOCUMENTS_URL}/token-design.md`} target="_blank" rel="noreferrer">Token design <Arrow /></a></div>
        </section>
      </main>

      <footer className="chain-footer"><a href="/" className="chain-footer-brand" aria-label="PQC Chain research proposal"><ChainMark /><span>PQC Chain · research proposal</span></a><span>Public standards. Open questions. No investment offer.</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">View Workbench source <Arrow /></a></footer>
    </div>
  );
}

export default PqcChainPage;
