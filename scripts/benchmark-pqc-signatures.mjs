import os from 'node:os';
import { performance } from 'node:perf_hooks';
import { ml_dsa44, ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';

function readCountFlag(flag, fallback, min, max) {
  const index = process.argv.indexOf(flag);
  if (index < 0) return fallback;
  const value = Number(process.argv[index + 1]);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${flag} must be an integer from ${min} to ${max}.`);
  }
  return value;
}

function summarize(samples) {
  const sorted = [...samples].sort((left, right) => left - right);
  const percentile = (fraction) => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1)];
  const median = percentile(0.5);
  return {
    medianMs: Number(median.toFixed(3)),
    p95Ms: Number(percentile(0.95).toFixed(3)),
    medianOpsPerSecond: Number((1000 / median).toFixed(2)),
  };
}

function measure(operation, count) {
  const samples = [];
  for (let index = 0; index < count; index += 1) {
    const start = performance.now();
    operation();
    samples.push(performance.now() - start);
  }
  return summarize(samples);
}

const sampleCount = readCountFlag('--samples', 10, 1, 500);
const warmupCount = readCountFlag('--warmup', 2, 0, 50);
const message = new TextEncoder().encode('PQC Chain local signature benchmark. No network data is sent.');
const algorithms = [
  ['ML-DSA-44', ml_dsa44],
  ['ML-DSA-65', ml_dsa65],
  ['ML-DSA-87', ml_dsa87],
];

const results = [];
for (const [name, algorithm] of algorithms) {
  const keyPair = algorithm.keygen();
  const sampleSignature = algorithm.sign(message, keyPair.secretKey);
  if (!algorithm.verify(sampleSignature, message, keyPair.publicKey)) {
    throw new Error(`${name} failed its pre-benchmark signature verification.`);
  }
  for (let index = 0; index < warmupCount; index += 1) {
    algorithm.keygen();
    const signature = algorithm.sign(message, keyPair.secretKey);
    algorithm.verify(signature, message, keyPair.publicKey);
  }
  results.push({
    algorithm: name,
    nistCategory: algorithm.securityLevel === 128 ? 2 : algorithm.securityLevel === 192 ? 3 : 5,
    publicKeyBytes: algorithm.lengths.publicKey,
    signatureBytes: algorithm.lengths.signature,
    keygen: measure(() => algorithm.keygen(), sampleCount),
    sign: measure(() => algorithm.sign(message, keyPair.secretKey), sampleCount),
    verify: measure(() => algorithm.verify(sampleSignature, message, keyPair.publicKey), sampleCount),
  });
}

console.log(JSON.stringify({
  scope: 'single-process JavaScript library microbenchmark; not a chain, consensus, or production-provider benchmark',
  implementation: '@noble/post-quantum 0.8.1',
  runtime: process.version,
  platform: `${os.platform()} ${os.arch()}`,
  cpu: os.cpus()[0]?.model ?? 'unknown',
  sampleCount,
  warmupCount,
  results,
}, null, 2));
