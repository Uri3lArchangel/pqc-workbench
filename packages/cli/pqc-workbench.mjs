#!/usr/bin/env node
import { lstat, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const MAX_FILE_BYTES = 1024 * 1024;
const MAX_FILES = 20_000;
const MAX_ENTRIES = 100_000;
const MAX_DEPTH = 32;
const MAX_TOTAL_BYTES = 128 * 1024 * 1024;
const MAX_FINDINGS = 50_000;
const IGNORED_DIRS = new Set([
  '.git', '.next', '.nuxt', '.venv', 'coverage', 'dist', 'build', 'target',
  'node_modules', 'vendor', 'bin', 'obj', 'out', '.idea', '.vscode',
]);
const SOURCE_EXTENSIONS = new Set([
  '.c', '.cc', '.cpp', '.cs', '.go', '.h', '.hpp', '.java', '.js', '.jsx',
  '.kt', '.m', '.mm', '.php', '.py', '.rb', '.rs', '.scala', '.sh', '.swift',
  '.tf', '.toml', '.ts', '.tsx', '.xml', '.yaml', '.yml', '.json', '.conf',
  '.properties', '.mjs', '.cjs', '.env.example',
]);

const RULES = [
  {
    id: 'classical-public-key',
    label: 'Classical public-key candidate',
    category: 'review',
    pattern: /\bRSA\b|RSA[-_ ]?(?:OAEP|PSS|PKCS1)|\b(?:RS|PS)(?:256|384|512)\b|\b(?:ECDSA|ECDH|DSA|Diffie[- ]Hellman)\b|\bES(?:256|384|512)\b|\bEd(?:25519|448|DSA)\b|\b(?:X|Curve)25519\b|secp(?:256r1|384r1|521r1)/i,
  },
  {
    id: 'nist-pqc-name',
    label: 'PQC algorithm name mentioned',
    category: 'pqc-name',
    pattern: /\b(?:X25519MLKEM(?:512|768|1024)|ML[\s_-]?KEM(?:512|768|1024)?|ML[\s_-]?DSA(?:44|65|87)?|SLH[\s_-]?DSA(?:128|192|256)?|Kyber|Dilithium|SPHINCS\+?|Falcon|HQC)\b/i,
  },
  {
    id: 'crypto-library',
    label: 'Cryptography library or provider reference',
    category: 'inventory',
    pattern: /\b(?:OpenSSL|BouncyCastle|liboqs|wolfSSL|mbedTLS|boringssl|AWS-LC|cryptography)\b/i,
  },
];

function isSourceFile(filePath) {
  const fileName = path.basename(filePath).toLowerCase();
  if (fileName === '.env.example') return true;
  return SOURCE_EXTENSIONS.has(path.extname(fileName));
}

export async function scanDirectory(inputPath, {
  maxFileBytes = MAX_FILE_BYTES,
  maxFiles = MAX_FILES,
  maxEntries = MAX_ENTRIES,
  maxDepth = MAX_DEPTH,
  maxTotalBytes = MAX_TOTAL_BYTES,
  maxFindings = MAX_FINDINGS,
} = {}) {
  const limits = { maxFileBytes, maxFiles, maxEntries, maxDepth, maxTotalBytes, maxFindings };
  for (const [name, value] of Object.entries(limits)) {
    if (!Number.isSafeInteger(value) || value < 1) {
      throw new Error(`The ${name} scan limit must be a positive safe integer.`);
    }
  }

  const root = path.resolve(inputPath);
  const rootInfo = await lstat(root);
  if (!rootInfo.isDirectory() || rootInfo.isSymbolicLink()) {
    throw new Error('Scan target must be a real directory, not a symbolic link.');
  }
  const findings = [];
  let filesScanned = 0;
  let filesSkipped = 0;
  let entriesVisited = 0;
  let totalBytesScanned = 0;

  async function visit(directory, depth = 0) {
    if (depth > maxDepth) throw new Error(`Scan stopped at the ${maxDepth}-directory depth safety limit.`);
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0));

    for (const entry of entries) {
      entriesVisited += 1;
      if (entriesVisited > maxEntries) {
        throw new Error(`Scan stopped at the ${maxEntries.toLocaleString()} entry safety limit.`);
      }
      if (filesScanned + filesSkipped >= maxFiles) {
        throw new Error(`Scan stopped at the ${maxFiles.toLocaleString()} file safety limit.`);
      }

      const absolutePath = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) {
        filesSkipped += 1;
        continue;
      }
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
        await visit(absolutePath, depth + 1);
        continue;
      }
      if (!entry.isFile() || !isSourceFile(entry.name)) continue;

      let fileInfo;
      try {
        fileInfo = await lstat(absolutePath);
      } catch {
        filesSkipped += 1;
        continue;
      }
      if (!fileInfo.isFile() || fileInfo.isSymbolicLink() || fileInfo.size > maxFileBytes) {
        filesSkipped += 1;
        continue;
      }
      if (totalBytesScanned + fileInfo.size > maxTotalBytes) {
        throw new Error(`Scan stopped before exceeding the ${maxTotalBytes.toLocaleString()} byte cumulative source limit.`);
      }

      let content;
      try {
        content = await readFile(absolutePath);
      } catch {
        filesSkipped += 1;
        continue;
      }
      if (content.byteLength > maxFileBytes || content.includes(0)) {
        filesSkipped += 1;
        continue;
      }
      if (totalBytesScanned + content.byteLength > maxTotalBytes) {
        throw new Error(`Scan stopped before exceeding the ${maxTotalBytes.toLocaleString()} byte cumulative source limit.`);
      }
      filesScanned += 1;
      totalBytesScanned += content.byteLength;

      const text = content.toString('utf8');
      const relativePath = path.relative(root, absolutePath).split(path.sep).join('/');
      let lineStart = 0;
      let lineNumber = 1;
      while (lineStart <= text.length) {
        let lineEnd = text.indexOf('\n', lineStart);
        if (lineEnd < 0) lineEnd = text.length;
        const line = text.slice(lineStart, lineEnd).replace(/\r$/, '');
        for (const rule of RULES) {
          if (rule.pattern.test(line)) {
            if (findings.length >= maxFindings) {
              throw new Error(`Scan stopped at the ${maxFindings.toLocaleString()} finding safety limit. No partial report was returned.`);
            }
            findings.push({
              ruleId: rule.id,
              label: rule.label,
              category: rule.category,
              file: relativePath,
              line: lineNumber,
            });
          }
          rule.pattern.lastIndex = 0;
        }
        if (lineEnd === text.length) break;
        lineStart = lineEnd + 1;
        lineNumber += 1;
      }
    }
  }

  await visit(root);
  return {
    schemaVersion: '1.1',
    generatedAt: new Date().toISOString(),
    filesScanned,
    filesSkipped,
    totalBytesScanned,
    limits,
    findings,
    summary: {
      classicalPublicKeyCandidates: findings.filter((finding) => finding.category === 'review').length,
      pqcNameMentions: findings.filter((finding) => finding.category === 'pqc-name').length,
      cryptoLibraryReferences: findings.filter((finding) => finding.category === 'inventory').length,
    },
    limitations: [
      'Results are heuristic candidates, not proof that a cryptographic operation is active or vulnerable.',
      'A PQC algorithm name mention does not prove correct or effective PQC deployment.',
      'Files outside the supported extensions, hidden or ignored directories, symbolic links, binary-looking files, and oversized files are not evaluated.',
      'Review findings with a qualified engineer and validate behavior in the deployed system.',
    ],
  };
}

export function createOpenSslTlsPlan() {
  return [
    '# Staged PQC migration plan: OpenSSL-backed TLS',
    '',
    '> Planning aid only. This tool does not change configuration, deploy software, or certify security.',
    '',
    '## Before you change anything',
    '1. Inventory the TLS terminator, OpenSSL version/build, clients, proxies, load balancers, and certificate lifecycle.',
    '2. Confirm the exact runtime and build expose the intended PQ key-exchange groups; OpenSSL 3.5 documents ML-KEM and hybrid ECDH + ML-KEM TLS groups.',
    '3. Record current handshake success, latency, message sizes, CPU, memory, and failure rates as a baseline.',
    '',
    '## Staging sequence',
    '1. Create an isolated staging endpoint and a reversible configuration branch.',
    '2. Pilot a supported hybrid key-exchange group, such as `X25519MLKEM768`, only where both peers and the TLS terminator support it.',
    '3. Verify the negotiated group from both ends. Test legacy clients, middleboxes, MTU behavior, reconnects, and failure handling.',
    '4. Compare latency, CPU, memory, and handshake sizes against the baseline. Keep classical fallback behavior explicit and bounded by your compatibility policy.',
    '5. Review the results with the service owner and security engineer before any production rollout.',
    '6. Roll out gradually with monitoring and a tested rollback path; record deployed versions and negotiated behavior.',
    '',
    '## Scope boundary',
    'This plan covers TLS key establishment. It does not migrate certificates, code signing, SSH, VPNs, or application-level signatures. Those need separate inventory and compatibility plans.',
    '',
    '## References',
    '- NIST PQC standards: https://csrc.nist.gov/Projects/Post-Quantum-Cryptography',
    '- OpenSSL TLS configuration reference: https://docs.openssl.org/3.5/man3/SSL_CONF_cmd/',
    '',
  ].join('\n');
}

function showUsage() {
  process.stdout.write([
    'PQC Workbench CLI',
    '',
    '  node packages/cli/pqc-workbench.mjs scan <directory> [--json]',
    '  node packages/cli/pqc-workbench.mjs plan --target openssl-tls [--output <file>]',
    '',
    'Scans are local. No source files or scan results are uploaded.',
    'Findings are heuristic candidates and require human review.',
    '',
  ].join('\n'));
}

async function main(args) {
  const [command, ...rest] = args;
  if (command === 'scan') {
    const target = rest.find((argument) => !argument.startsWith('--'));
    if (!target) throw new Error('Provide a directory to scan.');
    const report = await scanDirectory(target);
    if (rest.includes('--json')) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      return;
    }
    process.stdout.write(`PQC Workbench candidate scan\n${report.filesScanned} files scanned; ${report.filesSkipped} skipped\n\n`);
    if (report.findings.length === 0) process.stdout.write('No candidate matches found. This does not prove that crypto is absent.\n');
    for (const finding of report.findings) {
      process.stdout.write(`${finding.category.padEnd(8)} ${finding.file}:${finding.line} — ${finding.label}\n`);
    }
    process.stdout.write('\nHeuristic results only. Review source and validate deployed behavior.\n');
    return;
  }

  if (command === 'plan') {
    const targetIndex = rest.indexOf('--target');
    const target = targetIndex >= 0 ? rest[targetIndex + 1] : undefined;
    if (target !== 'openssl-tls') throw new Error('The supported planning target is currently --target openssl-tls.');
    const outputIndex = rest.indexOf('--output');
    const output = outputIndex >= 0 ? rest[outputIndex + 1] : undefined;
    const plan = createOpenSslTlsPlan();
    if (output) {
      const destination = path.resolve(output);
      await writeFile(destination, plan, { flag: 'wx' });
      process.stdout.write(`Wrote planning aid to ${destination}\n`);
    } else {
      process.stdout.write(`${plan}\n`);
    }
    return;
  }

  showUsage();
  if (command) throw new Error(`Unknown command: ${command}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((error) => {
    process.stderr.write(`Error: ${error.message}\n`);
    process.exitCode = 1;
  });
}
