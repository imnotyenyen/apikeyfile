# apikeyfile — Cloudflare Worker nhận key

Vào worker → tự chuyển tới `/id=XX-ian` + 10 ký tự ngẫu nhiên (XX = 2 ký tự đầu của 1 trong 5 key).
Ví dụ: `https://apikeyfile.younj-locket.workers.dev/id=MR-ianFK6D3ZKTCN` → trang hiện key `younj-file-MRDFME78X02NEAODY4QS`.

## File
- `worker.js` — danh sách 5 key + logic chuyển hướng + API trả key
- `index.html` — trang nhiệm vụ / nhận key
- `wrangler.toml` — cấu hình + chỗ thêm domain

## Deploy (GitHub → Cloudflare)
1. Tạo repo GitHub, upload 4 file này (để ở thư mục gốc).
2. Cloudflare → Workers & Pages → Create → Import a repository → chọn repo.
3. Tên Worker: `apikeyfile`. Deploy command để mặc định `npx wrangler deploy`.
4. Sau này sửa file trên GitHub là Cloudflare tự deploy lại.

## Thêm domain
Mở `wrangler.toml`, bỏ dấu `#` ở `routes` và thêm mỗi domain 1 dòng, commit là xong.
Domain phải đang dùng DNS của Cloudflare.

## Đổi key
Sửa mảng `KEYS` trong `worker.js`. Mỗi key phải có 2 ký tự đầu khác nhau.
