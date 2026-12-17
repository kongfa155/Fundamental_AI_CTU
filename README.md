# Web báo cáo bài tập học kỳ

    npm install
    npm run dev

- Tên 4 thành viên: `src/pages/Home.jsx` (mảng `MEMBERS`)
- Nội dung/số liệu YOLO: `src/pages/Ex1Intro.jsx` (`DATASET_STATS`, `RESULTS`)
- Thêm mô hình + API: `src/config/models.js`; định dạng request/response: `src/lib/api.js`
- Bản đồ: `public/data/stanford-graph.json` hiện là **dữ liệu mẫu**. Thay bằng bản đồ thật:
  chạy `tools/export_graph.py` trong thư mục bài CS221, rồi chép file JSON vào `public/data/`.
- Thuật toán: `src/lib/search.js` (port từ submission.py)
