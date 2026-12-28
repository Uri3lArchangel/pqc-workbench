import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSignatureCapacity, ML_DSA_PARAMETER_SETS } from './chainSizing.js';
import { ml_dsa44, ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';

test('ML-DSA sizes match the standardized parameter sets', () => {
  assert.deepEqual(ML_DSA_PARAMETER_SETS.map(({ id, category, publicKeyBytes, signatureBytes }) => [id, category, publicKeyBytes, signatureBytes]), [
    ['ML-DSA-44', 2, 1312, 2420],
    ['ML-DSA-65', 3, 1952, 3309],
    ['ML-DSA-87', 5, 2592, 4627],
  ]);
  assert.deepEqual(ML_DSA_PARAMETER_SETS.map(({ publicKeyBytes, signatureBytes }) => [publicKeyBytes, signatureBytes]), [
    [ml_dsa44.lengths.publicKey, ml_dsa44.lengths.signature],
    [ml_dsa65.lengths.publicKey, ml_dsa65.lengths.signature],
    [ml_dsa87.lengths.publicKey, ml_dsa87.lengths.signature],
  ]);
});

test('capacity estimates scale with transactions, signatures, and active keys', () => {
  const [mlDsa44, mlDsa65, mlDsa87] = calculateSignatureCapacity({
    transactionsPerSecond: 100,
    signaturesPerTransaction: 2,
    activeKeys: 1_000_000,
  });
  assert.equal(mlDsa44.signatureBytesPerDay, 41_817_600_000);
  assert.equal(mlDsa44.oneHopMegabitsPerSecond, 3.872);
  assert.equal(mlDsa44.registeredPublicKeyBytes, 1_312_000_000);
  assert.equal(mlDsa65.signatureDecimalGbPerDay, 57.17952);
  assert.equal(mlDsa87.signatureBytesPerSecond, 925_400);
});

test('capacity estimator rejects invalid or unbounded inputs', () => {
  assert.throws(() => calculateSignatureCapacity({ transactionsPerSecond: -1 }), RangeError);
  assert.throws(() => calculateSignatureCapacity({ transactionsPerSecond: 1.1, signaturesPerTransaction: 1.5 }), RangeError);
  assert.throws(() => calculateSignatureCapacity({ transactionsPerSecond: 1, activeKeys: 1_000_000_001 }), RangeError);
  assert.throws(() => calculateSignatureCapacity({ transactionsPerSecond: 1, signaturesPerTransaction: 65 }), RangeError);
});
