# Thu thập thông tin qua nhiều lượt với Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Học cách trả về `input_required`, bảo vệ trạng thái, lấy quyết định của người dùng và gửi lại với trạng thái nguyên vẹn. Đọc phần [ranh giới về danh tính và phát lại của bài học](../../README.md#protect-continuation-state).

## Chuẩn bị và thiết lập

Dùng Python 3.13.17. Trong thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS/Linux, kích hoạt bằng `source .venv/bin/activate`. Các phiên bản cố định là MCP SDK 2.3.0, Uvicorn 0.54.0 và httpx2 2.17.0. Phiên bản SDK tối thiểu là 2.0.0, ví dụ dùng bản mới hơn theo mục tiêu của kho mã.

## Chạy

```powershell
python -W error client.py
```

Bạn sẽ thấy `input_required: original request has ended`. Gõ `brief` khi được hỏi, kết quả là `complete: brief note about MCP`. Thử lại với `decline` hoặc `cancel`, sẽ không có ghi chú. Client không bao giờ tự đồng ý thay bạn.

Với HTTP, giữ server này chạy:

```powershell
python -W error server.py --http
```

Trong terminal khác với cùng môi trường:

```powershell
python -W error client.py --url http://127.0.0.1:8018/mcp
```

Cách tương tác giống như trên. Dừng server bằng Ctrl+C.

## Chạy bài thực hành dạng URL

`url_server.py` cung cấp `demo_forecast`, thu thập một API key giả trên trang loopback của chính nó. `url_client.py` hiện URL chính xác, hỏi trước khi mở trình duyệt, không bao giờ tự tải URL và gửi lại lời gọi ban đầu để biết kết quả. Đọc [phần hướng dẫn trong bài học](../../README.md#ask-in-the-browser-without-exposing-credentials) trước.

```powershell
python -W error url_client.py
```

Gõ `open`, đăng nhập vào trang bằng `local-process`, nhập key như `demo-key-12345` rồi nhấn Enter trong terminal. Kết quả mong đợi: `complete: Demo forecast for Seattle: mild and dry (made-up data). Your key stayed on the server.` Nếu gõ `decline`, bạn sẽ thấy `error: decline: the demo service isn't connected, so no forecast was fetched`. Thêm `--no-browser` để in URL thay vì mở trình duyệt.

Với HTTP, giữ `python -W error url_server.py --http` chạy, rồi:

```powershell
python -W error url_client.py --url http://127.0.0.1:8118/mcp
```

Đăng nhập vào trang bằng `local-alice`, danh tính mà client này gửi.

Cả hai client từ chối `resultType` không nhận ra được thay vì coi là hoàn tất. Xem [Kiểm tra resultType trước khi xử lý](../../README.md#check-resulttype-before-you-act).

## Kiểm chứng

```powershell
python -W error ..\..\test_protocol.py -- python -W error server.py
python -W error -m unittest -v test_url_mode test_result_type
npx --yes @modelcontextprotocol/inspector@2.18.0 --cli --protocol-era modern --transport stdio --method tools/list python server.py
```

Kết quả mong đợi: năm bài kiểm thử giao thức đạt, `Ran 27 tests` cùng `OK` cho phần dạng URL và `resultType`, và công cụ `preview_note`. Bộ kiểm thử tự khởi động, dừng server và chờ từng HTTP server trả lời trước khi bắt đầu. Inspector kiểm tra discovery, còn bài kiểm thử dùng client SDK chạy trọn các lượt. Xem [nguồn API và bằng chứng](../../README.md#source-provenance).
