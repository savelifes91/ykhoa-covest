# Y khoa · Covest

Thu vien lam sang tieng Viet, tra cuu theo chuyen khoa. Trang tinh, phat hanh qua GitHub Pages tai https://ykhoa.covest.vn

## Cau truc

- `index.html` — khung trang: thanh tren, menu chuyen khoa, vung noi dung
- `css/site.css` — toan bo giao dien
- `js/site.js` — menu, tim kiem, dieu huong theo hash, muc luc trong bai
- `index.html` chua danh muc chuyen khoa va bai viet trong the `<script id="muc-luc">` (nguon chinh)
- `data/bai-viet.json` — ban sao danh muc, dung lam du phong
- `bai/<id>.html` — noi dung tung bai (doan HTML, khong co the <html>)

## Them mot bai moi

1. Tao `bai/<id>.html`, mo dau bang `<h1>`, cac muc dung `<h2 id="...">`.
2. Them mot muc vao mang `baiViet` trong the `<script id="muc-luc">` cua `index.html` (va cap nhat `data/bai-viet.json` cho khop) voi `id`, `tieuDe`, `chuyenKhoa`, `ngay`, `tomTat`, `tuKhoa`.
