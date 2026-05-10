import type { SessionPayload } from '@gitm/types';

const encoder = new TextEncoder();

function secretToBuffer(secret: string): ArrayBuffer {
  const bytes = encoder.encode(secret);
  const buf = new ArrayBuffer(32);
  new Uint8Array(buf).set(bytes.slice(0, 32));
  return buf;
}

async function getKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', secretToBuffer(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let str = '';
  for (const byte of bytes) str += String.fromCharCode(byte);
  return btoa(str);
}

function base64ToBuffer(b64: string): ArrayBuffer {
  const str = atob(b64);
  const buf = new ArrayBuffer(str.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < str.length; i++) {
    view[i] = str.charCodeAt(i);
  }
  return buf;
}

export async function signSession(payload: SessionPayload, secret: string): Promise<string> {
  const data = btoa(JSON.stringify(payload));
  const key = await getKey(secret);
  const dataBuffer = encoder.encode(data).buffer.slice(0) as ArrayBuffer;
  const sigBuffer = await crypto.subtle.sign('HMAC', key, dataBuffer);
  const sig = bufferToBase64(sigBuffer);
  return `${data}.${sig}`;
}

export async function verifySession(cookie: string, secret: string): Promise<SessionPayload> {
  const dotIndex = cookie.lastIndexOf('.');
  if (dotIndex === -1) throw new Error('Malformed session cookie');
  const data = cookie.slice(0, dotIndex);
  const sig = cookie.slice(dotIndex + 1);
  const key = await getKey(secret);
  const dataBuffer = encoder.encode(data).buffer.slice(0) as ArrayBuffer;
  const sigBuffer = base64ToBuffer(sig);
  const valid = await crypto.subtle.verify('HMAC', key, sigBuffer, dataBuffer);
  if (!valid) throw new Error('Invalid session signature');
  return JSON.parse(atob(data)) as SessionPayload;
}
