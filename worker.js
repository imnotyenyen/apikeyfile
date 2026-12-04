import html from "./young/index.html";
import baotri from "./young/baotri.html";
import config from "./config.json";
import adminPage from "./young/admin.html";
import { handleAdmin } from "./admin.js";
/* ============================================================
   5 KEY CỐ ĐỊNH — muốn đổi key chỉ cần sửa danh sách này.
   id trên link = 2 ký tự đầu (viết hoa) sau "younj-file-".
   Các key phải có 2 ký tự đầu khác nhau.
   ============================================================ */
const KEYS = config.keys;

const PREFIX = "younj-file-";
const TAG = "ian";          // chữ cố định trước phần ngẫu nhiên
const RAND_LEN = 10;         // số ký tự ngẫu nhiên
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const BY_ID = new Map(
  KEYS.map((k) => [k.slice(PREFIX.length, PREFIX.length + 2).toUpperCase(), k])
);
if (BY_ID.size !== KEYS.length) {
  throw new Error("Có 2 key trùng 2 ký tự đầu — hãy đổi để mỗi key có id riêng.");
}

const ID_RE = new RegExp(`^([A-Z0-9]{2})-${TAG}[A-Za-z0-9]{${RAND_LEN}}$`);

function randomInt(max) {
  return crypto.getRandomValues(new Uint32Array(1))[0] % max;
}

function newPath() {
  const ids = [...BY_ID.keys()];
  const id = ids[randomInt(ids.length)];
  let rand = "";
  for (let i = 0; i < RAND_LEN; i++) rand += ALPHABET[randomInt(ALPHABET.length)];
  return `/id=${id}-${TAG}${rand}`;
}

const NO_STORE = { "cache-control": "no-store" };

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...NO_STORE },
  });
}
// Chặn công cụ tải source / bot: trình duyệt thật luôn gửi Sec-Fetch-*, công cụ tải web thường không
const BOT_UA = /curl|wget|python|httrack|scrapy|axios|node-fetch|go-http|java\/|okhttp|libwww|aiohttp|headless|phantom|puppeteer|playwright|selenium|postman|insomnia|bot|crawl|spider/i;
function isBrowser(request, kind) {
  const h = request.headers, ua = h.get("user-agent") || "";
  if (!ua || BOT_UA.test(ua)) return false;
  const dest = h.get("sec-fetch-dest"), site = h.get("sec-fetch-site"), mode = h.get("sec-fetch-mode");
  if (!dest) return /^Mozilla\//.test(ua) && !!h.get("accept-language"); // trình duyệt cũ không gửi Sec-Fetch
  if (kind === "page") return dest === "document" && mode === "navigate";
  if (kind === "api") return site === "same-origin" && dest === "empty";
  return site === "same-origin" && ["image", "script", "style", "audio", "video", "font"].includes(dest);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
        const kind = pathname.startsWith("/api/") || pathname.startsWith("/admin/api/") ? "api" : pathname.startsWith("/img/") || pathname.startsWith("/js/") ? "asset" : "page";
    if (!isBrowser(request, kind)) return new Response("Forbidden", { status: 403, headers: NO_STORE });
    if (kind === "asset") return env.ASSETS.fetch(request);
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return handleAdmin(request, env, url, { config, page: adminPage });
    // Chế độ bảo trì: đặt "maintenance": true trong config.json
    const maintenance = config.maintenance === true;
    const go = (to) => new Response(null, { status: 302, headers: { location: to, ...NO_STORE } });
    if (pathname === "/api/status") return json({ maintenance, rev: config.rev || 0 })
    if (pathname === "/baotri.html") return go("/baotri");
    if (maintenance) {
      if (pathname === "/api/key") return json({ ok: false, maintenance: true }, 503);
      if (pathname === "/baotri") {
        return new Response(baotri, {
          headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", ...NO_STORE },
        });
      }
      return go("/baotri");
    }
    if (pathname === "/baotri") return go("/");

    // Trang gọi để lấy key theo id trên link
    if (pathname === "/api/key") {
      const site = request.headers.get("Sec-Fetch-Site");
      if (site && site !== "same-origin") return json({ ok: false }, 403);
      const m = (url.searchParams.get("id") || "").match(ID_RE);
      const key = m && BY_ID.get(m[1]);
      return key ? json({ ok: true, key }) : json({ ok: false }, 404);
    }

    // Trang nhận key: /id=MR-ianFK6D3ZKTCN
    if (pathname.startsWith("/id=")) {
      const m = pathname.slice(4).match(ID_RE);
      if (m && BY_ID.has(m[1])) {
        return new Response(html, {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "x-robots-tag": "noindex",
            "x-content-type-options": "nosniff",
            ...NO_STORE,
          },
        });
      }
    }

    // Mọi đường dẫn khác (kể cả trang chủ): chọn ngẫu nhiên 1 trong 5 key rồi chuyển hướng
    return new Response(null, {
      status: 302,
      headers: { location: new URL(newPath(), url).toString(), ...NO_STORE },
    });
  },
};
