# Bài tự chọn – Tra cứu mã trên máy qua stdio

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Dùng CPython **3.13.17** và **mcp==2.3.0** như trong [hướng dẫn thiết lập client Python](../README.md). Bạn cũng cần cài Git.

Bạn sẽ tạo một kho Git tạm, chỉ định rõ thư mục để client MCP tìm và gọi công cụ tra cứu mã trên máy. Bài này không cần tài khoản đám mây. Sau khi cài đúng phiên bản gói phụ thuộc, bạn có thể làm bài ngoại tuyến.

## Tạo kho mã tạm

Bắt đầu từ thư mục ví dụ và chọn một thư mục **mới, trống** để làm bài. Các lệnh sau tạo thư mục `lookup-fixture` trong thư mục tạm của hệ điều hành rồi chỉ sao chép tệp ví dụ đi kèm vào đó. Nếu đường dẫn đã tồn tại, hãy chọn tên khác.

**PowerShell**

```powershell
$env:LOOKUP_REPO = Join-Path $env:TEMP "lookup-fixture"
New-Item -ItemType Directory -Path $env:LOOKUP_REPO -ErrorAction Stop
git init $env:LOOKUP_REPO
Copy-Item fixture\example.py $env:LOOKUP_REPO
python client.py
```

**macOS hoặc Linux**

```bash
export LOOKUP_REPO="$(mktemp -d)"
git init "$LOOKUP_REPO"
cp fixture/example.py "$LOOKUP_REPO/"
python client.py
```

Client khởi chạy `server.py` với thư mục đã chọn rồi gửi yêu cầu `server/discover` thật. Sau khi thấy `find_symbol` trong danh sách công cụ, client gọi công cụ này để tìm `parse_config`. Kết quả chỉ ra định nghĩa ở dòng 1 và lời gọi bên trong `load_config` ở dòng 6. Hãy thử sửa `example.py` trong kho tạm rồi chạy lại client.

Khi hoàn tất, chỉ xóa thư mục tạm bạn đã tạo.

## Phạm vi và giới hạn của bài tập

- **Chọn thư mục không tạo môi trường cách ly (sandbox).** Tiến trình server có các quyền mà hệ điều hành cấp cho người khởi chạy. Hãy dùng thư mục tạm, kiểm tra server trước khi chạy và áp dụng cơ chế cách ly của hệ điều hành nếu cần.
- Ví dụ này chỉ đọc `example.py`, không tạo chỉ mục hay bộ nhớ đệm. Các server tra cứu mã khác có thể ghi những dữ liệu đó. Bản thân lệnh `git init` cũng tạo thư mục `.git`.
- Client trong bài không kết nối với mô hình. Nếu có kết nối, client có thể gửi các dòng mã mà công cụ trả về cho nhà cung cấp mô hình. Hãy xem xét dữ liệu và quyền truy cập trước khi bật tính năng này. Không gửi thông tin bí mật.
- Công cụ phân tích cú pháp Python mà không chạy tệp. Nó chỉ tìm lời gọi trực tiếp theo tên. Để xác định đầy đủ quan hệ giữa các lời gọi, bạn cần phân tích thêm bí danh, phương thức, lời gọi động, lệnh import và hành vi khi chạy. Công cụ quy các lời gọi trong decorator và giá trị mặc định của tham số cho hàm bao ngoài, hoặc cho phạm vi mô-đun nếu không có hàm bao ngoài. Nó đọc tối đa 64 KiB và từ chối `example.py` nếu đó là liên kết tượng trưng (symlink).

Chạy [bộ kiểm thử Python dùng chung của mô-đun 03](../../../../tests/python/README.md) để kiểm tra discovery, lời gọi công cụ và cách xử lý lỗi. Bạn có thể tham khảo [Sem](https://github.com/Ataraxy-Labs/sem), một server tra cứu mã nguồn mở áp dụng các ý tưởng tương tự vào kho mã thật. Bài tập không yêu cầu hay khuyến nghị riêng sản phẩm này.
