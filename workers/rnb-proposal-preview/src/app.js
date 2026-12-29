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

