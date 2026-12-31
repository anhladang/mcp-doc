# Client elicitation dạng URL bằng Java

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Đây là bản Java của `url_client.py`, client trong [bài thực hành dạng URL](../../README.md#run-the-url-mode-lab). Nó chỉ dùng API mới (`io.modelcontextprotocol.modern`) của [MCP Java SDK 2.2.0](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0) chính thức và giao tiếp với `url_server.py` của Python. Bài này không có server Java.

Client cho biết tên server, URL đầy đủ và host đích, rồi hỏi trước khi mở bất cứ thứ gì. Nó không bao giờ tự gửi yêu cầu đến URL đó, và chỉ biết kết quả bằng cách gửi lại `tools/call` ban đầu.

## Chuẩn bị

- Temurin JDK 25 (đã kiểm tra với 25.0.5.1+2) và Maven 3.9.x.
- Môi trường của [lời giải Python](../python/README.md), để chạy `url_server.py` và phần so sánh tương đương.

## Build và kiểm thử

Trong `solution/java`:

```powershell
mvn -B -ntp verify
```

Kết quả mong đợi: `Tests run: 4, Failures: 0, Errors: 0, Skipped: 0` và `BUILD SUCCESS`. Bước build tạo `target/url-client.jar`.

## Chạy

Qua STDIO, client khởi động `../python/url_server.py` bằng `python` trong `PATH`. Kích hoạt môi trường Python, rồi trong `solution/java`:

```powershell
java -jar target/url-client.jar
```

Thêm `--python <path>` để dùng trình thông dịch khác, `--no-browser` để in URL thay vì mở trình duyệt, hoặc `--city` để đổi thành phố.

Gõ `open`. Trình duyệt mặc định mở trang. Đăng nhập bằng `local-process`, nhập key giả như `demo-key-12345` rồi chọn **Connect**. Quay lại terminal và nhấn Enter.

Với HTTP, khởi động server trong `solution/python` với môi trường đã kích hoạt:

```powershell
python -W error url_server.py --http
```

Rồi trong terminal khác, tại `solution/java`:

```powershell
java -jar target/url-client.jar --url http://127.0.0.1:8118/mcp
```

Client gửi `Bearer local-alice`, nên hãy đăng nhập vào trang bằng `local-alice`. Lần chạy dưới đây dùng `--no-browser`, và Enter được nhấn một lần khi bước trong trình duyệt chưa xong. Cổng và ID liên kết khác nhau ở mỗi lần chạy:

<!-- markdownlint-disable MD013 -->
```text
input_required: original request has ended
Server "Demo forecast" (http://127.0.0.1:8118/mcp) asks you to open a page in your browser.
Reason: Enter your demo forecast API key on this page. It goes only to the server.
Full URL: http://127.0.0.1:51035/connect/upDePQfO-eOTSLVNw0i6l0FduiDzpPrE
Destination: >>> 127.0.0.1:51035 <<<
Warning: Loopback HTTP is for local development only.
open / decline / cancel: open
Copy the full URL above into your browser.
Finish in the browser, then press Enter to retry (or type cancel):
input_required: original request has ended
The server says the browser step isn't finished yet.
Finish in the browser, then press Enter to retry (or type cancel):
complete: Demo forecast for Seattle: mild and dry (made-up data). Your key stayed on the server.
```
<!-- markdownlint-enable MD013 -->

Khởi động lại server, chạy lại client và gõ `decline` để thấy trường hợp không thành công rõ ràng:

```text
open / decline / cancel: decline
error: decline: the demo service isn't connected, so no forecast was fetched
```

## Kiểm chứng tương đương với client Python

Với môi trường Python đã kích hoạt, trong `solution/java`, sau khi build:

```powershell
python -W error parity_check.py
```

Kết quả mong đợi: `Ran 6 tests` và `OK`. Mỗi kịch bản khởi động một `url_server.py` mới, vì server nhớ key đã kết nối. Script gõ câu trả lời thay người dùng và đóng vai trình duyệt: tải trang rồi gửi biểu mẫu với `Origin` của chính trang đó. Không mở trình duyệt thật. Các bài kiểm thử chứng minh:

- `test_http_open_connect_and_retry`: khi che cổng và ID liên kết, kết quả của Java và Python giống hệt nhau. Cả hai có bước đồng ý, một lần gửi lại sớm, bước trong trình duyệt rồi `complete:`.
- `test_http_decline`: kết quả giống hệt, kết thúc bằng `error: decline:`.
- `test_http_unrecognized_answer_cancels`: kết quả giống hệt, câu trả lời không nhận ra được sẽ hủy và không bao giờ mở trình duyệt.
- `test_stdio_open_connect_and_retry`: kết quả giống hệt qua STDIO, đăng nhập bằng `local-process`.
- `test_unknown_result_type_is_invalid_not_complete`: một proxy đổi `resultType` cuối thành `mystery`, client Java báo lỗi thay vì in kết quả.
- `test_known_gap_absent_result_type_is_accepted_as_complete`: một proxy bỏ `resultType` cuối, client Java chấp nhận là hoàn tất. Xem [Java SDK làm gì và không làm gì ở đây](#what-the-java-sdk-does-and-doesnt-do-here).

Các bài JUnit trong `UrlClientTest` kiểm tra việc phân tích URL, mã hóa ký tự điều khiển và ký tự dễ nhầm, bước đồng ý và việc không mở một liên kết hai lần.

## Các bước bài tập và bằng chứng

Dưới đây là sáu bước của bài tập tương đương cho Java.

1. **Khai báo `elicitation.url` ở mỗi yêu cầu.** Client chỉ đăng ký hàm xử lý URL bằng `ToolSpec.urlElicitation`, và SDK tạo khả năng của client từ các hàm đã đăng ký. `url_server.py` từ chối yêu cầu thiếu `elicitation.url` bằng `-32021` trước khi tạo liên kết, nên cả lời gọi đầu lẫn lần gửi lại sớm đều chứng minh điều này.
2. **Hiện server, URL đầy đủ và host rồi mới hỏi.** Xem `UrlModeUser.consent`. Kết quả khớp với client Python.
3. **Chỉ mở sau `open`.** Chỉ `open` mới gọi `java.awt.Desktop.browse` (hoặc in URL khi có `--no-browser`). Client không có đoạn mã nào gửi yêu cầu đến URL. `onlyOpenStartsTheBrowser` kiểm tra quy tắc đồng ý.
4. **Gửi lại lời gọi ban đầu.** Mỗi `callOnce()` gửi một yêu cầu JSON-RPC mới với ID mới. Lần gửi lại giữ nguyên đối số, đúng `requestState` và `inputResponses.connect`. Server chấp nhận trạng thái đã niêm phong, vốn gắn với bên gọi và đối số, rồi hoàn tất.
5. **Từ chối `resultType` lạ.** SDK làm việc này, như `test_unknown_result_type_is_invalid_not_complete` cho thấy. Trường hợp thiếu `resultType` là khoảng trống đã biết, mô tả bên dưới.
6. **In cùng các dòng như client Python.** Bốn bài kiểm thử so sánh toàn bộ kết quả, gồm các dòng `complete:` và `error: decline:`.
<a id="what-the-java-sdk-does-and-doesnt-do-here"></a>


## Java SDK làm gì và không làm gì ở đây

- **Có:** `ToolSpec.callOnce()` trả về `CallToolResult` hoặc `InputRequiredResult`, nên client tự chạy từng lượt và in mỗi dòng `input_required` như client Python. `call()` sẽ tự chạy các lượt qua hàm xử lý đã đăng ký. Xem [Tự chạy các lượt](https://github.com/modelcontextprotocol/java-sdk/blob/v2.2.0/docs/client-modern.md#running-the-rounds-yourself).
- **Có:** mỗi yêu cầu chỉ khai báo những dạng elicitation có hàm xử lý. Client này chỉ khai báo dạng URL. Client Python khai báo cả biểu mẫu và URL, vì SDK của nó khai báo cả hai cho một callback.
- **Không:** từ chối khi thiếu `resultType`. Từ 2026-07-28, kết quả phải có `resultType`, và client chỉ coi giá trị vắng mặt là `complete` với server dùng phiên bản cũ hơn. Java SDK 2.2.0 giải mã giá trị vắng mặt thành `complete` với mọi server, và dữ liệu đã giải mã không cho biết trường có bị thiếu không, nên client này không thêm được bước kiểm tra. `url_client.py` thì từ chối.
- **Khác theo thiết kế:** hết dữ liệu nhập trên terminal được tính là `cancel`. Client Python dừng với `EOFError`.
- **Khác theo thiết kế:** client phân tích URL bằng `java.net.URI`, chặt hơn `urlsplit` của Python. Nó hủy URL mà `URI` không phân tích được. Host được đọc từ phần authority thô, nên host ngoài ASCII vẫn có cảnh báo Punycode.
- **Chưa kiểm chứng (UNVERIFIED):** mở trình duyệt thật bằng `Desktop.browse`. Kiểm tra tự động dùng `--no-browser` nên không mở trình duyệt.
- **Không bao gồm:** server Java cho dạng URL, dạng biểu mẫu, Tasks và các phần mở rộng khác.
