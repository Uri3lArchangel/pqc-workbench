#!/usr/bin/env node
import { constants as fsConstants } from 'node:fs';
import { lstat, open, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import {
  DEFAULT_SCAN_LIMITS,
  isSupportedSourcePath,
  scanTextFile,
  shouldIgnoreDirectory,
  summarizeFindings,
} from '../shared/scan-engine.mjs';

export async function scanDirectory(inputPath, {
  maxFileBytes = DEFAULT_SCAN_LIMITS.maxFileBytes,
  maxFiles = DEFAULT_SCAN_LIMITS.maxFiles,
  maxEntries = DEFAULT_SCAN_LIMITS.maxEntries,
  maxDepth = DEFAULT_SCAN_LIMITS.maxDepth,
  maxTotalBytes = DEFAULT_SCAN_LIMITS.maxTotalBytes,
  maxFindings = DEFAULT_SCAN_LIMITS.maxFindings,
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
        if (shouldIgnoreDirectory(entry.name)) continue;
        await visit(absolutePath, depth + 1);
        continue;
      }
      if (!entry.isFile() || !isSupportedSourcePath(entry.name)) continue;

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

      let handle;
      let openedInfo;
      try {
        const noFollow = fsConstants.O_NOFOLLOW ?? 0;
        handle = await open(absolutePath, fsConstants.O_RDONLY | noFollow);
        openedInfo = await handle.stat();
      } catch {
        filesSkipped += 1;
        if (handle) await handle.close().catch(() => {});
        continue;
      }

      const identityChanged = fileInfo.dev !== openedInfo.dev || fileInfo.ino !== openedInfo.ino;
      if (!openedInfo.isFile() || identityChanged || openedInfo.size > maxFileBytes) {
        filesSkipped += 1;
        await handle.close().catch(() => {});
        continue;
      }

      try {
        if (totalBytesScanned + openedInfo.size > maxTotalBytes) {
          throw new Error(`Scan stopped before exceeding the ${maxTotalBytes.toLocaleString()} byte cumulative source limit.`);
        }

        const boundedContent = Buffer.allocUnsafe(maxFileBytes + 1);
        let bytesRead = 0;
        try {
          while (bytesRead < boundedContent.byteLength) {
            const result = await handle.read(boundedContent, bytesRead, boundedContent.byteLength - bytesRead, bytesRead);
            if (result.bytesRead === 0) break;
            bytesRead += result.bytesRead;
          }
        } catch {
          filesSkipped += 1;
          continue;
        }
        if (bytesRead > maxFileBytes) {
          filesSkipped += 1;
          continue;
        }
        const content = boundedContent.subarray(0, bytesRead);
        if (content.includes(0)) {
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
        const fileFindings = scanTextFile(relativePath, text, { maxFindings, findingCount: findings.length });
        for (const finding of fileFindings) findings.push(finding);
      } finally {
        if (handle) await handle.close().catch(() => {});
      }
    }
  }

  await visit(root);
  return {
    schemaVersion: '1.2',
    generatedAt: new Date().toISOString(),
    filesScanned,
    filesSkipped,
    totalBytesScanned,
    limits,
    findings,
    summary: summarizeFindings(findings),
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
