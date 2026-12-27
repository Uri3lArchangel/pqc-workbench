import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createOpenSslTlsPlan, scanDirectory } from './pqc-workbench.mjs';
import { normalizeSelectedFiles, scanSelectedFiles, scanTextFile } from '../shared/scan-engine.mjs';

test('reports classical candidates and PQC names without exposing source lines', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'pqc-workbench-'));
  try {
    await writeFile(path.join(root, 'service.ts'), 'const group = "X25519MLKEM768";\nconst key = "RSA-OAEP";\n');
    const report = await scanDirectory(root);
    assert.equal(report.filesScanned, 1);
    assert.equal(report.findings.length, 2);
    assert.equal(report.findings[0].line, 1);
    assert.equal(report.findings[1].category, 'review');
    assert.equal('root' in report, false);
    assert.ok(report.findings.every((finding) => !('snippet' in finding)));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('ignores dependency folders and does not follow symbolic links', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'pqc-workbench-'));
  const outside = await mkdtemp(path.join(os.tmpdir(), 'pqc-workbench-outside-'));
  try {
    await mkdir(path.join(root, 'node_modules'), { recursive: true });
    await writeFile(path.join(root, 'node_modules', 'dependency.js'), 'RSA');
    await writeFile(path.join(outside, 'outside.js'), 'ECDSA');
    await symlink(outside, path.join(root, 'external-link'), 'junction');
    await writeFile(path.join(root, 'app.js'), 'console.log("ok");');
    const report = await scanDirectory(root);
    assert.equal(report.filesScanned, 1);
    assert.equal(report.findings.length, 0);
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test('fails closed when a configured resource budget is exceeded', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'pqc-workbench-'));
  try {
    await writeFile(path.join(root, 'a.js'), 'const key = "RSA-OAEP";\n');
    await writeFile(path.join(root, 'b.js'), 'const sig = "ECDSA";\n');
    await assert.rejects(
      () => scanDirectory(root, { maxFindings: 1 }),
      /finding safety limit\. No partial report was returned\./,
    );
    await assert.rejects(
      () => scanDirectory(root, { maxTotalBytes: 10 }),
      /cumulative source limit/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('rejects invalid resource limits', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'pqc-workbench-'));
  try {
    await assert.rejects(() => scanDirectory(root, { maxFiles: 0 }), /positive safe integer/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('generates a planning aid with explicit staging and scope boundaries', () => {
  const plan = createOpenSslTlsPlan();
  assert.match(plan, /does not change configuration/);
  assert.match(plan, /X25519MLKEM768/);
  assert.match(plan, /does not migrate certificates/);
});

test('browser selection strips the chosen root and ignores excluded directories', () => {
  const selection = normalizeSelectedFiles([
    { name: 'main.ts', webkitRelativePath: 'payments/src/main.ts' },
    { name: 'dependency.js', webkitRelativePath: 'payments/node_modules/pkg/dependency.js' },
    { name: 'notes.md', webkitRelativePath: 'payments/notes.md' },
  ]);
  assert.equal(selection.length, 1);
  assert.equal(selection[0].relativePath, 'src/main.ts');
});

test('browser selection rejects traversal-shaped relative paths', () => {
  assert.throws(
    () => normalizeSelectedFiles([{ name: 'secret.js', webkitRelativePath: 'repo/../secret.js' }]),
    /invalid relative file path/,
  );
});

test('shared scan engine returns line-based actions without source snippets', () => {
  const findings = scanTextFile('src/edge.ts', 'const group = "X25519MLKEM768";\r\nconst key = "RSA-OAEP";');
  assert.equal(findings.length, 2);
  assert.equal(findings[0].file, 'src/edge.ts');
  assert.equal(findings[0].line, 1);
  assert.match(findings[0].recommendedAction, /not proof/);
  assert.ok(findings.every((finding) => !('snippet' in finding)));
});

test('shared scan engine stops without returning a partial file result at its finding cap', () => {
  assert.throws(
    () => scanTextFile('src/edge.ts', 'RSA\nECDSA', { maxFindings: 1 }),
    /finding safety limit\. No partial report was returned\./,
  );
});

test('browser-local scan processes selected files, excludes dependencies, and emits safe report rows', async () => {
  const asFile = (relativePath, content) => Object.assign(new Blob([content]), {
    name: relativePath.split('/').at(-1),
    webkitRelativePath: relativePath,
  });
  const report = await scanSelectedFiles([
    asFile('checkout/src/edge.ts', 'const group = "X25519MLKEM768";\nconst key = "RSA-OAEP";'),
    asFile('checkout/node_modules/pkg/index.js', 'const key = "ECDSA";'),
    asFile('checkout/README.md', 'RSA'),
  ], { generatedAt: () => '2026-12-25T00:00:00.000Z' });

  assert.equal(report.generatedAt, '2026-12-25T00:00:00.000Z');
  assert.equal(report.filesScanned, 1);
  assert.equal(report.filesSkipped, 2);
  assert.equal(report.findings.length, 2);
  assert.equal(report.findings[0].file, 'src/edge.ts');
  assert.ok(report.findings.every((finding) => !('snippet' in finding)));
  assert.match(report.limitations.join(' '), /not qualified for regulated production/);
});

test('browser-local scan preserves folder paths carried separately from File objects', async () => {
  const file = new Blob(['RSA-OAEP']);
  const report = await scanSelectedFiles([
    { file, relativePath: 'checkout/services/payments/edge.ts' },
  ], { generatedAt: () => '2026-12-25T00:00:00.000Z' });

  assert.equal(report.filesScanned, 1);
  assert.equal(report.findings[0].file, 'services/payments/edge.ts');
});

test('browser-local scan fails closed on byte and finding budgets', async () => {
  const asFile = (relativePath, content) => Object.assign(new Blob([content]), {
    name: relativePath.split('/').at(-1),
    webkitRelativePath: relativePath,
  });

  await assert.rejects(
    () => scanSelectedFiles([asFile('repo/a.js', 'RSA')], {
      limits: { maxFileBytes: 10, maxFiles: 10, maxEntries: 10, maxDepth: 5, maxTotalBytes: 2, maxFindings: 10 },
    }),
    /cumulative source limit\. No report was created\./,
  );
  await assert.rejects(
    () => scanSelectedFiles([asFile('repo/a.js', 'RSA\nECDSA')], {
      limits: { maxFileBytes: 100, maxFiles: 10, maxEntries: 10, maxDepth: 5, maxTotalBytes: 100, maxFindings: 1 },
    }),
    /finding safety limit\. No partial report was returned\./,
  );
});
