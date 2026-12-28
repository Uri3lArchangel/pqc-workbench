export const ML_DSA_PARAMETER_SETS = Object.freeze([
  Object.freeze({ id: 'ML-DSA-44', category: 2, publicKeyBytes: 1312, signatureBytes: 2420 }),
  Object.freeze({ id: 'ML-DSA-65', category: 3, publicKeyBytes: 1952, signatureBytes: 3309 }),
  Object.freeze({ id: 'ML-DSA-87', category: 5, publicKeyBytes: 2592, signatureBytes: 4627 }),
]);

function requireNumber(name, value, { integer = false, min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
    throw new RangeError(`${name} must be ${integer ? 'an integer ' : ''}between ${min} and ${max}.`);
  }
}

export function calculateSignatureCapacity({ transactionsPerSecond, signaturesPerTransaction = 1, activeKeys = 0 }) {
  requireNumber('Transactions per second', transactionsPerSecond, { max: 1_000_000 });
  requireNumber('Signatures per transaction', signaturesPerTransaction, { integer: true, min: 1, max: 64 });
  requireNumber('Active signing keys', activeKeys, { integer: true, max: 1_000_000_000 });

  return ML_DSA_PARAMETER_SETS.map((parameterSet) => {
    const signatureBytesPerSecond = transactionsPerSecond * signaturesPerTransaction * parameterSet.signatureBytes;
    const signatureBytesPerDay = signatureBytesPerSecond * 86_400;
    const registeredPublicKeyBytes = activeKeys * parameterSet.publicKeyBytes;
    return {
      ...parameterSet,
      signatureBytesPerSecond,
      signatureBytesPerDay,
      signatureDecimalGbPerDay: signatureBytesPerDay / 1_000_000_000,
      oneHopMegabitsPerSecond: (signatureBytesPerSecond * 8) / 1_000_000,
      registeredPublicKeyBytes,
      registeredPublicKeyDecimalGb: registeredPublicKeyBytes / 1_000_000_000,
    };
  });
}
