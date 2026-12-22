// src/auth.js
var enc = new TextEncoder();
var dec = new TextDecoder();
var PBKDF2_ITERATIONS = 1e5;
var MAX_VERIFY_ITERATIONS = 1e5;
var SESSION_COOKIE = "rnb_session";
var SESSION_TTL_S = 7 * 24 * 60 * 60;
var SESSION_REFRESH_BELOW_S = 3 * 24 * 60 * 60;
function b64urlEncode(bytes) {
  let s = "";
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64urlEncode, "b64urlEncode");
function b64urlDecode(str) {
  const s = String(str).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(s + "=".repeat((4 - s.length % 4) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
__name(b64urlDecode, "b64urlDecode");
var b64Encode = /* @__PURE__ */ __name((bytes) => {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}, "b64Encode");
var b64Decode = /* @__PURE__ */ __name((str) => {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}, "b64Decode");
function timingSafeEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
__name(timingSafeEqual, "timingSafeEqual");
function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}
__name(normalizeEmail, "normalizeEmail");
async function pbkdf2(password, salt, iterations, bytes = 32) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, bytes * 8);
  return new Uint8Array(bits);
}
__name(pbkdf2, "pbkdf2");
async function hashPassword(password, iterations = PBKDF2_ITERATIONS) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, iterations);
  return `pbkdf2-sha256$${iterations}$${b64Encode(salt)}$${b64Encode(hash)}`;
}
__name(hashPassword, "hashPassword");
async function verifyPassword(password, stored) {
  try {
    const [alg, iterStr, saltB64, hashB64] = String(stored || "").split("$");
    const iterations = Number(iterStr);
    if (alg !== "pbkdf2-sha256" || !Number.isInteger(iterations) || iterations < 1 || iterations > MAX_VERIFY_ITERATIONS) return false;
    const expected = b64Decode(hashB64);
    const actual = await pbkdf2(String(password), b64Decode(saltB64), iterations, expected.length);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
__name(verifyPassword, "verifyPassword");
var dummyHash;
async function burnPasswordTime(password) {
  if (!dummyHash) dummyHash = await hashPassword("not-a-real-password-" + Math.random());
  await verifyPassword(password, dummyHash);
}
__name(burnPasswordTime, "burnPasswordTime");
async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
__name(hmacKey, "hmacKey");
async function signSession(payload, secret) {
  const body = b64urlEncode(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body)));
  return `${body}.${b64urlEncode(sig)}`;
}
__name(signSession, "signSession");
async function createSession(email, secret, nowS = Math.floor(Date.now() / 1e3), pv = 0) {
  const nonce = b64urlEncode(crypto.getRandomValues(new Uint8Array(12)));
  return signSession({ email, exp: nowS + SESSION_TTL_S, nonce, pv: passwordVersionOf({ passwordVersion: pv }) }, secret);
}
__name(createSession, "createSession");
async function readSession(token, secret, nowS = Math.floor(Date.now() / 1e3)) {
  if (!token || !secret) return null;
  const parts = String(token).split(".");
  if (parts.length !== 2) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), b64urlDecode(parts[1]), enc.encode(parts[0]));
    if (!ok) return null;
    const p = JSON.parse(dec.decode(b64urlDecode(parts[0])));
    if (!p || typeof p.email !== "string" || typeof p.exp !== "number" || p.exp <= nowS) return null;
    return {
      email: p.email,
      exp: p.exp,
      nonce: p.nonce,
      pv: passwordVersionOf({ passwordVersion: p.pv }),
      refresh: p.exp - nowS < SESSION_REFRESH_BELOW_S
    };
  } catch {
    return null;
  }
}
__name(readSession, "readSession");
function passwordVersionOf(rec) {
  const v = rec && rec.passwordVersion;
  return Number.isSafeInteger(v) && v >= 0 ? v : 0;
}
__name(passwordVersionOf, "passwordVersionOf");
var RESET_TOKEN_BYTES = 32;
var RESET_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
function newResetToken() {
  return b64urlEncode(crypto.getRandomValues(new Uint8Array(RESET_TOKEN_BYTES)));
}
__name(newResetToken, "newResetToken");
async function sha256Hex(text) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(text))));
  let s = "";
  for (let i = 0; i < d.length; i++) s += d[i].toString(16).padStart(2, "0");
  return s;
}
__name(sha256Hex, "sha256Hex");
function parseCookies(header) {
  const out = {};
  for (const part of String(header || "").split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (k && !(k in out)) out[k] = part.slice(i + 1).trim();
  }
  return out;
}
__name(parseCookies, "parseCookies");

