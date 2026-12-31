# Lõi không lưu trạng thái với Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Tìm hiểu discovery, siêu dữ liệu trong từng lời gọi, mã tham chiếu tường minh và phân quyền giữa các bản sao server. Đọc [bài học và cảnh báo về danh tính chỉ dùng trên máy](../../README.md) trước khi chạy chế độ HTTP.

## Chuẩn bị và thiết lập

Dùng Python 3.13.17. Trong thư mục này, tạo và kích hoạt môi trường ảo rồi cài đúng các phiên bản đã cố định:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS/Linux, kích hoạt bằng `source .venv/bin/activate`. Các phiên bản cố định là MCP SDK 2.3.0, Uvicorn 0.54.0 và httpx2 2.17.0. Phiên bản SDK tối thiểu là 2.0.0, còn 2.3.0 là mục tiêu của kho mã.

## Chạy

```powershell
python -W error client.py
```

Kết quả mong đợi: discovery với `2026-07-28`, phiên bản cố ý sai bị từ chối (`-32022`), `Cache hints: ttlMs=0, cacheScope=private` và `Documents: guide`. Cả hai lời gọi STDIO báo bản sao `stdio`.

Với HTTP, giữ server này chạy:

```powershell
python -W error server.py --http
```

Trong terminal khác với cùng môi trường:

```powershell
python -W error client.py --url http://127.0.0.1:8017/mcp
```

Kết quả mong đợi: bước tạo và bước tiếp nối ở hai bản sao khác nhau, cùng `Documents: guide`. Dừng server bằng Ctrl+C.

Gateway chuyển tiếp ngay từng phần phản hồi, gồm cả xác nhận đăng ký nhận thông báo. Chỉ `subscriptions/listen` không có thời hạn đọc, còn lời gọi thông thường vẫn chờ tối đa năm giây ở phía sau. Khi luồng phía client kết thúc, gateway đóng phản hồi phía sau. Xem [bài 3.19](../../../19-subscriptions/README.md) về sự kiện thay đổi và cách đăng ký lại. Danh mục trong ví dụ này không thay đổi. Phiên bản server khai báo rõ cung cấp siêu dữ liệu danh tính được khuyến nghị trong phản hồi. Danh tính đó không bao giờ thay cho thông tin xác thực dạy học.

## Kiểm chứng

```powershell
python -W error ..\..\test_protocol.py -- python -W error server.py
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/list python server.py
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/call --tool-name create_basket python server.py
```

Kết quả mong đợi: năm bài kiểm thử đạt và hai công cụ được liệt kê. Bộ kiểm thử tự khởi động và dừng server. Nguồn API và giới hạn của bằng chứng nằm trong [bài học](../../README.md#inspector-and-source-provenance).
