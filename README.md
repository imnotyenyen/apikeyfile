# apikeyfile — Cloudflare Worker nhận key

- `worker.js`, `wrangler.toml`, `config.json` ở thư mục gốc
- `young/index.html` (trang nhận key), `young/baotri.html` (trang bảo trì, đường dẫn `/baotri`)
- `uploads/img/` ảnh Noel, truy cập qua `/img/tên-ảnh`
- Bảo trì: sửa `"maintenance"` trong `config.json` thành `true` rồi commit
- Thêm domain: mở `wrangler.toml`, bỏ `#` ở `routes` và thêm domain
