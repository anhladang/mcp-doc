# Đăng ký nhận thông báo với Python

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đăng ký nhận thay đổi của bảng công việc, tải lại khi có sự kiện và phục hồi sau khi server đóng luồng. Đọc [bài học tổng quan](../../README.md) trước.

## Chuẩn bị và thiết lập

Dùng Python 3.13.17. Trong thư mục này:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Trên macOS/Linux, kích hoạt bằng `source .venv/bin/activate`. Phiên bản cố định duy nhất là MCP SDK 2.3.0.

## Chạy

```powershell
python -W error client.py
```

Client khởi động `server.py` qua stdio, đi qua một vòng đời đăng ký và in báo cáo JSON. So sánh với [kết quả mong đợi](../../README.md#run-the-lab).

## Kiểm chứng

```powershell
python -W error -m unittest -v test_subscriptions
```

Kết quả mong đợi: 14 bài kiểm thử đạt. Phần lớn kết nối trực tiếp đến server trong cùng tiến trình. Riêng bài mất kênh truyền chạy bộ điều phối JSON-RPC của SDK qua luồng bộ nhớ, đóng luồng ra của server mà không có kết quả hoàn tất rồi mở kết nối mới. Bài này kiểm tra `SubscriptionLost`, việc đăng ký lại, dữ liệu mới sau khi lỡ một thay đổi, không phát lại sự kiện và việc nhận sự kiện mới. Các bài gửi lại đưa server qua `recording_relay` của `wire_recorder.py`, bỏ phản hồi đầu tiên của `add_task`, rồi gửi lại có và không có `operation_key`. Bài kiểm tra client trong tài liệu chạy client stdio dưới dạng tiến trình con với `--record` rồi kiểm tra bản ghi.

## Ghi lại nội dung trao đổi

```powershell
python -W error client.py --record trace.jsonl
python -W error wire_recorder.py --check trace.jsonl
```

Để ghi server stdio bất kỳ, viết bằng ngôn ngữ nào cũng được, đặt bộ ghi trước lệnh của nó: `python wire_recorder.py --out trace.jsonl -- <server command>`. Xem [Phân biệt luồng đăng ký với luồng của lời gọi](../../README.md#tell-the-listen-stream-from-the-call-stream).
