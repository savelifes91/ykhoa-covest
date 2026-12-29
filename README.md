# Y khoa · Covest

Thu vien lam sang tieng Viet, tra cuu theo chuyen khoa. Trang tinh, phat hanh qua GitHub Pages tai https://ykhoa.covest.vn

## Cau truc

- `index.html` — khung trang: thanh tren, menu chuyen khoa, vung noi dung
- `css/site.css` — toan bo giao dien
- `js/site.js` — menu, tim kiem, dieu huong theo hash, muc luc trong bai
- `data/bai-viet.json` — danh muc chuyen khoa va bai viet
- `bai/<id>.html` — noi dung tung bai (doan HTML, khong co the <html>)

## Them mot bai moi

1. Tao `bai/<id>.html`, mo dau bang `<h1>`, cac muc dung `<h2 id="...">`.
2. Them mot muc vao mang `baiViet` trong `data/bai-viet.json` voi `id`, `tieuDe`, `chuyenKhoa`, `ngay`, `tomTat`, `tuKhoa`.
