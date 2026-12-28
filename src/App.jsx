import { useEffect, useRef, useState } from 'react';

const GITHUB_URL = 'https://github.com/Uri3lArchangel/pqc-workbench';
const ENTERPRISE_DOC_URL = `${GITHUB_URL}/blob/main/docs/enterprise-readiness.md`;
const MARKET_DOC_URL = `${GITHUB_URL}/blob/main/docs/pricing-and-market-entry.md`;

const sampleFindings = [
  { system: 'payments-api', detail: 'RSA-OAEP', purpose: 'Key wrapping', owner: 'M. Okafor', state: 'Review' },
  { system: 'edge-gateway', detail: 'X25519 · ML-KEM', purpose: 'TLS key exchange', owner: 'S. Chen', state: 'Staging' },
  { system: 'signing-worker', detail: 'ECDSA P-256', purpose: 'Artifact signing', owner: 'A. Bello', state: 'Plan' },
];

function ArrowIcon({ diagonal = false }) {
  return diagonal ? <span className="arrow diagonal" aria-hidden="true">↗</span> : <span className="arrow" aria-hidden="true">→</span>;
}

function BrandMark() {
  return <img className="brand-mark" src="/brand/pqc-workbench-icon.svg" alt="" />;
}

function DownloadIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.75v9.1m0 0 3.25-3.25M10 11.85 6.75 8.6M3.4 13.5v2.8h13.2v-2.8" /></svg>;
}

const useCasePlans = {
  tls: {
    name: 'TLS and API key establishment', shortName: 'TLS / API',
    standard: 'ML-KEM (FIPS 203), evaluated through a supported hybrid key-exchange option where both peers allow it.',
    fit: 'ML-KEM establishes a shared secret. The exact hybrid group and implementation depend on the TLS terminator, library build, and client support.',
    steps: [
      ['Map the connection', 'Identify TLS terminators, proxies, client populations, library builds, and the current handshake baseline.'],
      ['Check supported choices', 'Compare the protocol and provider options already supported by both ends. Do not assume a library version enables a group by default.'],
      ['Pilot in staging', 'Enable the selected supported path in a representative non-production environment and verify the negotiated group.'],
      ['Review rollout evidence', 'Measure interoperability, handshake size, latency, CPU, failure behavior, monitoring, and rollback before change approval.'],
    ],
    refs: [{ label: 'NIST FIPS 203 · ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' }, { label: 'OpenSSL TLS configuration', url: 'https://docs.openssl.org/3.5/man3/SSL_CONF_cmd/' }],
  },
  signing: {
    name: 'Application and artifact signing', shortName: 'Signing',
    standard: 'ML-DSA (FIPS 204) or SLH-DSA (FIPS 205), selected against the signing ecosystem and operational requirements.',
    fit: 'These are post-quantum digital signature standards. They do not replace key establishment or symmetric data encryption.',
    steps: [
      ['Map what is signed', 'List artifacts, documents, update packages, identities, signing services, and every verifier.'],
      ['Check implementation support', 'Verify maintained library, HSM, key-management, build, and verifier support for the selected standardized signature.'],
      ['Pilot end to end', 'Test signature creation, validation, revocation or rotation, compatibility, throughput, and larger signatures.'],
      ['Preserve trust and recovery', 'Plan key custody, dual-sign or transition policy where required, verifier rollout, incident response, and rollback.'],
    ],
    refs: [{ label: 'NIST FIPS 204 · ML-DSA', url: 'https://csrc.nist.gov/pubs/fips/204/final' }, { label: 'NIST FIPS 205 · SLH-DSA', url: 'https://csrc.nist.gov/pubs/fips/205/final' }],
  },
  pki: {
    name: 'Certificates and public key infrastructure', shortName: 'Certificates / PKI',
    standard: 'ML-DSA (FIPS 204) or SLH-DSA (FIPS 205) for signature roles, only where the CA, clients, and trust ecosystem support them.',
    fit: 'A certificate migration spans issuers, trust stores, protocols, devices, and operations. A standardized signature alone does not make a certificate ecosystem compatible.',
    steps: [
      ['Map the trust chain', 'Identify roots, intermediates, issuers, enrollment, relying parties, devices, and certificate lifetimes.'],
      ['Check ecosystem constraints', 'Confirm CA, protocol, browser or client, device, HSM, and trust-store support and certificate-size limits.'],
      ['Test a bounded chain', 'Issue and validate test certificates in a controlled environment across representative clients and services.'],
      ['Plan staged trust changes', 'Define rollover, dual-chain or transition behavior, revocation, monitoring, recovery, and owner approvals.'],
    ],
    refs: [{ label: 'NIST FIPS 204 · ML-DSA', url: 'https://csrc.nist.gov/pubs/fips/204/final' }, { label: 'NIST FIPS 205 · SLH-DSA', url: 'https://csrc.nist.gov/pubs/fips/205/final' }],
  },
  data: {
    name: 'Data encryption and key wrapping', shortName: 'Data encryption',
    standard: 'ML-KEM (FIPS 203) can establish a secret for a standardized key-establishment or envelope-encryption construction; symmetric cryptography still encrypts the data.',
    fit: 'Do not replace AES with ML-KEM. Use a maintained library and standardized composition for the KEM, KDF, and authenticated encryption roles.',
    steps: [
      ['Map data and keys', 'Record data lifetimes, encryption boundaries, key-encryption keys, data keys, backups, and recovery dependencies.'],
      ['Select the right primitive roles', 'Choose a standardized KEM only for key establishment and an approved symmetric AEAD for data encryption.'],
      ['Check key lifecycle support', 'Verify library, HSM, backup, rotation, recovery, and recipient compatibility for the exact construction.'],
      ['Test recovery and operations', 'Validate ciphertext formats, key rotation, failure recovery, performance, and rollback with test data.'],
    ],
    refs: [{ label: 'NIST FIPS 203 · ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' }],
  },
  messaging: {
    name: 'Messaging and end-to-end encryption', shortName: 'Messaging',
    standard: 'A protocol-defined post-quantum or hybrid key-establishment path, potentially using ML-KEM (FIPS 203) where the protocol and maintained implementation support it.',
    fit: 'There is no universal drop-in switch for end-to-end messaging. The full protocol, client fleet, identity, key distribution, downgrade behavior, and recovery model must be reviewed together.',
    steps: [
      ['Name the protocol and threat model', 'Document protocol version, clients, identity model, group behavior, device linking, and attacker assumptions.'],
      ['Follow protocol-maintainer guidance', 'Choose only a standardized path that the protocol and maintained libraries explicitly support.'],
      ['Test the whole client ecosystem', 'Verify enrollment, prekeys or key distribution, mixed-version behavior, downgrade resistance, groups, and recovery.'],
      ['Review with protocol specialists', 'Assess security properties, interoperability, performance, upgrade cadence, and rollback before deployment.'],
    ],
    refs: [{ label: 'NIST FIPS 203 · ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' }, { label: 'NIST PQC project', url: 'https://csrc.nist.gov/Projects/Post-Quantum-Cryptography' }],
  },
};

function App() {
  const [planOpen, setPlanOpen] = useState(false);
  const [selectedUseCase, setSelectedUseCase] = useState('tls');
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [browserScan, setBrowserScan] = useState({ status: 'idle' });
  const scanWorkerRef = useRef(null);
  const folderInputRef = useRef(null);
  const pathway = useCasePlans[selectedUseCase];

  useEffect(() => () => scanWorkerRef.current?.terminate(), []);

  function startBrowserScan(event) {
    const selection = event.currentTarget.files;
    if (!selection?.length) return;
    if (selection.length > 100_000) {
      event.currentTarget.value = '';
      setBrowserScan({ status: 'error', message: 'This selection exceeds the 100,000-entry safety limit. No files were scanned.' });
      return;
    }
    const selectedFiles = Array.from(selection);
    event.currentTarget.value = '';

    scanWorkerRef.current?.terminate();
    let worker;
    try {
      worker = new Worker(new URL('./scan.worker.js', import.meta.url), { type: 'module' });
    } catch {
      setBrowserScan({ status: 'error', message: 'The local scan worker could not start. No files were scanned.' });
      return;
    }
    scanWorkerRef.current = worker;
    setBrowserScan({ status: 'scanning', filesProcessed: 0, totalFiles: selectedFiles.length, findings: 0 });
    worker.onmessage = (message) => {
      if (message.data?.type === 'progress') {
        setBrowserScan({ status: 'scanning', ...message.data });
        return;
      }
      worker.terminate();
      scanWorkerRef.current = null;
      if (message.data?.type === 'complete') {
        setBrowserScan({ status: 'complete', report: message.data.report });
      } else {
        setBrowserScan({ status: 'error', message: message.data?.message || 'Scan failed. No report was created.' });
      }
    };
    worker.onerror = () => {
      worker.terminate();
      scanWorkerRef.current = null;
      setBrowserScan({ status: 'error', message: 'The local scan worker stopped unexpectedly. No report was created.' });
    };
    worker.postMessage({
      type: 'scan',
      files: selectedFiles.map((file) => ({
        file,
        relativePath: file.webkitRelativePath || file.name,
      })),
    });
  }

  function cancelBrowserScan() {
    scanWorkerRef.current?.terminate();
    scanWorkerRef.current = null;
    setBrowserScan({ status: 'cancelled' });
  }

  function downloadBrowserReport() {
    if (browserScan.status !== 'complete') return;
    const blobUrl = URL.createObjectURL(new Blob([JSON.stringify(browserScan.report, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'pqc-workbench-local-scan.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  }

  async function copyCommand() {
    const command = 'node packages/cli/pqc-workbench.mjs scan /path/to/your/repo';
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function downloadSample() {
    const data = {
      schemaVersion: '1.0',
      generatedAt: 'Illustrative sample only',
      workspace: 'Northstar demo (fictional)',
      findings: sampleFindings.map((finding, index) => ({
        id: `sample-${index + 1}`,
        system: finding.system,
        candidate: finding.detail,
        purpose: finding.purpose,
        owner: finding.owner,
        status: finding.state,
      })),
      limitations: [
        'This bundled sample does not come from a real repository or deployment.',
        'Candidate matches require engineering review and deployed-system validation.',
      ],
    };
    const blobUrl = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'pqc-workbench-sample-report.json';
    link.click();
    URL.revokeObjectURL(blobUrl);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2000);
  }

  function downloadPathwayBrief() {
    const lines = [
      `# PQC Workbench integration pathway: ${pathway.name}`,
      '',
      `## Standards pathway`,
      pathway.standard,
      '',
      `## Integration checks`,
      ...pathway.steps.map(([title, detail], index) => `${index + 1}. **${title}:** ${detail}`),
      '',
      `## Fit and boundary`,
      pathway.fit,
      'This brief maps a use case to published standards and review questions. It does not install a library, modify configuration, or deploy cryptography. Confirm provider, protocol, version, platform, and operational support in the customer environment.',
      '',
      '## References',
      ...pathway.refs.map((reference) => `- [${reference.label}](${reference.url})`),
    ].join('\n');
    const blobUrl = URL.createObjectURL(new Blob([lines], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `pqc-${selectedUseCase}-integration-pathway.md`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="PQC Workbench home">
          <img className="brand-wordmark" src="/brand/pqc-workbench-logo.svg" alt="PQC Workbench" />
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#workflow">Workflow</a>
          <a href="#services">Services</a>
          <a href="#pricing">Pricing</a>
          <a href="#quickstart">Quickstart</a>
          <a href="#trust">Trust</a>
        </nav>
        <div className="nav-actions">
          <a className="nav-github" href="/pqc-chain">PQC Chain</a>
          <a className="nav-github" href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub <ArrowIcon diagonal /></a>
          <a className="button button-small button-primary" href="#planner">Choose use case <ArrowIcon /></a>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
          <div className="hero-copy">
            <div className="eyebrow"><span className="pulse-dot" /> OPEN SOURCE · LOCAL FIRST · BUILT FOR ENGINEERS</div>
            <h1>Make the PQC migration <em>legible.</em></h1>
            <p className="hero-lede">Choose what you need to protect. Get a practical path to integrate an established post-quantum standard into your product, stack, or protocol.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#planner">Choose a use case <ArrowIcon /></a>
              <a className="button button-quiet" href="#local-scan">Inspect code locally <ArrowIcon /></a>
            </div>
            <div className="hero-proof">
              <div className="avatars" aria-hidden="true"><span>01</span><span>02</span><span>03</span></div>
              <span><strong>No repo upload.</strong> Browser and CLI scans run on your device.</span>
            </div>
          </div>

          <div className="hero-visual" aria-label="Illustrative sample inventory dashboard">
            <div className="visual-glow" />
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="hero-cube"><span>KEY</span><i /><i /><i /></div>
            <div className="floating-tag tag-top"><span className="tag-icon tag-lime">↗</span><span><b>Migration path</b><small>staged, reviewable</small></span></div>
            <div className="floating-tag tag-bottom"><span className="tag-icon tag-blue">⌘</span><span><b>Local scan</b><small>source stays on device</small></span></div>
            <div className="visual-caption"><span className="caption-lines" /><span>FROM CANDIDATE<br />TO CONFIDENT CHANGE</span></div>
          </div>
        </section>

        <section className="dashboard-wrap wrap" aria-labelledby="workspace-heading">
          <div className="dashboard-topline">
            <div><span className="tiny-label">SAMPLE WORKSPACE</span><h2 id="workspace-heading">Northstar platform</h2></div>
            <span className="sample-badge"><span /> DEMO DATA · FICTIONAL</span>
          </div>
          <div className="dashboard">
            <aside className="sidebar" aria-label="Sample workspace sections">
              <div className="side-brand"><BrandMark /><span>northstar</span></div>
              <span className="side-label">WORKSPACE</span>
              <a className="side-link active" href="#inventory"><span>▦</span> Overview</a>
              <a className="side-link" href="#inventory"><span>◎</span> Inventory <b>07</b></a>
              <a className="side-link" href="#workflow"><span>↗</span> Migration paths</a>
              <a className="side-link" href="#quickstart"><span>⌘</span> Integrations</a>
              <div className="sidebar-note"><span className="tiny-shield">✓</span><div><b>Local by default</b><small>Sample view only</small></div></div>
            </aside>
            <div className="dash-content" id="inventory">
              <div className="dash-heading">
                <div><span className="tiny-label">SAMPLE SNAPSHOT · NOT LIVE</span><h3>Migration overview</h3></div>
                <button className="outline-button" type="button" onClick={downloadSample}><DownloadIcon /> {downloaded ? 'Downloaded' : 'Export sample'}</button>
              </div>
              <div className="metric-grid">
                <article className="metric-card"><span className="metric-icon purple">▦</span><small>Systems mapped</small><strong>12</strong><span className="metric-foot">across 4 services</span></article>
                <article className="metric-card"><span className="metric-icon amber">⌁</span><small>Review candidates</small><strong>07</strong><span className="metric-foot">heuristic matches</span></article>
                <article className="metric-card"><span className="metric-icon green">↗</span><small>Plans in progress</small><strong>03</strong><span className="metric-foot">staging and review</span></article>
              </div>
              <div className="table-panel">
                <div className="table-heading"><div><h4>Recent inventory</h4><p>Illustrative rows · not live scan results</p></div><button className="text-button" type="button" onClick={downloadSample}>Download JSON <ArrowIcon /></button></div>
                <div className="table-scroll">
                  <table>
                    <thead><tr><th>SYSTEM</th><th>CANDIDATE</th><th>PURPOSE</th><th>OWNER</th><th>STATE</th></tr></thead>
                    <tbody>{sampleFindings.map((finding) => (
                      <tr key={finding.system}>
                        <td><span className="system-icon">{finding.system.slice(0, 1).toUpperCase()}</span><b>{finding.system}</b></td>
                        <td><span className="mono-pill">{finding.detail}</span></td>
                        <td>{finding.purpose}</td>
                        <td><span className="owner-dot">{finding.owner.split(' ').map((part) => part[0]).join('')}</span>{finding.owner}</td>
                        <td><span className={`status status-${finding.state.toLowerCase()}`}><i />{finding.state}</span></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <div className="sample-disclaimer"><span>i</span> This workspace is a visual example. The web app doesn’t connect to a repository or deployment.</div>
              </div>
            </div>
          </div>
        </section>

        <section className="browser-scan-section wrap" id="local-scan">
          <div className="browser-scan-heading">
            <div><span className="eyebrow"><span className="pulse-dot" /> NO INSTALL · LOCAL BROWSER SCAN</span><h2>Choose a folder.<br />Keep source on your device.</h2></div>
            <p>Select a code folder in Chrome or Edge. The scan runs in a browser worker, reads only selected files, and creates a report locally. The scan sends no files to a server.</p>
          </div>
          <div className="browser-scan-panel">
            <div className="browser-scan-actions">
              <div><span className="tiny-label">LOCAL HEURISTIC SCAN</span><h3>Find candidates and get next steps</h3><p>Use this for an early inventory. Findings need review; the public hosted scan is not qualified for regulated source code.</p></div>
              <input ref={folderInputRef} className="browser-scan-input" type="file" multiple webkitdirectory="" directory="" onChange={startBrowserScan} aria-label="Choose a folder to scan" />
              {browserScan.status === 'scanning' ? <button className="button button-quiet" type="button" onClick={cancelBrowserScan}>Cancel scan</button> : <button className="button button-primary" type="button" onClick={() => folderInputRef.current?.click()}>Choose code folder <ArrowIcon /></button>}
            </div>
            <p className="browser-scan-privacy"><strong>Local handling:</strong> selected file contents are read in memory and are not uploaded or stored by this page. Reports include relative paths and line numbers, not source snippets. Use a customer-controlled, independently reviewed deployment for regulated workloads.</p>

            {browserScan.status === 'scanning' && <div className="browser-scan-progress" role="status" aria-live="polite"><div><strong>Scanning locally…</strong><span>{browserScan.filesProcessed || 0} / {browserScan.totalFiles} selected entries · {browserScan.findings || 0} candidates</span></div><progress max={browserScan.totalFiles || 1} value={browserScan.filesProcessed || 0} /></div>}
            {browserScan.status === 'cancelled' && <div className="browser-scan-message" role="status">Scan cancelled. No report was created.</div>}
            {browserScan.status === 'error' && <div className="browser-scan-message browser-scan-error" role="alert">{browserScan.message}</div>}

            {browserScan.status === 'complete' && <div className="browser-scan-results" aria-live="polite">
              <div className="browser-scan-results-heading"><div><span className="tiny-label">LOCAL REPORT · HEURISTIC CANDIDATES</span><h3>Review the evidence before planning a change</h3></div><button className="outline-button" type="button" onClick={downloadBrowserReport}><DownloadIcon /> Download JSON</button></div>
              <div className="browser-scan-metrics"><article><span>Files scanned</span><strong>{browserScan.report.filesScanned.toLocaleString()}</strong></article><article><span>Files skipped</span><strong>{browserScan.report.filesSkipped.toLocaleString()}</strong></article><article><span>Candidate matches</span><strong>{browserScan.report.findings.length.toLocaleString()}</strong></article></div>
              {browserScan.report.findings.length === 0 ? <p className="browser-scan-empty">{browserScan.report.filesScanned === 0 ? 'No supported source/config files were scanned. Choose a folder with code or configuration files.' : 'No candidate matches found. This does not prove that cryptography is absent.'}</p> : <div className="browser-scan-findings"><div className="browser-scan-table-wrap"><table><thead><tr><th>FILE</th><th>LINE</th><th>OBSERVATION</th><th>RECOMMENDED NEXT STEP</th></tr></thead><tbody>{browserScan.report.findings.slice(0, 200).map((finding, index) => <tr key={`${finding.file}-${finding.line}-${finding.ruleId}-${index}`}><td><code>{finding.file}</code></td><td>{finding.line}</td><td>{finding.label}</td><td>{finding.recommendedAction}</td></tr>)}</tbody></table></div>{browserScan.report.findings.length > 200 && <p className="browser-scan-truncated">Showing 200 candidates here. The downloaded report contains the full bounded result.</p>}</div>}
              <p className="browser-scan-limitations">A match is not proof of active use or vulnerability. A PQC name is not proof of correct deployment. Files outside supported extensions, ignored folders, binary files, and oversized files are not evaluated.</p>
            </div>}
          </div>
        </section>

        <section className="workflow-section wrap" id="workflow">
          <div className="section-heading">
            <div><span className="eyebrow">A MIGRATION WORKFLOW, NOT A MAGIC BUTTON</span><h2>One clear step at a time.</h2></div>
            <p>Discovery, use-case selection, staged integration, and evidence in one reviewable loop. Each pathway starts with the job the cryptography needs to do.</p>
          </div>
          <div className="workflow-grid">
            <article className="workflow-card"><span className="step-number">01</span><span className="workflow-icon scan-icon">⌕</span><h3>Find candidates</h3><p>Run the CLI on your machine to locate candidate crypto references and library mentions in source and config files.</p><span className="card-note"><i /> Local scan · no upload</span></article>
            <article className="workflow-card"><span className="step-number">02</span><span className="workflow-icon plan-icon">⌘</span><h3>Match the cryptographic job</h3><p>Map key establishment, signatures, PKI, data encryption, or messaging to relevant standards and compatible maintained libraries.</p><span className="card-note"><i /> Standards pathway · fit checks</span></article>
            <article className="workflow-card"><span className="step-number">03</span><span className="workflow-icon verify-icon">✓</span><h3>Integrate and verify</h3><p>Implement in the customer’s stack, then test interoperability, performance, failure behavior, monitoring, and rollback in staging.</p><span className="card-note"><i /> Customer change control</span></article>
          </div>
        </section>

        <section className="planner-section" id="planner">
          <div className="planner-grid wrap">
            <div className="planner-copy">
              <span className="eyebrow"><span className="pulse-dot" /> USE-CASE PATHWAY BUILDER</span>
              <h2>Pick the job.<br /><em>Plan the fit.</em></h2>
              <p>Start with the cryptographic job your system needs. PQC Workbench maps it to established standards and integration checks for the stack you already use.</p>
              <label className="use-case-label" htmlFor="use-case-select">What are you protecting?</label>
              <select id="use-case-select" className="use-case-select" value={selectedUseCase} onChange={(event) => setSelectedUseCase(event.target.value)}>
                {Object.entries(useCasePlans).map(([key, plan]) => <option key={key} value={key}>{plan.name}</option>)}
              </select>
              <button className="button button-primary" type="button" onClick={() => setPlanOpen((open) => !open)} aria-expanded={planOpen} aria-controls="plan-steps">
                {planOpen ? 'Hide integration path' : `Build ${pathway.shortName} path`} <ArrowIcon />
              </button>
              <span className="plan-boundary">Published standards and maintained implementations · guidance only</span>
            </div>
            <div className={`plan-card ${planOpen ? 'plan-card-open' : ''}`} id="plan-steps">
              <div className="plan-card-top"><span className="terminal-dot"><i /><i /><i /></span><span>use-case-pathway.md</span><span className="plan-readonly">GUIDANCE</span></div>
              <div className="plan-intro"><span className="plan-kicker">SELECTED USE CASE</span><h3>{pathway.name}</h3><p>{pathway.standard}</p></div>
              {planOpen ? <>
                <ol className="plan-list">{pathway.steps.map(([title, detail], index) => <li key={title}><span className="plan-index">0{index + 1}</span><div><b>{title}</b><p>{detail}</p></div></li>)}</ol>
                <div className="plan-callout"><span>!</span><p>{pathway.fit} Standardized algorithms are public and established; the chosen library, configuration, and deployment still need compatibility checks and qualified review.</p></div>
                <div className="plan-download-row"><button className="outline-button" type="button" onClick={downloadPathwayBrief}><DownloadIcon /> Download integration brief</button><span>Markdown · generated in your browser</span></div>
                <div className="plan-card-footer"><span>Review and test in your environment</span><span className="plan-references">{pathway.refs.map((reference) => <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer">{reference.label} <ArrowIcon diagonal /></a>)}</span></div>
              </> : <div className="plan-preview"><span>01</span><p>Build this pathway to see the standards, integration checks, and deployment questions for {pathway.name.toLowerCase()}.</p></div>}
            </div>
          </div>
        </section>

        <section className="service-section wrap" id="services">
          <div className="service-heading">
            <div><span className="eyebrow">CUSTOMER-LED INTEGRATION</span><h2>Use case first.<br />Migration with control.</h2></div>
            <p>For payment APIs and financial infrastructure, start with the cryptographic job, choose an established standard that fits the existing stack, and integrate through an agreed non-production pilot. Review evidence with the customer’s engineering and security teams before any production change.</p>
          </div>
          <div className="service-grid">
            <article><span className="service-number">01</span><h3>Map crypto use</h3><p>Identify where key establishment, signatures, certificates, and symmetric encryption appear, and record what evidence supports each finding.</p><span className="service-deliverable">DELIVERABLE · INVENTORY + COVERAGE GAPS</span></article>
            <article><span className="service-number">02</span><h3>Prioritize a path</h3><p>Connect systems, owners, dependencies, compatibility needs, and data lifetimes to a staged migration roadmap.</p><span className="service-deliverable">DELIVERABLE · REVIEWABLE ROADMAP</span></article>
            <article><span className="service-number">03</span><h3>Prove a pilot</h3><p>Test a selected non-production service for negotiated algorithms, interoperability, performance, monitoring, and rollback.</p><span className="service-deliverable">DELIVERABLE · PILOT EVIDENCE</span></article>
          </div>
          <div className="service-boundary">
            <span className="service-boundary-label">CURRENT MATURITY</span>
            <p>The planner guides selection and integration of established post-quantum standards; it does not invent algorithms or automatically modify a system. The source scanner remains an early heuristic tool. Paid implementation needs customer-approved handling, a compatible maintained library, and qualified engineering review. Never send keys, secrets, or confidential source to the public repo or demo.</p>
            <a href={ENTERPRISE_DOC_URL} target="_blank" rel="noreferrer">Read the readiness requirements <ArrowIcon diagonal /></a>
          </div>
        </section>

        <section className="pricing-section wrap" id="pricing">
          <div className="pricing-heading">
            <div><span className="eyebrow">DESIGN-PARTNER PRICING</span><h2>Start small.<br />Prove the boundary.</h2></div>
            <p>Indicative service ranges in USD. Begin with one customer-selected cryptographic use case and a bounded integration scope; the exact standard and maintained implementation depend on the existing stack.</p>
          </div>
          <div className="pricing-grid">
            <article className="pricing-card">
              <span className="pricing-kicker">OPEN SOURCE</span>
              <h3>Community</h3>
              <p className="pricing-amount">$0</p>
              <p className="pricing-description">Use the local CLI and planning aid for self-directed discovery.</p>
              <ul><li>Runs on your machine</li><li>Heuristic source/config matches</li><li>No hosted scan or support SLA</li></ul>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer">Get the CLI <ArrowIcon diagonal /></a>
              <span className="pricing-status">AVAILABLE · EARLY PROTOTYPE</span>
            </article>
            <article className="pricing-card pricing-featured">
              <span className="pricing-kicker">FIRST PAID ENGAGEMENT</span>
              <h3>Readiness sprint</h3>
              <p className="pricing-amount">$2.5k–$4k <small>design partners</small></p>
              <p className="pricing-description">A two-week review of one product, one cryptographic use case, and up to ten agreed service boundaries.</p>
              <ul><li>Customer-run evidence collection</li><li>Standards and implementation fit review</li><li>Integration roadmap plus pilot scope</li></ul>
              <a href={MARKET_DOC_URL} target="_blank" rel="noreferrer">See the proposed scope <ArrowIcon diagonal /></a>
              <span className="pricing-status">PROPOSED · REQUIRES QUALIFIED REVIEWER</span>
            </article>
            <article className="pricing-card">
              <span className="pricing-kicker">STAGING ONLY</span>
              <h3>Integration pilot</h3>
              <p className="pricing-amount">$10k–$25k <small>per boundary</small></p>
              <p className="pricing-description">A four-to-six-week, partner-led pilot for one non-production use case and service boundary.</p>
              <ul><li>Supported standard and library integration</li><li>Interoperability, performance, and rollback evidence</li><li>Customer change control before production</li></ul>
              <a href={MARKET_DOC_URL} target="_blank" rel="noreferrer">Review pilot details <ArrowIcon diagonal /></a>
              <span className="pricing-status">PARTNER-LED · NOT AUTOMATIC MIGRATION</span>
            </article>
          </div>
          <div className="pricing-retainer">
            <div><span className="pricing-kicker">AFTER A SUCCESSFUL PILOT</span><h3>Migration partner support</h3><p>One team and one active workstream, scoped monthly with a three-month minimum.</p></div>
            <strong>$5k–$12k <small>/ month</small></strong>
          </div>
          <div className="pricing-boundary">
            <span className="pricing-boundary-label">WHAT IS NOT FOR SALE YET</span>
            <p>The web planner provides use-case guidance, not a turnkey integration service. There is no hosted production integration or scanner subscription today. The dashboard is fictional and browser/CLI scanning remains heuristic. Customer-hosted automation needs access controls, auditability, measured coverage, specialist review, and independent security work.</p>
            <a href={MARKET_DOC_URL} target="_blank" rel="noreferrer">Read market focus and scope <ArrowIcon diagonal /></a>
          </div>
        </section>

        <section className="quickstart-section wrap" id="quickstart">
          <div className="quickstart-copy"><span className="eyebrow">OPEN SOURCE STARTER</span><h2>Keep the source<br />where it belongs.</h2><p>Clone the repo, install dependencies, and scan a local folder. The first release reports file paths and line numbers, never source snippets.</p><a className="button button-primary" href={GITHUB_URL} target="_blank" rel="noreferrer">View the GitHub repo <ArrowIcon diagonal /></a></div>
          <div className="terminal-card">
            <div className="terminal-head"><div><i /><i /><i /></div><span>LOCAL TERMINAL</span><span className="terminal-lock">⌑ &nbsp;ON DEVICE</span></div>
            <div className="terminal-code"><span className="code-muted"># Clone the open-source workbench</span><br /><span className="code-prompt">$</span> git clone https://github.com/Uri3lArchangel/pqc-workbench.git<br /><span className="code-prompt">$</span> cd pqc-workbench<br /><span className="code-prompt">$</span> npm install<br /><span className="code-prompt">$</span> node packages/cli/pqc-workbench.mjs scan <span className="code-variable">./your-repo</span><br /><br /><span className="code-ok">✓</span> <span className="code-muted">Local scan · source files stay here</span></div>
            <button className="copy-button" type="button" onClick={copyCommand} aria-label="Copy local scan command">{copied ? 'Copied' : 'Copy scan command'} <span>⧉</span></button>
          </div>
        </section>

        <section className="trust-section wrap" id="trust">
          <div className="trust-heading"><span className="eyebrow">BUILT AROUND REVIEW AND CONTROL</span><h2>Security starts with<br />honest boundaries.</h2></div>
          <div className="trust-list">
            <article><span className="trust-number">01</span><div><h3>Local-first by design</h3><p>The browser scanner reads selected files in a local worker and the CLI runs on your machine. There is no upload or server-side scan endpoint.</p></div><span className="trust-check">✓</span></article>
            <article><span className="trust-number">02</span><div><h3>Candidate matches, clearly labeled</h3><p>Heuristic matches need human review. A source reference alone can’t establish live behavior or risk.</p></div><span className="trust-check">✓</span></article>
            <article><span className="trust-number">03</span><div><h3>Use established standards</h3><p>Pathways point to published standards and maintained implementations for the selected cryptographic role. They don’t invent algorithms or certify a deployment.</p></div><span className="trust-check">✓</span></article>
          </div>
        </section>

        <section className="standards-band">
          <div className="wrap standards-inner"><div><span className="eyebrow">GROUNDED IN PUBLIC GUIDANCE</span><h2>Follow the standards. Test the stack.</h2></div><div className="standard-links"><a href="https://csrc.nist.gov/Projects/Post-Quantum-Cryptography" target="_blank" rel="noreferrer">NIST PQC <ArrowIcon diagonal /></a><a href="https://csrc.nist.gov/Projects/crypto-agility" target="_blank" rel="noreferrer">NIST Crypto Agility <ArrowIcon diagonal /></a><a href="https://docs.openssl.org/3.5/man3/SSL_CONF_cmd/" target="_blank" rel="noreferrer">OpenSSL 3.5 <ArrowIcon diagonal /></a></div></div>
        </section>
      </main>

      <footer className="footer wrap"><a className="brand" href="#top" aria-label="PQC Workbench home"><img className="footer-wordmark" src="/brand/pqc-workbench-logo.svg" alt="PQC Workbench" /></a><span>Open-source tools for a careful migration.</span><div><a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a><a href="#trust">Security boundaries</a><a href="https://csrc.nist.gov/Projects/Post-Quantum-Cryptography" target="_blank" rel="noreferrer">NIST guidance</a></div><small>© 2026 PQC Workbench · Sample data is fictional</small></footer>
    </div>
  );
}

export default App;
