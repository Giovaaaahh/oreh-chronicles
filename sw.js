// Oreh Chronicles: the pictures come from the cache once seen. On a PC the page itself is always asked fresh, and the cache only
// stands in when there is no connection. On a phone the page opens from the cache too, when it is still today's (build.json says it).
const PHONE = /iPhone|iPod|iPad|Android/.test(self.navigator.userAgent), BUILD = "2027-01-01-2246";
const CACHE = PHONE ? "oreh-phone-1" : "oreh-ai-966c586669", FONTS = "oreh-letters-1", PAGE = "page", LIST = "list";
const OLD = {"name":"oreh-ai-eb2433406b","gone":["art/bg208/s/lighthouse95.webp","art/bg208/s/muster195.webp"]};
const HOME = new URL("./", location).href, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const rel = (u) => { const x = u.split(/[?#]/)[0]; return x.startsWith(HOME) ? decodeURIComponent(x.slice(HOME.length)) : null; };
const PICTURE = /^(art|icons)\//;

/** A phone at a new build: of the pictures it has, only the ones that changed go. */
const tidy = async () => {
  const c = await caches.open(CACHE), had = await c.match(HOME + LIST), res = await fetch("update.json?b=" + BUILD, { cache: "no-store" });
  const now = res.ok ? (await res.clone().json()).files : null;
  if (!had && OLD.name && (await caches.has(OLD.name))) {
    // the first time: what the phone already has comes along
    const o = await caches.open(OLD.name), gone = new Set(OLD.gone);
    for (const q of await o.keys()) { const p = rel(q.url); if (p && PICTURE.test(p) && !gone.has(p)) { const r = await o.match(q); if (r) await c.put(q, r); } }
  } else if (had && now) {
    const was = (await had.json()).files;
    for (const q of await c.keys()) { const p = rel(q.url); if (p && PICTURE.test(p) && !p.startsWith("art/cards/") && (was[p]?.[0] ?? "") !== (now[p]?.[0] ?? "")) await c.delete(q); }
  }
  if (now) await c.put(HOME + LIST, res);
};
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  if (PHONE) await tidy().catch(() => {});
  for (const k of await caches.keys()) if (k !== CACHE && !(PHONE && k === FONTS)) await caches.delete(k);
  await self.clients.claim();
})()));

/** The page a phone keeps, whole or not at all, with the build it is. */
const keepPage = async (c, res) => {
  const b = await res.arrayBuffer(), t = new TextDecoder().decode(b), id = /const BUILD = "(\d{4}-\d\d-\d\d-\d{4})"/.exec(t)?.[1];
  if (id && /<\/html>\s*$/.test(t.slice(-200))) await c.put(HOME + PAGE, new Response(b, { headers: { "content-type": "text/html; charset=utf-8", "x-oreh-build": id } }));
};
const page = async (e) => {
  const c = await caches.open(CACHE), had = await c.match(HOME + PAGE);
  const fresh = async () => { const res = await fetch(new Request(HOME, { cache: "no-store", credentials: "same-origin" })); if (res.ok) e.waitUntil(keepPage(c, res.clone()).catch(() => {})); return res; };
  if (!had) return fresh();
  // is it still today's? No answer in a second and a half, or no connection: the page kept here opens (it looks for a newer one by itself)
  const now = await Promise.race([fetch("build.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => String(j?.build ?? ""), () => ""), wait(1500).then(() => "")]);
  if (now > (had.headers.get("x-oreh-build") ?? "")) { const r = await Promise.race([fresh().catch(() => null), wait(9000).then(() => null)]); if (r?.ok) return r; }
  return had;
};
const letters = async (e, req) => {
  const c = await caches.open(FONTS), hit = await c.match(req.url), get = () => fetch(req.url, { mode: "cors", credentials: "omit" }).then((r) => { if (r.ok) e.waitUntil(c.put(req.url, r.clone())); return r; });
  if (!hit) return get().catch(() => fetch(req));
  if (/googleapis/.test(req.url)) e.waitUntil(get().catch(() => {}));
  return hit;
};

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (PHONE && /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) { e.respondWith(letters(e, req)); return; }
  if (url.origin !== location.origin) return;
  const keep = (res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); } return res; };
  if (url.pathname.includes("/art/") || url.pathname.includes("/icons/")) {
    // (a phone asks the site itself, never the browser’s own memory: a picture that has just changed would come back old, and stay)
    e.respondWith(caches.match(req).then((hit) => hit ?? fetch(PHONE ? new Request(req.url, { cache: "no-cache", credentials: "same-origin" }) : req).then(keep)));
    return;
  }
  if (PHONE) {
    const p = rel(req.url);
    if (req.mode === "navigate" && (p === "" || p === "index.html")) { e.respondWith(page(e)); return; }
    if (url.search) return;
  }
  e.respondWith(fetch(req.mode === "navigate" ? new Request(req.url, { cache: "no-store", credentials: "same-origin" }) : req).then(keep).catch(() => caches.match(req)));
});
