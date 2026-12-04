// Trang quản trị: đăng nhập, bật/tắt bảo trì, sửa key.
// Lưu bằng cách commit config.json lên GitHub -> Cloudflare tự build và deploy lại.
const COOKIE = "adm", TTL = 8 * 3600;
const enc = new TextEncoder();
const fails = new Map(); // ip -> { n, t }  (chống dò mật khẩu, tính theo từng máy chủ)

const json = (o, s = 200, h = {}) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...h } });

async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
  return [...sig].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEq(a, b) {
  a = enc.encode(String(a)); b = enc.encode(String(b));
  let d = a.length ^ b.length;
  for (let i = 0, n = Math.max(a.length, b.length); i < n; i++) d |= (a[i] || 0) ^ (b[i] || 0);
  return d === 0;
}
const secretOf = (env) => env.SESSION_SECRET || env.ADMIN_PASS || "";

async function authed(request, env) {
  const c = (request.headers.get("cookie") || "").split(/;\s*/).find((x) => x.startsWith(COOKIE + "="));
  if (!c || !secretOf(env)) return false;
  const [exp, sig] = c.slice(COOKIE.length + 1).split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEq(sig, await hmac(secretOf(env), "adm." + exp));
}
const cookie = (v, age) => `${COOKIE}=${v}; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;

function limited(ip) { const f = fails.get(ip); return !!f && f.n >= 5 && Date.now() - f.t < 600000; }
function addFail(ip) {
  const f = fails.get(ip);
  if (!f || Date.now() - f.t > 600000) fails.set(ip, { n: 1, t: Date.now() }); else { f.n++; f.t = Date.now(); }
}

/* ---- kiểm tra danh sách key ---- */
function checkKeys(list) {
  if (!Array.isArray(list) || list.length < 1 || list.length > 20) return { msg: "Cần từ 1 đến 20 key." };
  const keys = [], ids = new Set();
  for (const raw of list) {
    const m = /^younj-file-([A-Za-z0-9]{8,40})$/.exec(String(raw).trim());
    if (!m) return { msg: "Key không đúng dạng younj-file-XXXXXXXX (chữ và số, dài 8–40 ký tự): " + String(raw).slice(0, 50) };
    const k = "younj-file-" + m[1].toUpperCase(), id = m[1].slice(0, 2).toUpperCase();
    if (ids.has(id)) return { msg: "2 key đang trùng 2 ký tự đầu (" + id + "), hãy đổi để mỗi key có id riêng." };
    ids.add(id); keys.push(k);
  }
  return { keys };
}

/* ---- GitHub ---- */
const GH = (env, init = {}, qs = "") =>
  fetch(`https://api.github.com/repos/${env.GH_REPO}/contents/config.json${qs}`, {
    ...init,
    headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: "application/vnd.github+json", "user-agent": "apikeyfile-admin", "x-github-api-version": "2022-11-28", ...(init.headers || {}) },
  });
const branchOf = (env) => env.GH_BRANCH || "main";
async function readRepo(env) {
  const r = await GH(env, {}, "?ref=" + encodeURIComponent(branchOf(env)));
  if (!r.ok) throw new Error("gh_read_" + r.status);
  const d = await r.json();
  const text = new TextDecoder().decode(Uint8Array.from(atob(d.content.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
  return { sha: d.sha, data: JSON.parse(text) };
}
async function writeRepo(env, sha, data, message) {
  const body = JSON.stringify(data, null, 2) + "\n";
  const content = btoa(String.fromCharCode(...enc.encode(body)));
  const r = await GH(env, { method: "PUT", body: JSON.stringify({ message, content, sha, branch: branchOf(env) }) });
  if (!r.ok) throw new Error("gh_write_" + r.status);
}
const view = (c) => ({ maintenance: c.maintenance === true, keys: c.keys || [], rev: c.rev || 0 });

export async function handleAdmin(request, env, url, { config, page }) {
  const p = url.pathname, post = request.method === "POST";

  if (p === "/admin" || p === "/admin/") {
    return new Response(page, {
      headers: {
        "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "x-frame-options": "DENY",
        "content-security-policy": "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'",
      },
    });
  }
  if (!p.startsWith("/admin/api/")) return new Response("Not found", { status: 404 });

  if (post) {
    const site = request.headers.get("sec-fetch-site");
    if (request.headers.get("x-admin") !== "1" || (site && site !== "same-origin")) return json({ ok: false, error: "csrf" }, 403);
  }

  if (p === "/admin/api/login" && post) {
    if (!env.ADMIN_USER || !env.ADMIN_PASS) return json({ ok: false, error: "not_configured" }, 500);
    const ip = request.headers.get("cf-connecting-ip") || "?";
    if (limited(ip)) return json({ ok: false, error: "too_many" }, 429);
    const b = (await request.json().catch(() => null)) || {};
    const ok = safeEq(b.user || "", env.ADMIN_USER) & safeEq(b.pass || "", env.ADMIN_PASS);
    if (!ok) { addFail(ip); await new Promise((r) => setTimeout(r, 600)); return json({ ok: false, error: "bad_login" }, 401); }
    fails.delete(ip);
    const exp = Math.floor(Date.now() / 1000) + TTL;
    return json({ ok: true }, 200, { "set-cookie": cookie(exp + "." + (await hmac(secretOf(env), "adm." + exp)), TTL) });
  }
  if (p === "/admin/api/logout" && post) return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });

  if (!(await authed(request, env))) return json({ ok: false, error: "auth" }, 401);

  if (p === "/admin/api/state") {
    let repo = null;
    if (env.GH_TOKEN && env.GH_REPO) { try { repo = view((await readRepo(env)).data); } catch (e) {} }
    return json({ ok: true, deployed: view(config), repo, github: !!(env.GH_TOKEN && env.GH_REPO) });
  }

  if (p === "/admin/api/save" && post) {
    if (!env.GH_TOKEN || !env.GH_REPO) return json({ ok: false, error: "no_github" }, 500);
    const b = (await request.json().catch(() => null)) || {};
    const hasM = typeof b.maintenance === "boolean", hasK = b.keys !== undefined;
    if (!hasM && !hasK) return json({ ok: false, error: "empty" }, 400);
    let next = {};
    if (hasK) { const v = checkKeys(b.keys); if (!v.keys) return json({ ok: false, error: "bad_keys", detail: v.msg }, 400); next.keys = v.keys; }
    let cur;
    try { cur = await readRepo(env); } catch (e) { return json({ ok: false, error: e.message }, 502); }
    const data = { maintenance: cur.data.maintenance === true, keys: cur.data.keys || [], rev: Date.now() };
    if (hasM) data.maintenance = b.maintenance;
    if (hasK) data.keys = next.keys;
    const msg = hasM && hasK ? "admin: cập nhật bảo trì và key" : hasM ? `admin: ${b.maintenance ? "bật" : "tắt"} bảo trì` : "admin: cập nhật key";
    try { await writeRepo(env, cur.sha, data, msg); } catch (e) { return json({ ok: false, error: e.message }, 502); }
    return json({ ok: true, rev: data.rev });
  }
  return json({ ok: false, error: "not_found" }, 404);
}
