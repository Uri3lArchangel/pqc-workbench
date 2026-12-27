import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createOpenSslTlsPlan, scanDirectory } from './pqc-workbench.mjs';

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
