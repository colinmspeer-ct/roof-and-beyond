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

