export const DEFAULT_SCAN_LIMITS = Object.freeze({
  maxFileBytes: 1024 * 1024,
  maxFiles: 20_000,
  maxEntries: 100_000,
  maxDepth: 32,
  maxTotalBytes: 128 * 1024 * 1024,
  maxFindings: 50_000,
});

const IGNORED_DIRECTORIES = new Set([
  '.git', '.next', '.nuxt', '.venv', 'coverage', 'dist', 'build', 'target',
  'node_modules', 'vendor', 'bin', 'obj', 'out', '.idea', '.vscode',
]);

const SOURCE_EXTENSIONS = new Set([
  '.c', '.cc', '.cpp', '.cs', '.go', '.h', '.hpp', '.java', '.js', '.jsx',
  '.kt', '.m', '.mm', '.php', '.py', '.rb', '.rs', '.scala', '.sh', '.swift',
  '.tf', '.toml', '.ts', '.tsx', '.xml', '.yaml', '.yml', '.json', '.conf',
  '.properties', '.mjs', '.cjs',
]);

const RULES = [
  {
    id: 'classical-public-key',
    label: 'Classical public-key candidate',
    category: 'review',
    recommendedAction: 'Confirm the cryptographic role and runtime use. For TLS key establishment, assess a staged hybrid ML-KEM path only where both peers and the terminator support it. Treat signatures and certificates separately.',
    pattern: /\bRSA\b|RSA[-_ ]?(?:OAEP|PSS|PKCS1)|\b(?:RS|PS)(?:256|384|512)\b|\b(?:ECDSA|ECDH|DSA|Diffie[- ]Hellman)\b|\bES(?:256|384|512)\b|\bEd(?:25519|448|DSA)\b|\b(?:X|Curve)25519\b|secp(?:256r1|384r1|521r1)/i,
  },
  {
    id: 'nist-pqc-name',
    label: 'PQC algorithm name mentioned',
    category: 'pqc-name',
    recommendedAction: 'Verify the implementation, parameters, provider/build, and deployed behavior. An algorithm name in source is not proof that it is correctly used or negotiated.',
    pattern: /\b(?:X25519MLKEM(?:512|768|1024)|ML[\s_-]?KEM(?:512|768|1024)?|ML[\s_-]?DSA(?:44|65|87)?|SLH[\s_-]?DSA(?:128|192|256)?|Kyber|Dilithium|SPHINCS\+?|Falcon|HQC)\b/i,
  },
  {
    id: 'crypto-library',
    label: 'Cryptography library or provider reference',
    category: 'inventory',
    recommendedAction: 'Record the provider and version, build options, and runtime use. Compare the deployed stack with the migration options supported by that exact version.',
    pattern: /\b(?:OpenSSL|BouncyCastle|liboqs|wolfSSL|mbedTLS|boringssl|AWS-LC|cryptography)\b/i,
  },
];

export function isSupportedSourcePath(filePath) {
  const normalized = String(filePath).replace(/\\/g, '/');
  const fileName = normalized.slice(normalized.lastIndexOf('/') + 1).toLowerCase();
  if (fileName === '.env.example') return true;
  const extensionStart = fileName.lastIndexOf('.');
  return extensionStart > 0 && SOURCE_EXTENSIONS.has(fileName.slice(extensionStart));
}

export function shouldIgnoreDirectory(name) {
  return IGNORED_DIRECTORIES.has(name) || name.startsWith('.');
}

export function normalizeSelectedFiles(files, limits = DEFAULT_SCAN_LIMITS) {
  if (!Array.isArray(files)) throw new Error('A file selection is required. No report was created.');
  if (files.length > limits.maxEntries) {
    throw new Error(`Scan stopped at the ${limits.maxEntries.toLocaleString()} entry safety limit. No report was created.`);
  }

  const raw = files.map((entry) => {
    const file = entry.file || entry;
    const source = entry.relativePath || file.webkitRelativePath || file.name;
    const path = String(source).replace(/\\/g, '/');
    if (path.startsWith('/') || /^[a-z]:\//i.test(path)) {
      throw new Error('The selected folder contains an absolute file path. No report was created.');
    }
    const segments = path.split('/').filter(Boolean);
    return { file, segments };
  });
  const roots = new Set(raw.filter((item) => item.segments.length > 1).map((item) => item.segments[0]));
  const hasCommonSelectedRoot = roots.size === 1 && raw.every((item) => item.segments.length > 1);
  const entries = [];
  const directoryPaths = new Set();

  for (const item of raw) {
    const segments = hasCommonSelectedRoot ? item.segments.slice(1) : item.segments;
    if (segments.length === 0 || segments.some((part) => part === '.' || part === '..')) {
      throw new Error('The selected folder contains an invalid relative file path. No report was created.');
    }
    const directories = segments.slice(0, -1);
    if (directories.some(shouldIgnoreDirectory)) continue;
    if (directories.length > limits.maxDepth) {
      throw new Error(`Scan stopped at the ${limits.maxDepth}-directory depth safety limit. No report was created.`);
    }
    const relativePath = segments.join('/');
    if (!isSupportedSourcePath(relativePath)) continue;

    for (let index = 1; index <= directories.length; index += 1) {
      directoryPaths.add(directories.slice(0, index).join('/'));
    }
    entries.push({ file: item.file, relativePath });
  }

  entries.sort((left, right) => (left.relativePath < right.relativePath ? -1 : left.relativePath > right.relativePath ? 1 : 0));
  if (entries.length > limits.maxFiles) {
    throw new Error(`Scan stopped at the ${limits.maxFiles.toLocaleString()} file safety limit. No report was created.`);
  }
  if (entries.length + directoryPaths.size > limits.maxEntries) {
    throw new Error(`Scan stopped at the ${limits.maxEntries.toLocaleString()} entry safety limit. No report was created.`);
  }
  return entries;
}

export function scanTextFile(relativePath, text, {
  maxFindings = DEFAULT_SCAN_LIMITS.maxFindings,
  findingCount = 0,
} = {}) {
  if (!Number.isSafeInteger(maxFindings) || maxFindings < 1) {
    throw new Error('The maxFindings scan limit must be a positive safe integer.');
  }
  if (!Number.isSafeInteger(findingCount) || findingCount < 0) {
    throw new Error('The findingCount must be a non-negative safe integer.');
  }

  const findings = [];
  let lineStart = 0;
  let lineNumber = 1;
  while (lineStart <= text.length) {
    let lineEnd = text.indexOf('\n', lineStart);
    if (lineEnd < 0) lineEnd = text.length;
    const line = text.slice(lineStart, lineEnd).replace(/\r$/, '');
    for (const rule of RULES) {
      if (rule.pattern.test(line)) {
        if (findingCount + findings.length >= maxFindings) {
          throw new Error(`Scan stopped at the ${maxFindings.toLocaleString()} finding safety limit. No partial report was returned.`);
        }
        findings.push({
          ruleId: rule.id,
          label: rule.label,
          category: rule.category,
          file: relativePath,
          line: lineNumber,
          recommendedAction: rule.recommendedAction,
        });
      }
    }
    if (lineEnd === text.length) break;
    lineStart = lineEnd + 1;
    lineNumber += 1;
  }
  return findings;
}

export function summarizeFindings(findings) {
  return {
    classicalPublicKeyCandidates: findings.filter((finding) => finding.category === 'review').length,
    pqcNameMentions: findings.filter((finding) => finding.category === 'pqc-name').length,
    cryptoLibraryReferences: findings.filter((finding) => finding.category === 'inventory').length,
  };
}

export async function scanSelectedFiles(files, {
  limits = DEFAULT_SCAN_LIMITS,
  onProgress = () => {},
  generatedAt = () => new Date().toISOString(),
} = {}) {
  const entries = normalizeSelectedFiles(files, limits);
  const findings = [];
  let filesScanned = 0;
  let filesSkipped = files.length - entries.length;
  let totalBytesScanned = 0;

  for (let index = 0; index < entries.length; index += 1) {
    const { file, relativePath } = entries[index];
    if (!Number.isSafeInteger(file.size) || file.size < 0) {
      throw new Error('A selected file has an invalid size. No report was created.');
    }
    if (file.size > limits.maxFileBytes) {
      filesSkipped += 1;
      continue;
    }
    if (totalBytesScanned + file.size > limits.maxTotalBytes) {
      throw new Error(`Scan stopped before exceeding the ${limits.maxTotalBytes.toLocaleString()} byte cumulative source limit. No report was created.`);
    }

    const content = new Uint8Array(await file.arrayBuffer());
    if (content.byteLength > limits.maxFileBytes || content.includes(0)) {
      filesSkipped += 1;
      continue;
    }
    if (totalBytesScanned + content.byteLength > limits.maxTotalBytes) {
      throw new Error(`Scan stopped before exceeding the ${limits.maxTotalBytes.toLocaleString()} byte cumulative source limit. No report was created.`);
    }

    const text = new TextDecoder('utf-8').decode(content);
    const fileFindings = scanTextFile(relativePath, text, {
      maxFindings: limits.maxFindings,
      findingCount: findings.length,
    });
    findings.push(...fileFindings);
    filesScanned += 1;
    totalBytesScanned += content.byteLength;

    if ((index + 1) % 100 === 0 || index === entries.length - 1) {
      onProgress({
        filesProcessed: index + 1,
        totalFiles: entries.length,
        filesScanned,
        filesSkipped,
        findings: findings.length,
      });
    }
  }

  return {
    schemaVersion: '1.2',
    generatedAt: generatedAt(),
    scanner: 'PQC Workbench browser-local heuristic scan',
    filesScanned,
    filesSkipped,
    totalBytesScanned,
    limits,
    findings,
    summary: summarizeFindings(findings),
    limitations: [
      'This browser scan reads only user-selected files in this tab and has no upload endpoint.',
      'Results are heuristic candidates, not proof that a cryptographic operation is active or vulnerable.',
      'Unsupported extensions, ignored and hidden directories, binary-looking files, and oversized files are not evaluated.',
      'A PQC algorithm name mention does not prove correct or effective PQC deployment.',
      'Review findings with a qualified engineer and validate behavior in the deployed system.',
      'This public browser tool is not qualified for regulated production source code.',
    ],
  };
}
