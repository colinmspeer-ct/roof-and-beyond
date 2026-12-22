var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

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

// src/mail.js
var SUBJECT = "Reset your Roof & Beyond portal password";
var esc = /* @__PURE__ */ __name((s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "esc");
function buildResetEmail({ name, resetUrl }) {
  const hi = name ? `Hi ${name.split(/\s+/)[0]},` : "Hi,";
  const text = [
    hi,
    "",
    "Someone (hopefully you) asked to reset the password for your Roof & Beyond staff portal account.",
    "Open this link to choose a new password. It expires in 1 hour and works once:",
    "",
    resetUrl,
    "",
    "If you did not ask for this, you can ignore this email. Your password won't change.",
    "",
    "Roof & Beyond Home Solutions",
    "Pro Tech Brands LLC DBA Roof & Beyond Home Solutions \xB7 PA HIC# PA240642 \xB7 Media, PA."
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f4f7fb;font-family:'Open Sans',Arial,sans-serif;color:#14233d"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:24px 12px"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #d5deea;border-radius:14px;overflow:hidden"><tr><td style="background:#021f4d;border-bottom:4px solid #f98527;padding:18px 24px;color:#ffffff;font-family:Montserrat,Arial,sans-serif;font-weight:700;font-size:18px">Roof &amp; Beyond staff portal</td></tr><tr><td style="padding:24px"><p style="margin:0 0 12px">${esc(hi)}</p><p style="margin:0 0 20px">Someone (hopefully you) asked to reset the password for your Roof &amp; Beyond staff portal account. The link expires in 1 hour and works once.</p><p style="margin:0 0 20px"><a href="${esc(resetUrl)}" style="display:inline-block;background:#f98527;color:#ffffff;text-decoration:none;font-family:Montserrat,Arial,sans-serif;font-weight:700;padding:14px 22px;border-radius:12px">Reset your password</a></p><p style="margin:0 0 8px;font-size:13px;color:#4c5d78">Or paste this link into your browser:</p><p style="margin:0 0 20px;font-size:13px;word-break:break-all"><a href="${esc(resetUrl)}" style="color:#021f4d">${esc(resetUrl)}</a></p><p style="margin:0;font-size:13px;color:#4c5d78">If you did not ask for this, ignore this email. Your password won't change.</p></td></tr></table><p style="margin:16px 0 0;font-size:12px;color:#4c5d78">Pro Tech Brands LLC DBA Roof &amp; Beyond Home Solutions \xB7 PA HIC# PA240642 \xB7 Media, PA.</p></td></tr></table></body></html>`;
  return { subject: SUBJECT, text, html };
}
__name(buildResetEmail, "buildResetEmail");
async function sendResetEmail(env, { to, name, resetUrl }) {
  const msg = buildResetEmail({ name, resetUrl });
  try {
    if (env.RESEND_API_KEY && env.MAIL_FROM) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject: msg.subject, html: msg.html, text: msg.text })
      });
      if (!r.ok) console.error("[reset] mail provider error: resend", r.status);
      return r.ok ? "resend" : "error";
    }
    if (env.POSTMARK_TOKEN && env.MAIL_FROM) {
      const r = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: { "x-postmark-server-token": env.POSTMARK_TOKEN, accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify({ From: env.MAIL_FROM, To: to, Subject: msg.subject, HtmlBody: msg.html, TextBody: msg.text, MessageStream: "outbound" })
      });
      if (!r.ok) console.error("[reset] mail provider error: postmark", r.status);
      return r.ok ? "postmark" : "error";
    }
    if (env.RESET_OUTBOX && typeof env.RESET_OUTBOX.send === "function") {
      await env.RESET_OUTBOX.send({ ts: (/* @__PURE__ */ new Date()).toISOString(), to, subject: msg.subject, resetUrl, text: msg.text });
      return "outbox";
    }
    return "none";
  } catch (e) {
    console.error("[reset] mail send failed:", e && e.name || "error");
    return "error";
  }
}
__name(sendResetEmail, "sendResetEmail");

// src/measure-sample.js
var SAMPLE_REPORT_ID = "sample-264-carlson";
var SAMPLE_REPORT = { "id": "sample-264-carlson", "address": "264 Carlson Road, Hummelstown, PA 17036", "formattedAddress": "264 Carlson Road, Hummelstown, PA 17036", "lat": 40.3402, "lng": -76.70149, "geocoder": "sample-rooftop", "imagery": "pasda", "solar": { "quality": "DEMO", "source": "Built-in reference for 264 Carlson Road (Google Solar is used when GOOGLE_MAPS_API_KEY is set)", "totalAreaSqft": 4318.616378605764, "predominantPitch": 4, "segments": [{ "id": "seg-ne.nw.rn", "pitchDegrees": 18.43494882292201, "pitchX12": 4, "pitchSnap": 4, "azimuthDegrees": 0, "areaSqft": 378.1515829410091, "center": { "lat": 40.340295878711544, "lng": -76.70148700735746 } }, { "id": "seg-eb.em.et.ne.rn.rs.se", "pitchDegrees": 18.43494882292201, "pitchX12": 4, "pitchSnap": 4, "azimuthDegrees": 90, "areaSqft": 726.994970570595, "center": { "lat": 40.340236233462484, "lng": -76.70147001814556 } }, { "id": "seg-em.et.etr", "pitchDegrees": 26.56505117707799, "pitchX12": 6, "pitchSnap": 6, "azimuthDegrees": 45, "areaSqft": 88.3846527991854, "center": { "lat": 40.340210466291325, "lng": -76.70142871395169 } }, { "id": "seg-eb.em.er.etr", "pitchDegrees": 26.56505117707799, "pitchX12": 6, "pitchSnap": 6, "azimuthDegrees": 90, "areaSqft": 115.94945950348561, "center": { "lat": 40.34018588355331, "lng": -76.70142805879485 } }, { "id": "seg-eb.er.lne.se", "pitchDegrees": 26.56505117707799, "pitchX12": 6, "pitchSnap": 6, "azimuthDegrees": 135, "areaSqft": 124.56497412131942, "center": { "lat": 40.340173342841716, "lng": -76.70144908753353 } }, { "id": "seg-hip.lne.lse.mid.se", "pitchDegrees": 18.43494882292201, "pitchX12": 4, "pitchSnap": 4, "azimuthDegrees": 90, "areaSqft": 657.8372132426498, "center": { "lat": 40.34013410003008, "lng": -76.70148531981253 } }, { "id": "seg-lnw.mid.rs.se.sw", "pitchDegrees": 26.56505117707799, "pitchX12": 6, "pitchSnap": 6, "azimuthDegrees": 180, "areaSqft": 395.75705312069056, "center": { "lat": 40.34020596099277, "lng": -76.70153953061218 } }, { "id": "seg-hip.lnw.lsw.mid", "pitchDegrees": 18.43494882292201, "pitchX12": 4, "pitchSnap": 4, "azimuthDegrees": 270, "areaSqft": 655.9576783403099, "center": { "lat": 40.34016581767825, "lng": -76.70157878296018 } }, { "id": "seg-nw.rn.rs.sw", "pitchDegrees": 18.43494882292201, "pitchX12": 4, "pitchSnap": 4, "azimuthDegrees": 270, "areaSqft": 724.619170157329, "center": { "lat": 40.34026559809882, "lng": -76.7015565477467 } }, { "id": "seg-hip.lse.lsw", "pitchDegrees": 26.56505117707799, "pitchX12": 6, "pitchSnap": 6, "azimuthDegrees": 180, "areaSqft": 450.3996238091904, "center": { "lat": 40.340114162584335, "lng": -76.70155294455937 } }], "imageryDate": "PEMA leaf-off 2018\u20132020", "imageryQuality": "DEMO" }, "mode": "trace", "vertices": [{ "id": "nw", "lat": 40.34033420285049, "lng": -76.70155294337776 }, { "id": "ne", "lat": 40.340284146804926, "lng": -76.70140544169068 }, { "id": "rn", "lat": 40.34026928646208, "lng": -76.70150263700391 }, { "id": "rs", "lat": 40.340232485212915, "lng": -76.70152413356111 }, { "id": "sw", "lat": 40.34021772694015, "lng": -76.70162097998127 }, { "id": "lnw", "lat": 40.340209944074275, "lng": -76.70159804600374 }, { "id": "mid", "lat": 40.34018135227507, "lng": -76.7015137938126 }, { "id": "se", "lat": 40.34016767080815, "lng": -76.70147347829419 }, { "id": "lne", "lat": 40.3401526785388, "lng": -76.70142930021116 }, { "id": "lsw", "lat": 40.340129717254655, "lng": -76.70164490849842 }, { "id": "hip", "lat": 40.34014031882748, "lng": -76.70153776247386 }, { "id": "lse", "lat": 40.340072451651096, "lng": -76.70147616270583 }, { "id": "et", "lat": 40.34023630518761, "lng": -76.70143338721503 }, { "id": "etr", "lat": 40.34018914953428, "lng": -76.7014016327653 }, { "id": "em", "lat": 40.34020594414364, "lng": -76.70145112187471 }, { "id": "er", "lat": 40.34016104075638, "lng": -76.70142470489607 }, { "id": "eb", "lat": 40.34020097597151, "lng": -76.70145402390993 }, { "id": "s1", "lat": 40.34022131355694, "lng": -76.7014314414154 }, { "id": "s2", "lat": 40.34021738116187, "lng": -76.70141985372148 }, { "id": "s3", "lat": 40.34020854885709, "lng": -76.7014250128952 }, { "id": "s4", "lat": 40.34021248125269, "lng": -76.70143660058912 }, { "id": "k1", "lat": 40.34020419244669, "lng": -76.70154731317467 }, { "id": "k2", "lat": 40.34020222624868, "lng": -76.70154151932772 }, { "id": "k3", "lat": 40.34019781009545, "lng": -76.70154409891458 }, { "id": "k4", "lat": 40.34019977629359, "lng": -76.70154989276153 }], "edges": [{ "id": "e1", "a": "nw", "b": "ne", "type": "eave" }, { "id": "e2", "a": "ne", "b": "et", "type": "eave" }, { "id": "e3", "a": "et", "b": "em", "type": "step" }, { "id": "e4", "a": "em", "b": "eb", "type": "step" }, { "id": "e5", "a": "eb", "b": "se", "type": "step" }, { "id": "e6", "a": "se", "b": "mid", "type": "eave" }, { "id": "e7", "a": "mid", "b": "lnw", "type": "eave" }, { "id": "e8", "a": "lnw", "b": "sw", "type": "eave" }, { "id": "e9", "a": "sw", "b": "nw", "type": "eave" }, { "id": "e10", "a": "nw", "b": "rn", "type": "hip" }, { "id": "e11", "a": "ne", "b": "rn", "type": "hip" }, { "id": "e12", "a": "rn", "b": "rs", "type": "ridge" }, { "id": "e13", "a": "sw", "b": "rs", "type": "hip" }, { "id": "e14", "a": "se", "b": "rs", "type": "hip" }, { "id": "e15", "a": "lnw", "b": "lsw", "type": "eave" }, { "id": "e16", "a": "lsw", "b": "lse", "type": "eave" }, { "id": "e17", "a": "lse", "b": "lne", "type": "eave" }, { "id": "e18", "a": "lne", "b": "se", "type": "eave" }, { "id": "e19", "a": "lne", "b": "er", "type": "rake" }, { "id": "e20", "a": "mid", "b": "hip", "type": "ridge" }, { "id": "e21", "a": "hip", "b": "lsw", "type": "hip" }, { "id": "e22", "a": "hip", "b": "lse", "type": "hip" }, { "id": "e23", "a": "et", "b": "etr", "type": "hip" }, { "id": "e24", "a": "etr", "b": "em", "type": "ridge" }, { "id": "e25", "a": "etr", "b": "er", "type": "rake" }, { "id": "e26", "a": "er", "b": "eb", "type": "valley" }, { "id": "e27", "a": "s1", "b": "s2", "type": "deleted" }, { "id": "e28", "a": "s2", "b": "s3", "type": "deleted" }, { "id": "e29", "a": "s3", "b": "s4", "type": "deleted" }, { "id": "e30", "a": "s4", "b": "s1", "type": "deleted" }, { "id": "e31", "a": "k1", "b": "k2", "type": "deleted" }, { "id": "e32", "a": "k2", "b": "k3", "type": "deleted" }, { "id": "e33", "a": "k3", "b": "k4", "type": "deleted" }, { "id": "e34", "a": "k4", "b": "k1", "type": "deleted" }], "overrides": { "ne.nw.rn": { "pitch": 4, "azimuth": 0, "deleted": false, "source": "sample" }, "eb.em.et.ne.rn.rs.se": { "pitch": 4, "azimuth": 90, "deleted": false, "source": "sample" }, "em.et.etr": { "pitch": 6, "azimuth": 45, "deleted": false, "source": "sample" }, "eb.em.er.etr": { "pitch": 6, "azimuth": 90, "deleted": false, "source": "sample" }, "eb.er.lne.se": { "pitch": 6, "azimuth": 135, "deleted": false, "source": "sample" }, "hip.lne.lse.mid.se": { "pitch": 4, "azimuth": 90, "deleted": false, "source": "sample" }, "lnw.mid.rs.se.sw": { "pitch": 6, "azimuth": 180, "deleted": false, "source": "sample" }, "hip.lnw.lsw.mid": { "pitch": 4, "azimuth": 270, "deleted": false, "source": "sample" }, "nw.rn.rs.sw": { "pitch": 4, "azimuth": 270, "deleted": false, "source": "sample" }, "hip.lse.lsw": { "pitch": 6, "azimuth": 180, "deleted": false, "source": "sample" }, "s1.s2.s3.s4": { "pitch": 0, "azimuth": 0, "deleted": true, "source": "sample" }, "k1.k2.k3.k4": { "pitch": 0, "azimuth": 0, "deleted": true, "source": "sample" } }, "createdAt": "2026-12-21T00:00:00.000Z", "updatedAt": "2026-12-21T00:00:00.000Z" };

// src/measure.js
var API = "/portal/measure/api";
var REPORT_PREFIX = "measure:report:";
var INDEX_KEY = "measure:reports:index";
var UA = { "User-Agent": "roof-and-beyond/1.0" };
var SQFT_PER_M2 = 10.76391041671;
var SAMPLE_ANCHOR = { lat: 40.3402, lng: -76.70149 };
var PASDA_EXPORT_2021 = "https://imagery.pasda.psu.edu/arcgis/rest/services/PEMAImagery_2021_2023_cache/MapServer/export";
var PASDA_EXPORT = "https://imagery.pasda.psu.edu/arcgis/rest/services/PEMAImagery2018_2020_cache/MapServer/export";
var USGS_EXPORT = "https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export";
var json = /* @__PURE__ */ __name((status, obj, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } }), "json");
var googleKey = /* @__PURE__ */ __name((env) => typeof env.GOOGLE_MAPS_API_KEY === "string" ? env.GOOGLE_MAPS_API_KEY.trim() : "", "googleKey");
var snapPitch = /* @__PURE__ */ __name((pitchX12) => Math.max(0, Math.min(24, Math.round(pitchX12))), "snapPitch");
function normalizeAddress(address) {
  return String(address || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
__name(normalizeAddress, "normalizeAddress");
function isSampleAddress(address) {
  const text = normalizeAddress(address);
  const hasNumber = /\b264\b/.test(text);
  const hasStreet = text.includes("carlson");
  const hasPlace = text.includes("hummelstown") || text.includes("17036") || text.includes("pa");
  return hasNumber && hasStreet && hasPlace;
}
__name(isSampleAddress, "isSampleAddress");
function segmentCenter(segment) {
  if (typeof segment.center?.latitude === "number" && typeof segment.center.longitude === "number") {
    return { lat: segment.center.latitude, lng: segment.center.longitude };
  }
  const sw = segment.boundingBox?.sw;
  const ne = segment.boundingBox?.ne;
  if (sw?.latitude != null && ne?.latitude != null && sw.longitude != null && ne.longitude != null) {
    return { lat: (sw.latitude + ne.latitude) / 2, lng: (sw.longitude + ne.longitude) / 2 };
  }
  return null;
}
__name(segmentCenter, "segmentCenter");
function normalizeInsights(data, quality) {
  const stats = data.solarPotential?.roofSegmentStats ?? [];
  const segments = [];
  for (const [index, segment] of stats.entries()) {
    const center = segmentCenter(segment);
    const area = (segment.stats?.areaMeters2 ?? 0) * SQFT_PER_M2;
    if (!center || area <= 0 || segment.pitchDegrees == null) continue;
    const pitchX12 = Math.tan(segment.pitchDegrees * Math.PI / 180) * 12;
    segments.push({
      id: "solar-" + index,
      pitchDegrees: segment.pitchDegrees,
      pitchX12,
      pitchSnap: snapPitch(pitchX12),
      azimuthDegrees: segment.azimuthDegrees ?? 180,
      areaSqft: area,
      center
    });
  }
  if (!segments.length) return null;
  const summed = segments.reduce((sum, s) => sum + s.areaSqft, 0);
  const whole = (data.solarPotential?.wholeRoofStats?.areaMeters2 ?? 0) * SQFT_PER_M2;
  let predominantPitch = segments[0].pitchSnap;
  let best = 0;
  const byPitch = /* @__PURE__ */ new Map();
  for (const s of segments) byPitch.set(s.pitchSnap, (byPitch.get(s.pitchSnap) ?? 0) + s.areaSqft);
  for (const [pitch, area] of byPitch) {
    if (area > best) {
      best = area;
      predominantPitch = pitch;
    }
  }
  const date = data.imageryDate;
  return {
    quality,
    source: "Google Solar buildingInsights (" + quality + ")",
    totalAreaSqft: whole > 0 ? whole : summed,
    predominantPitch,
    segments,
    imageryDate: date?.year ? date.year + "-" + String(date.month ?? 1).padStart(2, "0") + "-" + String(date.day ?? 1).padStart(2, "0") : void 0,
    imageryQuality: data.imageryQuality ?? quality
  };
}
__name(normalizeInsights, "normalizeInsights");
async function getJson(url, headers = { Accept: "application/json" }) {
  const response = await fetch(url, { headers });
  return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
}
__name(getJson, "getJson");
async function geocodeGoogle(address, key) {
  const url = "https://maps.googleapis.com/maps/api/geocode/json?address=" + encodeURIComponent(address) + "&components=country:US&key=" + encodeURIComponent(key);
  const { data } = await getJson(url);
  const hit = data.results?.[0];
  if (data.status !== "OK" || !hit) return null;
  return { lat: hit.geometry.location.lat, lng: hit.geometry.location.lng, formattedAddress: hit.formatted_address };
}
__name(geocodeGoogle, "geocodeGoogle");
async function geocodeCensus(address) {
  const url = "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=" + encodeURIComponent(address) + "&benchmark=Public_AR_Current&format=json";
  try {
    const { ok, data } = await getJson(url, { Accept: "application/json", ...UA });
    if (!ok) return null;
    const match = data.result?.addressMatches?.[0];
    if (!match?.coordinates) return null;
    return { lat: match.coordinates.y, lng: match.coordinates.x, formattedAddress: match.matchedAddress ?? address };
  } catch {
    return null;
  }
}
__name(geocodeCensus, "geocodeCensus");
async function solarAt(lat, lng, key) {
  const base = "https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=" + lat + "&location.longitude=" + lng + "&key=" + encodeURIComponent(key);
  for (const quality of ["HIGH", "MEDIUM"]) {
    const { data } = await getJson(base + "&requiredQuality=" + quality);
    if (data.error) {
      const message = data.error.message ?? data.error.status ?? "Solar API error";
      if (quality === "HIGH") continue;
      return { solar: null, error: message };
    }
    const solar = normalizeInsights(data, quality);
    if (solar) {
      try {
        const layersUrl = "https://solar.googleapis.com/v1/dataLayers:get?location.latitude=" + lat + "&location.longitude=" + lng + "&radiusMeters=50&view=IMAGERY_LAYERS&requiredQuality=" + quality + "&pixelSizeMeters=0.25&key=" + encodeURIComponent(key);
        const { data: layers } = await getJson(layersUrl);
        if (layers.imageryDate?.year) {
          const d = layers.imageryDate;
          solar.imageryDate = d.year + "-" + String(d.month ?? 1).padStart(2, "0") + "-" + String(d.day ?? 1).padStart(2, "0");
        }
        if (layers.imageryQuality) solar.imageryQuality = layers.imageryQuality;
      } catch {
      }
      return { solar };
    }
  }
  return { solar: null, error: "No high or medium quality Solar roof at this location." };
}
__name(solarAt, "solarAt");
async function lookupAddress(address, key) {
  const trimmed = String(address || "").trim();
  if (!trimmed) throw new Error("Enter an address.");
  const sample = isSampleAddress(trimmed);
  let located = null;
  if (sample) {
    located = { lat: SAMPLE_ANCHOR.lat, lng: SAMPLE_ANCHOR.lng, formattedAddress: "264 Carlson Road, Hummelstown, PA 17036", geocoder: "sample-rooftop" };
  } else if (key) {
    try {
      const g = await geocodeGoogle(trimmed, key);
      if (g) located = { ...g, geocoder: "google" };
    } catch {
      located = null;
    }
  }
  if (!located) {
    const c = await geocodeCensus(trimmed);
    if (c) located = { ...c, geocoder: "census" };
  }
  if (!located) throw new Error("No matching US address. Check the street number and city, or add a Google geocoding key.");
  let solar = null;
  let solarError;
  if (key) {
    try {
      const result = await solarAt(located.lat, located.lng, key);
      solar = result.solar;
      solarError = result.error;
    } catch {
      solarError = "Google Solar lookup failed.";
    }
  }
  if (!solar && sample) {
    solar = SAMPLE_REPORT.solar;
    solarError = key ? solarError : void 0;
  }
  if (!solar && !key) {
    solarError = "Add GOOGLE_MAPS_API_KEY for live pitch and area. You can still trace this roof and set pitch by hand.";
  }
  return { lat: located.lat, lng: located.lng, formattedAddress: located.formattedAddress, geocoder: located.geocoder, solar, solarError, sample };
}
__name(lookupAddress, "lookupAddress");
var googleSession = null;
var googleTilesProbe = { ok: null, at: 0 };
async function googleTileSession(key) {
  if (!key) return null;
  if (googleSession && googleSession.expires > Date.now() + 3e4) return googleSession.token;
  try {
    const response = await fetch("https://tile.googleapis.com/v1/createSession?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mapType: "satellite", language: "en-US", region: "US" })
    });
    if (!response.ok) {
      googleTilesProbe = { ok: false, at: Date.now() };
      return null;
    }
    const data = await response.json();
    if (!data.session) return null;
    const expiryMs = data.expiry ? Number(data.expiry) * 1e3 : Date.now() + 2 * 60 * 60 * 1e3;
    googleSession = { token: data.session, expires: Number.isFinite(expiryMs) ? expiryMs : Date.now() + 60 * 60 * 1e3 };
    googleTilesProbe = { ok: true, at: Date.now() };
    return data.session;
  } catch {
    return null;
  }
}
__name(googleTileSession, "googleTileSession");
async function googleTilesAvailable(key) {
  if (!key) return false;
  if (googleSession && googleSession.expires > Date.now() + 3e4) return true;
  if (googleTilesProbe.ok !== null && Date.now() - googleTilesProbe.at < 10 * 60 * 1e3) return googleTilesProbe.ok;
  return Boolean(await googleTileSession(key));
}
__name(googleTilesAvailable, "googleTilesAvailable");
async function readIndex(env) {
  const idx = await env.PORTAL_USERS.get(INDEX_KEY, "json");
  return Array.isArray(idx) ? idx : null;
}
__name(readIndex, "readIndex");
async function writeIndex(env, idx) {
  await env.PORTAL_USERS.put(INDEX_KEY, JSON.stringify(idx));
}
__name(writeIndex, "writeIndex");
async function ensureSeeded(env) {
  let idx = await readIndex(env);
  if (idx && idx.length) return idx;
  if (idx && idx.length === 0) {
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const sample = { ...SAMPLE_REPORT, createdAt: SAMPLE_REPORT.createdAt || now, updatedAt: SAMPLE_REPORT.updatedAt || now };
  await env.PORTAL_USERS.put(REPORT_PREFIX + SAMPLE_REPORT_ID, JSON.stringify(sample));
  idx = [{ id: sample.id, address: sample.address, updatedAt: sample.updatedAt }];
  await writeIndex(env, idx);
  return idx;
}
__name(ensureSeeded, "ensureSeeded");
var validId = /* @__PURE__ */ __name((id) => typeof id === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(id), "validId");
async function getReport(env, id) {
  if (!validId(id)) return null;
  return env.PORTAL_USERS.get(REPORT_PREFIX + id, "json");
}
__name(getReport, "getReport");
async function saveReport(env, report) {
  await env.PORTAL_USERS.put(REPORT_PREFIX + report.id, JSON.stringify(report));
  const idx = await readIndex(env) || [];
  const next = idx.filter((r) => r.id !== report.id);
  next.push({ id: report.id, address: report.address, updatedAt: report.updatedAt || (/* @__PURE__ */ new Date()).toISOString() });
  await writeIndex(env, next);
}
__name(saveReport, "saveReport");
async function deleteReport(env, id) {
  if (!validId(id)) return false;
  const existing = await env.PORTAL_USERS.get(REPORT_PREFIX + id, "text");
  const idx = await readIndex(env) || [];
  await env.PORTAL_USERS.delete(REPORT_PREFIX + id);
  await writeIndex(env, idx.filter((r) => r.id !== id));
  return Boolean(existing);
}
__name(deleteReport, "deleteReport");
function asReport(body) {
  if (!body || typeof body !== "object") return null;
  if (!validId(body.id) || !body.address || !Array.isArray(body.vertices) || !Array.isArray(body.edges)) return null;
  if (typeof body.lat !== "number" || typeof body.lng !== "number") return null;
  return body;
}
__name(asReport, "asReport");
async function readBody(request) {
  try {
    const b = await request.json();
    return b && typeof b === "object" ? b : null;
  } catch {
    return null;
  }
}
__name(readBody, "readBody");
var MERC = 20037508342789244e-9;
var lngToMerc = /* @__PURE__ */ __name((lng) => lng * MERC / 180, "lngToMerc");
var latToMerc = /* @__PURE__ */ __name((lat) => Math.log(Math.tan((90 + lat) * Math.PI / 360)) / Math.PI * MERC, "latToMerc");
var mercToLng = /* @__PURE__ */ __name((x) => x / MERC * 180, "mercToLng");
var mercToLat = /* @__PURE__ */ __name((y) => Math.atan(Math.exp(y / MERC * Math.PI)) * 360 / Math.PI - 90, "mercToLat");
function mercWindow(lat, lng, halfMeters) {
  const cx = lngToMerc(lng);
  const cy = latToMerc(lat);
  return { xmin: cx - halfMeters, ymin: cy - halfMeters, xmax: cx + halfMeters, ymax: cy + halfMeters };
}
__name(mercWindow, "mercWindow");
async function exportJpeg(base, win, size) {
  const q = new URLSearchParams({
    bbox: [win.xmin, win.ymin, win.xmax, win.ymax].map((v) => v.toFixed(3)).join(","),
    bboxSR: "3857",
    imageSR: "3857",
    size: size + "," + size,
    format: "jpg",
    f: "image"
  });
  try {
    const r = await fetch(base + "?" + q.toString(), { headers: UA });
    if (!r.ok) return null;
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (bytes[0] !== 255 || bytes[1] !== 216) return null;
    return bytes;
  } catch {
    return null;
  }
}
__name(exportJpeg, "exportJpeg");
var inPA = /* @__PURE__ */ __name((lat, lng) => lat > 39.6 && lat < 42.6 && lng > -80.6 && lng < -74.6, "inPA");
async function aerialJpeg(lat, lng, win, size) {
  const order = inPA(lat, lng) ? [PASDA_EXPORT_2021, PASDA_EXPORT, USGS_EXPORT] : [USGS_EXPORT, PASDA_EXPORT_2021, PASDA_EXPORT];
  for (const base of order) {
    const img = await exportJpeg(base, win, size);
    if (img) return img;
  }
  return null;
}
__name(aerialJpeg, "aerialJpeg");
var jpegResponse = /* @__PURE__ */ __name((bytes, maxAge) => new Response(bytes, { status: 200, headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=" + maxAge } }), "jpegResponse");
async function handleMeasureApi(request, env, url, path) {
  const method = request.method;
  const sub = path.slice(API.length) || "/";
  const key = googleKey(env);
  const isRead = method === "GET" || method === "HEAD";
  try {
    if (sub === "/health" || sub === "/config") {
      if (!isRead) return json(405, { error: "Method not allowed" });
      const tiles = await googleTilesAvailable(key);
      if (sub === "/health") return json(200, { ok: true, google: Boolean(key), googleMapsConfigured: Boolean(key), googleTiles: tiles });
      return json(200, { google: tiles, googleMapsConfigured: Boolean(key) });
    }
    if (sub === "/lookup") {
      if (method !== "POST") return json(405, { error: "Method not allowed" }, { allow: "POST" });
      const body = await readBody(request);
      try {
        return json(200, await lookupAddress(String(body?.address ?? ""), key));
      } catch (error) {
        return json(400, { error: error instanceof Error ? error.message : "Lookup failed" });
      }
    }
    if (sub === "/reports" || sub.startsWith("/reports/")) {
      if (sub === "/reports") {
        if (isRead) {
          const idx = await ensureSeeded(env);
          return json(200, [...idx].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))));
        }
        if (method === "POST") {
          const report = asReport(await readBody(request));
          if (!report) return json(400, { error: "Report is missing an address or geometry." });
          await ensureSeeded(env);
          await saveReport(env, report);
          return json(200, report);
        }
        return json(405, { error: "Method not allowed" });
      }
      const rest = sub.slice("/reports/".length).split("/");
      const id = decodeURIComponent(rest[0] || "");
      if (rest.length === 2 && rest[1] === "duplicate") {
        if (method !== "POST") return json(405, { error: "Method not allowed" });
        await ensureSeeded(env);
        const existing = await getReport(env, id);
        if (!existing) return json(404, { error: "Report not found" });
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const copy = {
          ...existing,
          id: crypto.randomUUID(),
          address: existing.address,
          formattedAddress: (existing.formattedAddress || existing.address) + " (copy)",
          createdAt: now,
          updatedAt: now,
          vertices: (existing.vertices || []).map((v) => ({ ...v })),
          edges: (existing.edges || []).map((e) => ({ ...e })),
          overrides: { ...existing.overrides || {} }
        };
        await saveReport(env, copy);
        return json(200, copy);
      }
      if (rest.length !== 1) return json(404, { error: "Not found" });
      if (isRead) {
        await ensureSeeded(env);
        const report = await getReport(env, id);
        return report ? json(200, report) : json(404, { error: "Report not found" });
      }
      if (method === "PUT") {
        const report = asReport(await readBody(request));
        if (!report || report.id !== id) return json(400, { error: "Report is missing an address or geometry." });
        await ensureSeeded(env);
        await saveReport(env, report);
        return json(200, report);
      }
      if (method === "DELETE") {
        await ensureSeeded(env);
        return json(200, { removed: await deleteReport(env, id) });
      }
      return json(405, { error: "Method not allowed" });
    }
    const tile = sub.match(/^\/tiles\/google\/(\d{1,2})\/(\d{1,8})\/(\d{1,8})(?:\.(?:jpg|png))?$/);
    if (tile) {
      if (!isRead) return json(405, { error: "Method not allowed" });
      if (!key) return new Response(null, { status: 404 });
      const session = await googleTileSession(key);
      if (!session) return new Response(null, { status: 404 });
      const r = await fetch("https://tile.googleapis.com/v1/2dtiles/" + tile[1] + "/" + tile[2] + "/" + tile[3] + "?session=" + encodeURIComponent(session) + "&key=" + encodeURIComponent(key));
      if (!r.ok) return new Response(null, { status: 502 });
      return new Response(r.body, { status: 200, headers: { "content-type": r.headers.get("content-type") || "image/jpeg", "cache-control": "private, max-age=3600" } });
    }
    if (sub === "/aerial.jpg") {
      if (!isRead) return json(405, { error: "Method not allowed" });
      const lat = Number(url.searchParams.get("lat"));
      const lng = Number(url.searchParams.get("lng"));
      const zoomRaw = Number(url.searchParams.get("zoom") ?? 20);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 85 || Math.abs(lng) > 180) return new Response(null, { status: 400 });
      const z = Math.min(19, Math.max(16, Math.round(Number.isFinite(zoomRaw) ? zoomRaw : 20)));
      const mercPerPixel = 2 * MERC / (256 * 2 ** z);
      const win = mercWindow(lat, lng, 340 / 2 * mercPerPixel);
      const img = await aerialJpeg(lat, lng, win, 680);
      if (!img) return json(502, { error: "Aerial imagery is unavailable for this location." });
      return jpegResponse(img, 86400);
    }
    if (sub === "/solar-rgb" || sub === "/solar-rgb.jpg") {
      if (!isRead) return json(405, { error: "Method not allowed" });
      const lat = Number(url.searchParams.get("lat"));
      const lng = Number(url.searchParams.get("lng"));
      if (sub === "/solar-rgb" && !key) return json(404, { ok: false, error: "Google Solar imagery needs GOOGLE_MAPS_API_KEY." });
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 85 || Math.abs(lng) > 180) {
        return sub === "/solar-rgb" ? json(400, { ok: false, error: "Missing location." }) : new Response(null, { status: 400 });
      }
      const win = mercWindow(lat, lng, 45);
      if (sub === "/solar-rgb.jpg") {
        const img = await aerialJpeg(lat, lng, win, 680);
        if (!img) return new Response(null, { status: 404 });
        return jpegResponse(img, 86400);
      }
      return json(200, {
        ok: true,
        url: API + "/solar-rgb.jpg?lat=" + lat + "&lng=" + lng,
        west: mercToLng(win.xmin),
        east: mercToLng(win.xmax),
        south: mercToLat(win.ymin),
        north: mercToLat(win.ymax),
        source: "aerial-fallback"
      });
    }
    return json(404, { error: "Not found" });
  } catch (error) {
    console.error("[measure] api error", error && error.name || "error");
    return json(502, { error: "Measurement service error" });
  }
}
__name(handleMeasureApi, "handleMeasureApi");

// src/app.js
var RATE_MAX_FAILS = 5;
var RATE_WINDOW_MS = 15 * 60 * 1e3;
var failures = /* @__PURE__ */ new Map();
var forgotHits = /* @__PURE__ */ new Map();
var resetFails = /* @__PURE__ */ new Map();
var RESET_MAX_FAILS = 10;
var RESET_TTL_S = 60 * 60;
var MIN_PASSWORD = 12;
var GENERIC_LOGIN_ERROR = "Incorrect email or password.";
var GENERIC_FORGOT_MSG = "If that email is in the portal, you will get a reset link shortly. It expires in 1 hour.";
var BAD_TOKEN_MSG = "This reset link is invalid or has expired. Request a new one.";
var PROVISION_MSG = "Portal users have not been provisioned yet. Run: npm run portal:provision";
var isLocalHost = /* @__PURE__ */ __name((h) => h === "localhost" || h === "::1" || h === "[::1]" || /^127\./.test(h), "isLocalHost");
function baseHeaders(h) {
  h.set("X-Robots-Tag", "noindex, nofollow");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "no-referrer");
  h.set("X-Frame-Options", "DENY");
  return h;
}
__name(baseHeaders, "baseHeaders");
function finalize(res, { privateBody = true } = {}) {
  const out = new Response(res.body, res);
  const h = baseHeaders(out.headers);
  const type = h.get("content-type") || "";
  if (/text\/html|application\/json/.test(type)) {
    h.set("Cache-Control", "no-store");
  } else if (privateBody) {
    h.set("Cache-Control", "private, no-cache");
  }
  return out;
}
__name(finalize, "finalize");
var json2 = /* @__PURE__ */ __name((status, obj, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", ...extra } }), "json");
var redirect = /* @__PURE__ */ __name((location, status = 302, extra = {}) => new Response(null, { status, headers: { location, ...extra } }), "redirect");
var htmlMessage = /* @__PURE__ */ __name((status, title, msg) => new Response(
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>${title}</title><link rel="stylesheet" href="/static/portal.css"></head><body class="auth-page"><main class="auth-card"><img class="auth-logo" src="/static/rb-logo-on-white.png" alt="Roof &amp; Beyond Home Solutions" width="718" height="121"><h1>${title}</h1><p>${msg}</p><p><a href="/login">Go to sign in</a></p></main></body></html>`,
  { status, headers: { "content-type": "text/html; charset=utf-8" } }
), "htmlMessage");
function safeNext(raw) {
  const s = String(raw || "");
  if (!s.startsWith("/") || s.startsWith("//") || s.startsWith("/\\") || /[\r\n]/.test(s)) return "/portal";
  if (s === "/" || /^\/(login|forgot|reset)(?:[/?#]|$)/.test(s) || s.startsWith("/api/")) return "/portal";
  return s;
}
__name(safeNext, "safeNext");
function cookieAttrs(url, env) {
  const insecureOk = url.protocol === "http:" && (isLocalHost(url.hostname) || env.ALLOW_INSECURE_COOKIE === "1");
  return `HttpOnly; SameSite=Lax; Path=/${insecureOk ? "" : "; Secure"}`;
}
__name(cookieAttrs, "cookieAttrs");
var sessionCookie = /* @__PURE__ */ __name((token, url, env) => `${SESSION_COOKIE}=${token}; Max-Age=${SESSION_TTL_S}; ${cookieAttrs(url, env)}`, "sessionCookie");
var clearCookie = /* @__PURE__ */ __name((url, env) => `${SESSION_COOKIE}=; Max-Age=0; ${cookieAttrs(url, env)}`, "clearCookie");
function sameOrigin(request, url) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return true;
  return origin === url.origin;
}
__name(sameOrigin, "sameOrigin");
async function findUser(env, email) {
  if (!email || !env.PORTAL_USERS) return null;
  let rec = await env.PORTAL_USERS.get(`user:${email}`, "json");
  if (!rec) {
    const primary = await env.PORTAL_USERS.get(`alias:${email}`, "text");
    if (primary) rec = await env.PORTAL_USERS.get(`user:${normalizeEmail(primary)}`, "json");
  }
  return rec && rec.passwordHash ? rec : null;
}
__name(findUser, "findUser");
function rateState(key, now, map = failures) {
  const e = map.get(key);
  if (!e || now - e.first > RATE_WINDOW_MS) return null;
  return e;
}
__name(rateState, "rateState");
function noteFailure(key, now, map = failures) {
  if (map.size > 5e3) {
    for (const [k, v] of map) if (now - v.first > RATE_WINDOW_MS) map.delete(k);
  }
  const e = rateState(key, now, map);
  if (e) e.count++;
  else map.set(key, { count: 1, first: now });
}
__name(noteFailure, "noteFailure");
var tooMany = /* @__PURE__ */ __name((st, now) => json2(429, { error: "Too many attempts. Try again in a few minutes." }, { "retry-after": String(Math.ceil((st.first + RATE_WINDOW_MS - now) / 1e3)) }), "tooMany");
function apiGuard(request, env, url) {
  if (request.method !== "POST") return json2(405, { error: "Method not allowed" }, { allow: "POST" });
  if (!sameOrigin(request, url)) return json2(403, { error: "Bad origin" });
  if (!(request.headers.get("content-type") || "").includes("application/json")) return json2(415, { error: "Send JSON" });
  if (env.NOT_PROVISIONED || !env.SESSION_SECRET || !env.PORTAL_USERS) return json2(503, { error: PROVISION_MSG });
  return null;
}
__name(apiGuard, "apiGuard");
async function readJson(request) {
  try {
    const b = await request.json();
    return b && typeof b === "object" ? b : null;
  } catch {
    return null;
  }
}
__name(readJson, "readJson");
var sleep = /* @__PURE__ */ __name((ms) => new Promise((r) => setTimeout(r, ms)), "sleep");
async function handleLogin(request, env, url, clientIp) {
  const bad = apiGuard(request, env, url);
  if (bad) return bad;
  const body = await readJson(request);
  if (!body) return json2(400, { error: "Invalid request" });
  const email = normalizeEmail(body && body.email);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password || email.length > 254 || password.length > 1024) {
    return json2(400, { error: "Enter your email and password." });
  }
  const now = Date.now();
  const key = `${clientIp || "unknown"}|${email}`;
  const st = rateState(key, now);
  if (st && st.count >= RATE_MAX_FAILS) {
    const retry = Math.ceil((st.first + RATE_WINDOW_MS - now) / 1e3);
    return json2(429, { error: "Too many attempts. Try again in a few minutes." }, { "retry-after": String(retry) });
  }
  const user = await findUser(env, email);
  let ok = false;
  if (user) ok = await verifyPassword(password, user.passwordHash);
  else await burnPasswordTime(password);
  if (!ok) {
    noteFailure(key, now);
    await sleep(400 + Math.floor(Math.random() * 400));
    return json2(401, { error: GENERIC_LOGIN_ERROR });
  }
  failures.delete(key);
  const canonical = normalizeEmail(user.email);
  const token = await createSession(canonical, env.SESSION_SECRET, void 0, passwordVersionOf(user));
  return json2(
    200,
    { ok: true, email: canonical, name: user.name || "", next: safeNext(body.next) },
    { "set-cookie": sessionCookie(token, url, env) }
  );
}
__name(handleLogin, "handleLogin");
async function createAndSendReset(env, origin, user) {
  const email = normalizeEmail(user.email);
  const token = newResetToken();
  const id = await sha256Hex(token);
  const now = Date.now();
  const prev = await env.PORTAL_USERS.get(`resetfor:${email}`, "text");
  if (prev && /^[0-9a-f]{64}$/.test(prev)) await env.PORTAL_USERS.delete(`reset:${prev}`);
  await env.PORTAL_USERS.put(`reset:${id}`, JSON.stringify({ email, exp: now + RESET_TTL_S * 1e3, used: false, created: now }), {
    expirationTtl: RESET_TTL_S
  });
  await env.PORTAL_USERS.put(`resetfor:${email}`, id, { expirationTtl: RESET_TTL_S });
  await sendResetEmail(env, { to: email, name: user.name || "", resetUrl: `${origin}/reset?token=${token}` });
}
__name(createAndSendReset, "createAndSendReset");
async function handleForgot(request, env, url, clientIp, waitUntil) {
  const bad = apiGuard(request, env, url);
  if (bad) return bad;
  const body = await readJson(request);
  const email = normalizeEmail(body && body.email);
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email)) return json2(400, { error: "Enter your email address." });
  const now = Date.now();
  const key = `${clientIp || "unknown"}|${email}`;
  const st = rateState(key, now, forgotHits);
  if (st && st.count >= RATE_MAX_FAILS) return tooMany(st, now);
  noteFailure(key, now, forgotHits);
  if (typeof env.PORTAL_USERS.put !== "function" || typeof env.PORTAL_USERS.delete !== "function") {
    return json2(503, { error: "Password reset is not available on this server." });
  }
  const origin = String(env.APP_ORIGIN || url.origin).replace(/\/+$/, "");
  const work = (async () => {
    const user = await findUser(env, email);
    if (user) await createAndSendReset(env, origin, user);
  })().catch((e) => console.error("[reset] could not create reset link:", e && e.name || "error"));
  if (waitUntil) waitUntil(work);
  else await work;
  await sleep(300 + Math.floor(Math.random() * 500));
  return json2(200, { ok: true, message: GENERIC_FORGOT_MSG });
}
__name(handleForgot, "handleForgot");
async function handleReset(request, env, url, clientIp) {
  const bad = apiGuard(request, env, url);
  if (bad) return bad;
  const body = await readJson(request);
  if (!body) return json2(400, { error: "Invalid request" });
  const token = typeof body.token === "string" ? body.token : "";
  const password = typeof body.password === "string" ? body.password : "";
  const confirm = typeof body.confirm === "string" ? body.confirm : null;
  const now = Date.now();
  const ipKey = clientIp || "unknown";
  const st = rateState(ipKey, now, resetFails);
  if (st && st.count >= RESET_MAX_FAILS) return tooMany(st, now);
  if (password.length < MIN_PASSWORD) return json2(400, { error: `Use at least ${MIN_PASSWORD} characters.`, field: "password" });
  if (password.length > 1024) return json2(400, { error: "That password is too long.", field: "password" });
  if (confirm !== null && confirm !== password) return json2(400, { error: "The two passwords do not match.", field: "confirm" });
  if (typeof env.PORTAL_USERS.put !== "function" || typeof env.PORTAL_USERS.delete !== "function") {
    return json2(503, { error: "Password reset is not available on this server." });
  }
  const badToken = /* @__PURE__ */ __name(async () => {
    noteFailure(ipKey, now, resetFails);
    await sleep(200 + Math.floor(Math.random() * 300));
    return json2(400, { error: BAD_TOKEN_MSG, field: "token" });
  }, "badToken");
  if (!RESET_TOKEN_RE.test(token)) return badToken();
  const id = await sha256Hex(token);
  const rec = await env.PORTAL_USERS.get(`reset:${id}`, "json");
  if (!rec || rec.used || typeof rec.exp !== "number" || rec.exp <= now || !rec.email) {
    if (rec) await env.PORTAL_USERS.delete(`reset:${id}`);
    return badToken();
  }
  const email = normalizeEmail(rec.email);
  const user = await env.PORTAL_USERS.get(`user:${email}`, "json");
  if (!user || !user.passwordHash) {
    await env.PORTAL_USERS.delete(`reset:${id}`);
    return badToken();
  }
  await env.PORTAL_USERS.delete(`reset:${id}`);
  if (await env.PORTAL_USERS.get(`resetfor:${email}`, "text") === id) await env.PORTAL_USERS.delete(`resetfor:${email}`);
  const updated = {
    ...user,
    passwordHash: await hashPassword(password),
    passwordVersion: passwordVersionOf(user) + 1,
    // signs out every existing session for this user
    passwordChangedAt: new Date(now).toISOString()
  };
  await env.PORTAL_USERS.put(`user:${email}`, JSON.stringify(updated));
  resetFails.delete(ipKey);
  for (const k of failures.keys()) if (k.endsWith(`|${email}`)) failures.delete(k);
  return json2(200, { ok: true, next: "/login?reset=1" }, { "set-cookie": clearCookie(url, env) });
}
__name(handleReset, "handleReset");
async function handleLogout(request, env, url) {
  if (request.method !== "POST") return json2(405, { error: "Method not allowed" }, { allow: "POST" });
  if (!sameOrigin(request, url)) return json2(403, { error: "Bad origin" });
  const ct = request.headers.get("content-type") || "";
  const cookie = clearCookie(url, env);
  if (ct.includes("application/x-www-form-urlencoded") || ct.includes("multipart/form-data")) {
    return redirect("/login?signed_out=1", 303, { "set-cookie": cookie });
  }
  return json2(200, { ok: true }, { "set-cookie": cookie });
}
__name(handleLogout, "handleLogout");
function wantsHtml(request, path) {
  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/html")) return true;
  const last = path.split("/").pop();
  return path.endsWith("/") || last.endsWith(".html") || !last.includes(".");
}
__name(wantsHtml, "wantsHtml");
function assetPathFor(path) {
  if (path === "/login" || path === "/login/") return "/login/index.html";
  if (path === "/forgot" || path === "/forgot/") return "/forgot/index.html";
  if (path === "/reset" || path === "/reset/") return "/reset/index.html";
  if (path === "/portal" || path === "/portal/") return "/portal/index.html";
  if (path.endsWith("/")) return path + "index.html";
  return path;
}
__name(assetPathFor, "assetPathFor");
async function serveAsset(request, env, url, path) {
  const target = new URL(assetPathFor(path), url);
  const res = await env.ASSETS.fetch(new Request(target, { method: request.method, headers: request.headers }));
  return res;
}
__name(serveAsset, "serveAsset");
var AUTH_PAGES = ["/login", "/forgot", "/reset"];
var isPublicPath = /* @__PURE__ */ __name((path) => AUTH_PAGES.some((p) => path === p || path === p + "/" || path === p + "/index.html") || path === "/robots.txt" || path.startsWith("/static/"), "isPublicPath");
async function handle(request, env, { clientIp = "", waitUntil = null } = {}) {
  const url = new URL(request.url);
  let path;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return finalize(new Response("Bad request", { status: 400 }));
  }
  if (path.includes("\0") || path.split("/").includes("..")) return finalize(new Response("Bad request", { status: 400 }));
  if (path === "/api/login") return finalize(await handleLogin(request, env, url, clientIp));
  if (path === "/api/logout") return finalize(await handleLogout(request, env, url));
  if (path === "/api/forgot-password") return finalize(await handleForgot(request, env, url, clientIp, waitUntil));
  if (path === "/api/reset-password") return finalize(await handleReset(request, env, url, clientIp));
  const method = request.method;
  let session = env.NOT_PROVISIONED || !env.SESSION_SECRET ? null : await readSession(parseCookies(request.headers.get("cookie"))[SESSION_COOKIE], env.SESSION_SECRET);
  let sessionUser = null;
  let staleCookie = false;
  const isStatic = path.startsWith("/static/") || path === "/robots.txt";
  if (session && !isStatic) {
    sessionUser = env.PORTAL_USERS ? await findUser(env, session.email) : null;
    if (!sessionUser || passwordVersionOf(sessionUser) !== session.pv) {
      session = null;
      sessionUser = null;
      staleCookie = true;
    }
  }
  const done = /* @__PURE__ */ __name((res2, opts) => {
    const out2 = finalize(res2, opts);
    if (staleCookie && !out2.headers.has("set-cookie")) out2.headers.append("set-cookie", clearCookie(url, env));
    return out2;
  }, "done");
  if (path === "/api/me") {
    if (method !== "GET" && method !== "HEAD") return done(json2(405, { error: "Method not allowed" }));
    if (!session) return done(json2(401, { error: "Not signed in" }));
    return done(json2(200, { email: session.email, name: sessionUser.name || "" }));
  }
  if (path.startsWith("/api/")) return done(json2(session ? 404 : 401, { error: session ? "Not found" : "Not signed in" }));
  if (path === "/portal/measure/api" || path.startsWith("/portal/measure/api/")) {
    if (!session) return done(json2(401, { error: "Not signed in" }));
    if (env.NOT_PROVISIONED || !env.SESSION_SECRET || !env.PORTAL_USERS) return done(json2(503, { error: PROVISION_MSG }));
    return done(await handleMeasureApi(request, env, url, path));
  }
  if (method !== "GET" && method !== "HEAD") return done(new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } }));
  if (isPublicPath(path)) {
    if ((path === "/login" || path === "/login/") && session) {
      return done(redirect(safeNext(url.searchParams.get("next"))));
    }
    return done(await serveAsset(request, env, url, path), { privateBody: false });
  }
  if (env.NOT_PROVISIONED || !env.SESSION_SECRET || !env.PORTAL_USERS) {
    return done(htmlMessage(503, "Portal not set up", PROVISION_MSG));
  }
  if (path === "/") return done(redirect(session ? "/portal" : "/login"));
  if (!session) {
    if (wantsHtml(request, path)) {
      return done(redirect(`/login?next=${encodeURIComponent(path + url.search)}`));
    }
    return done(new Response("Unauthorized", { status: 401, headers: { "content-type": "text/plain; charset=utf-8" } }));
  }
  if (path === "/portal/proposals") return done(redirect("/portal/proposals/" + url.search, 301));
  if (path === "/portal/measure") return done(redirect("/portal/measure/" + url.search, 301));
  const res = await serveAsset(request, env, url, path);
  const out = done(res);
  if (session.refresh) {
    out.headers.append("set-cookie", sessionCookie(await createSession(session.email, env.SESSION_SECRET, void 0, session.pv), url, env));
  }
  return out;
}
__name(handle, "handle");

// src/worker.js
var worker_default = {
  async fetch(request, env, ctx) {
    return handle(request, env, { clientIp: request.headers.get("cf-connecting-ip") || "", waitUntil: /* @__PURE__ */ __name((p) => ctx.waitUntil(p), "waitUntil") });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
