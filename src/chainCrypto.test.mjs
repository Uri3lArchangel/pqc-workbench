import assert from 'node:assert/strict';
import test from 'node:test';
import { clearDemoSession, createDemoSession, demoEnvelopeStats, openDemoMessage, sealDemoMessage } from './chainCrypto.js';

test('ML-KEM and ML-DSA demo envelope seals, verifies, and opens locally', async () => {
  const session = await createDemoSession();
  try {
    const original = 'PQC demo: private message stays in this browser.';
    const envelope = await sealDemoMessage(session, original);
    assert.equal(envelope.version, 1);
    assert.equal(envelope.suite, 'ML-KEM-768+HKDF-SHA-256+AES-256-GCM+ML-DSA-65');
    assert.equal(await openDemoMessage(session, envelope), original);
    const stats = demoEnvelopeStats(envelope);
    assert.equal(stats.kemCiphertextBytes, 1088);
    assert.equal(stats.signatureBytes, 3309);
    assert.ok(stats.encryptedMessageBytes > new TextEncoder().encode(original).length);
  } finally {
    clearDemoSession(session);
  }
});

test('demo refuses to open a tampered signed envelope', async () => {
  const session = await createDemoSession();
  try {
    const envelope = await sealDemoMessage(session, 'Integrity matters.');
    const tampered = { ...envelope, ciphertext: `${envelope.ciphertext.slice(0, -1)}${envelope.ciphertext.endsWith('A') ? 'B' : 'A'}` };
    await assert.rejects(openDemoMessage(session, tampered), /signature verification failed/iu);
  } finally {
    clearDemoSession(session);
  }
});

test('demo rejects malformed or oversized envelope fields before cryptographic work', async () => {
  const session = await createDemoSession();
  try {
    const envelope = await sealDemoMessage(session, 'Bounded input.');
    await assert.rejects(openDemoMessage(session, { ...envelope, signature: 'A'.repeat(100_000) }), /malformed/iu);
    await assert.rejects(openDemoMessage(session, { ...envelope, kemCiphertext: envelope.kemCiphertext.slice(1) }), /malformed/iu);
    await assert.rejects(openDemoMessage(session, { ...envelope, recipientKeyId: 'not-a-fingerprint' }), /active demo session/iu);
  } finally {
    clearDemoSession(session);
  }
});

test('demo rejects empty and oversized plaintext', async () => {
  const session = await createDemoSession();
  try {
    await assert.rejects(sealDemoMessage(session, '  '), /enter a message/iu);
    await assert.rejects(sealDemoMessage(session, 'x'.repeat(4097)), /under 4096 UTF-8 bytes/iu);
  } finally {
    clearDemoSession(session);
  }
});
