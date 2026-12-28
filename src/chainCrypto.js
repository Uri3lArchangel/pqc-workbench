import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { randomBytes } from '@noble/post-quantum/utils.js';

const DOMAIN = 'pqc-chain-demo-v1';
const SUITE = 'ML-KEM-768+HKDF-SHA-256+AES-256-GCM+ML-DSA-65';
const MAX_MESSAGE_BYTES = 4096;
const KEM_CIPHERTEXT_BYTES = 1088;
const ML_DSA_SIGNATURE_BYTES = 3309;
const GCM_TAG_BYTES = 16;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/u, '');
}

function base64UrlToBytes(value, { expectedBytes, maxBytes } = {}) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/u.test(value) || value.length % 4 === 1
    || (maxBytes !== undefined && value.length > Math.ceil(maxBytes * 4 / 3))) {
    throw new Error('The encrypted envelope is malformed.');
  }
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat((4 - value.length % 4) % 4);
  try {
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    if ((expectedBytes !== undefined && bytes.length !== expectedBytes) || (maxBytes !== undefined && bytes.length > maxBytes)) {
      throw new Error('The encrypted envelope is malformed.');
    }
    return bytes;
  } catch {
    throw new Error('The encrypted envelope is malformed.');
  }
}

function toHex(bytes) {
  return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
}

async function fingerprint(publicKey) {
  const digest = await crypto.subtle.digest('SHA-256', publicKey);
  return toHex(new Uint8Array(digest)).slice(0, 24);
}

function envelopeHeader(envelope) {
  return {
    domain: DOMAIN,
    version: 1,
    suite: SUITE,
    recipientKeyId: envelope.recipientKeyId,
  };
}

function signaturePayload(envelope) {
  return encoder.encode(JSON.stringify({
    ...envelopeHeader(envelope),
    kemCiphertext: envelope.kemCiphertext,
    salt: envelope.salt,
    nonce: envelope.nonce,
    ciphertext: envelope.ciphertext,
  }));
}

function additionalData(envelope) {
  return encoder.encode(JSON.stringify(envelopeHeader(envelope)));
}

async function deriveAesKey(sharedSecret, salt, recipientKeyId) {
  const inputKey = await crypto.subtle.importKey('raw', sharedSecret, 'HKDF', false, ['deriveKey']);
  const info = encoder.encode([DOMAIN, SUITE, recipientKeyId, 'message-encryption-key'].join('|'));
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt, info },
    inputKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

function requireSession(session) {
  if (!session?.recipientKeys?.secretKey || !session?.senderKeys?.secretKey) {
    throw new Error('Generate a fresh demo session before using the envelope.');
  }
}

export async function createDemoSession() {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
    throw new Error('This browser does not expose the cryptographic APIs needed by the demo.');
  }
  const recipientKeys = ml_kem768.keygen();
  const senderKeys = ml_dsa65.keygen();
  return {
    recipientKeys,
    senderKeys,
    recipientKeyId: await fingerprint(recipientKeys.publicKey),
    senderKeyId: await fingerprint(senderKeys.publicKey),
  };
}

export async function sealDemoMessage(session, message) {
  requireSession(session);
  if (typeof message !== 'string' || message.trim().length === 0) {
    throw new Error('Enter a message before sealing it.');
  }
  const plaintext = encoder.encode(message);
  if (plaintext.length > MAX_MESSAGE_BYTES) {
    throw new Error(`Keep the message under ${MAX_MESSAGE_BYTES} UTF-8 bytes for this demo.`);
  }

  const { cipherText, sharedSecret } = ml_kem768.encapsulate(session.recipientKeys.publicKey);
  const salt = randomBytes(32);
  const nonce = randomBytes(12);
  try {
    const key = await deriveAesKey(sharedSecret, salt, session.recipientKeyId);
    const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce, additionalData: additionalData({ recipientKeyId: session.recipientKeyId }) },
      key,
      plaintext,
    ));
    const envelope = {
      version: 1,
      suite: SUITE,
      recipientKeyId: session.recipientKeyId,
      kemCiphertext: bytesToBase64Url(cipherText),
      salt: bytesToBase64Url(salt),
      nonce: bytesToBase64Url(nonce),
      ciphertext: bytesToBase64Url(ciphertext),
    };
    envelope.signature = bytesToBase64Url(ml_dsa65.sign(signaturePayload(envelope), session.senderKeys.secretKey));
    return envelope;
  } finally {
    sharedSecret.fill(0);
  }
}

export async function openDemoMessage(session, envelope) {
  requireSession(session);
  if (!envelope || envelope.version !== 1 || envelope.suite !== SUITE
    || envelope.recipientKeyId !== session.recipientKeyId || !/^[a-f0-9]{24}$/u.test(envelope.recipientKeyId)) {
    throw new Error('This envelope does not match the active demo session.');
  }

  const kemCiphertext = base64UrlToBytes(envelope.kemCiphertext, { expectedBytes: KEM_CIPHERTEXT_BYTES, maxBytes: KEM_CIPHERTEXT_BYTES });
  const salt = base64UrlToBytes(envelope.salt, { expectedBytes: 32, maxBytes: 32 });
  const nonce = base64UrlToBytes(envelope.nonce, { expectedBytes: 12, maxBytes: 12 });
  const ciphertext = base64UrlToBytes(envelope.ciphertext, { maxBytes: MAX_MESSAGE_BYTES + GCM_TAG_BYTES });
  const signature = base64UrlToBytes(envelope.signature, { expectedBytes: ML_DSA_SIGNATURE_BYTES, maxBytes: ML_DSA_SIGNATURE_BYTES });
  if (ciphertext.length < GCM_TAG_BYTES) {
    throw new Error('The encrypted envelope is malformed.');
  }

  let signatureValid = false;
  try {
    signatureValid = ml_dsa65.verify(signature, signaturePayload(envelope), session.senderKeys.publicKey);
  } catch {
    signatureValid = false;
  }
  if (!signatureValid) {
    throw new Error('Sender signature verification failed. No plaintext was released.');
  }

  const sharedSecret = ml_kem768.decapsulate(kemCiphertext, session.recipientKeys.secretKey);
  try {
    const key = await deriveAesKey(sharedSecret, salt, session.recipientKeyId);
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: nonce, additionalData: additionalData(envelope) },
      key,
      ciphertext,
    );
    return decoder.decode(plaintext);
  } catch {
    throw new Error('Envelope authentication or decryption failed.');
  } finally {
    sharedSecret.fill(0);
  }
}

export function clearDemoSession(session) {
  session?.recipientKeys?.secretKey?.fill?.(0);
  session?.senderKeys?.secretKey?.fill?.(0);
}

export function demoEnvelopeStats(envelope) {
  if (!envelope) return null;
  return {
    kemCiphertextBytes: base64UrlToBytes(envelope.kemCiphertext, { expectedBytes: KEM_CIPHERTEXT_BYTES, maxBytes: KEM_CIPHERTEXT_BYTES }).length,
    encryptedMessageBytes: base64UrlToBytes(envelope.ciphertext, { maxBytes: MAX_MESSAGE_BYTES + GCM_TAG_BYTES }).length,
    signatureBytes: base64UrlToBytes(envelope.signature, { expectedBytes: ML_DSA_SIGNATURE_BYTES, maxBytes: ML_DSA_SIGNATURE_BYTES }).length,
  };
}
