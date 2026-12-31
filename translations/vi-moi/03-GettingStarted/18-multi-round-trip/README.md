# Thu thập thông tin người dùng qua nhiều lượt

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bạn sẽ hỏi người dùng chọn kiểu ghi chú mà không giữ yêu cầu công cụ ban đầu ở trạng thái chờ. Server trả về `input_required`, client lấy quyết định của người dùng rồi gửi lại với ID yêu cầu mới. Công cụ chỉ xem trước văn bản: không gọi mô hình, không lưu tệp và không gây tác động thật nào.

## Mục tiêu bài học

- Khai báo elicitation dạng biểu mẫu trong khả năng của client ở mỗi yêu cầu.
- Nhận biết `input_required`, `inputRequests` và `requestState` được bảo vệ.
- Gửi lại nguyên trạng `requestState` cùng `inputResponses` và một JSON-RPC ID mới.
- Xử lý các trường hợp đồng ý, từ chối, hủy, trả lời sai định dạng và trạng thái hết hạn.
- Gắn lượt tiếp nối với bên gọi và đối số, mà không khẳng định là chống được phát lại hay coi đầu vào của người dùng là quyền.
- Từ chối `resultType` mà client không nhận ra, thay vì coi là hoàn tất.
- Thu thập thông tin bí mật bằng elicitation dạng URL: hiện đích chính xác, xin đồng ý, không bao giờ tải trước, và gửi lại yêu cầu ban đầu để biết kết quả.

## Chuẩn bị

Học xong [bài client](../02-client/README.md) và [yêu cầu không lưu trạng thái](../17-stateless-core/README.md). Chọn một bản triển khai:

| Ngôn ngữ | Môi trường chạy | SDK cố định | Hướng dẫn |
| --- | --- | --- | --- |
| Python | Python 3.13.17 | `mcp==2.3.0` | [Lời giải Python](solution/python/README.md) |
| TypeScript | Node.js 26.14.0 | Các gói tách rời 2.4.0, Node adapter 2.1.2 | [Lời giải TypeScript](solution/typescript/README.md) |
| C# | .NET SDK 10.0.404, `net10.0` | `ModelContextProtocol` và tích hợp ASP.NET Core 2.4.1 | [Lời giải C#](solution/dotnet/README.md) |

Không cần tài nguyên đám mây hay thông tin xác thực mô hình. Đây là các phiên bản mục tiêu của kho mã, không phải bản sớm nhất có hỗ trợ. Xem [bảng phiên bản tối thiểu](../../working/mcp-2026-07-28-migration.md#sdk-support). Java chỉ có client dạng URL, xem [bài tập tương đương (Java)](#parity-exercise-java). Rust chưa có ở đây, nhưng điều đó không có nghĩa SDK thiếu tính năng này.

## Chạy và quan sát quá trình trao đổi

Theo README của ngôn ngữ bạn chọn. Mặc định, client khởi động một server STDIO thật. Với HTTP, khởi động server bằng `--http` rồi truyền `--url http://127.0.0.1:8018/mcp` cho client.

| Giai đoạn | Diễn biến thực tế |
| --- | --- |
| Trước khi cần thông tin | Client gọi `preview_note` với `topic: "MCP"` và siêu dữ liệu khai báo hỗ trợ elicitation dạng biểu mẫu. |
| Cần thông tin | Server hoàn tất yêu cầu đó với `resultType: "input_required"`, một yêu cầu đầu vào `style` có phương thức `elicitation/create`, và trạng thái tiếp nối được bảo vệ. |
| Người dùng quyết định | Client hỏi `brief`, `detailed`, `decline` hoặc `cancel`. Đầu vào không nhận ra được không phải là đồng ý. Server không đẩy yêu cầu nào sang client. |
| Gửi lại | Client gọi cùng công cụ với cùng đối số, JSON-RPC ID mới, đúng `requestState` và `inputResponses.style`. Mọi siêu dữ liệu bắt buộc được gửi lại. |
| Hoàn tất | Server kiểm tra trạng thái và câu trả lời rồi trả `resultType: "complete"`. Chọn `brief` cho `brief note about MCP`. Từ chối hoặc hủy cho kết quả lỗi, không có ghi chú. |

Python và TypeScript thể hiện rõ hai lời gọi. C# dùng hàm xử lý elicitation và cơ chế tự gửi lại của SDK. Bài kiểm thử nội dung trao đổi xác minh ID mới, trạng thái không đổi, đối số và phản hồi đầu vào, chứ không giả định.

Yêu cầu thông tin dạng biểu mẫu khi client không khai báo khả năng này trả `-32021`. Python và C# kiểm tra rõ ở mọi lời gọi công cụ. Hàm hỗ trợ elicitation của TypeScript kiểm tra khi trả về yêu cầu đầu vào, kể cả lúc hỏi lại vì thiếu câu trả lời. Nó không đòi khả năng elicitation khi bản xem trước đã hoàn tất. Client của cả ba SDK đều tiếp tục khai báo khả năng biểu mẫu khi gửi lại.
<a id="check-resulttype-before-you-act"></a>


### Kiểm tra `resultType` trước khi xử lý

[Giao thức cơ bản](https://modelcontextprotocol.io/specification/2026-07-28/basic/index#result-responses) đặt ba quy tắc cho kết quả:

- Kết quả **PHẢI** (MUST) có `resultType`. Server theo phiên bản 2026-07-28 mà bỏ trường này là đã gửi kết quả không hợp lệ.
- Giá trị `resultType` mà client không nhận ra **PHẢI** (MUST) bị coi là không hợp lệ. Tập giá trị được hỗ trợ gồm các giá trị cốt lõi `complete` và `input_required`, cộng với giá trị từ các phần mở rộng đã khai báo. Client này không khai báo phần mở rộng nào.
- Client **PHẢI** (MUST) coi `resultType` vắng mặt là `complete` chỉ để tương thích ngược với server dùng phiên bản giao thức cũ hơn, vốn không gửi trường này.

Python SDK từ chối kết quả công cụ thiếu `resultType` trên kết nối 2026-07-28, nhưng lại chấp nhận chuỗi lạ như `"mystery"`. Client Python bù khoảng trống đó bằng một hàm kiểm tra nhỏ `known()`, báo lỗi thay vì in kết quả. `test_result_type.py` chứng minh cả hai trường hợp với server thật.
<a id="protect-continuation-state"></a>


## Bảo vệ trạng thái tiếp nối

> [!WARNING]
> Chế độ HTTP dùng danh tính dạy học công khai `Bearer local-alice` và `Bearer local-bob`. Chúng không phải xác thực cho hệ thống thật: người dùng khác trên máy có thể mạo danh. Server chỉ lắng nghe trên loopback, giới hạn Host và từ chối header Origin của trình duyệt. Đừng công khai hay mở tunnel đến chúng.

Server xác định danh tính tại ranh giới trên máy này, không bao giờ lấy từ `clientInfo` hay đối số công cụ. STDIO dùng ranh giới tiến trình và danh tính `local-process`. Hệ thống thực tế cần thông tin xác thực được kiểm tra độc lập và phân quyền ở từng lời gọi.

| Bản triển khai | Cách bảo vệ trạng thái |
| --- | --- |
| Python | `RequestStateSecurity` với khóa ngẫu nhiên trong tiến trình, thời hạn, ràng buộc yêu cầu của SDK và callback gắn với bên gọi. |
| TypeScript | `createRequestStateCodec` với khóa ngẫu nhiên và thời hạn. Phương thức/bên gọi được ký kèm, giá trị công cụ/chủ đề được bảo vệ và kiểm tra khi gửi lại. Token được ký, **không được mã hóa**. |
| C# | Cơ chế bảo vệ dữ liệu tạm thời, có thời hạn của ASP.NET Core. Bên gọi, phương thức, công cụ và chủ đề được bảo vệ, kiểm tra khi gửi lại. Không ghi khóa vào hồ sơ người dùng. |

Trạng thái hết hạn sau mười phút. Bài kiểm thử đặt `SAMPLE_STATE_TTL_SECONDS=1` để thử việc hết hạn mà không phải chờ lâu. Mọi bản đều mất khóa khi khởi động lại. Hệ thống thật có nhiều bản chạy cần khóa dùng chung an toàn và ranh giới danh tính nhất quán.

Client không cần hiểu nội dung token, và bạn không nên đặt thông tin bí mật trong đó. Tính toàn vẹn và thời hạn không khiến token chỉ dùng được một lần. Bài kiểm thử cố ý phát lại một lượt tiếp nối hợp lệ và nhận cùng bản xem trước vô hại. Công cụ gây thay đổi cần cơ chế chống lặp bền vững gắn với bên gọi, hoặc giá trị dùng một lần được tiêu thụ trong giao dịch. Kiểm tra đầu vào và sự đồng ý của người dùng không thay thế phân quyền.

## Kiểm chứng hành vi

Mỗi ngôn ngữ chạy cùng năm bài kiểm thử với server SDK thật. Chúng bao gồm cả hai kênh truyền, client SDK thật, khả năng được khai báo, đồng ý/từ chối/hủy, kiểu không hợp lệ, thiếu câu trả lời, sửa đổi trạng thái, đổi bên gọi/chủ đề, hết hạn và phát lại an toàn. Một bộ ghi HTTP chuyển tiếp kiểm tra ID mới khi gửi lại và trạng thái được trả nguyên vẹn. Bài kiểm thử chỉ đưa câu trả lời định sẵn cho client do nó khởi chạy. Client bình thường vẫn chờ người dùng chọn.

Dùng Inspector 2.18.0 ở chế độ modern để tìm hiểu từng server và liệt kê `preview_note`. Lần kiểm tra đã ghi với Inspector 2.17.0 chỉ bao gồm **việc tìm công cụ**, không bao gồm hoàn tất MRTR tương tác. Hãy dùng client SDK hoặc bài kiểm thử cho toàn bộ quá trình trao đổi.

Bài kiểm thử HTTP chỉ bắt đầu sau khi server trả lời một yêu cầu `server/discover` thật. Hàm hỗ trợ dùng chung `readiness.py` thử lại với khoảng chờ tăng dần tối đa 20 giây rồi mới báo lỗi cuối cùng, nên máy chậm không gây báo lỗi sai. Server cũng bắt đầu lắng nghe trước khi in URL.
<a id="ask-in-the-browser-without-exposing-credentials"></a>


## Hỏi trong trình duyệt mà không làm lộ thông tin xác thực

Biểu mẫu giống như trả lời to câu hỏi của lễ tân: lễ tân nghe thấy rồi chuyển lời. Dạng URL giống như lễ tân chỉ bạn vào một buồng riêng của ngân hàng. Bạn nhập mã PIN trong buồng, lễ tân không bao giờ nghe thấy. Khi bạn quay ra, lễ tân hỏi lại ngân hàng, và ngân hàng cho biết bạn đã xong chưa.

Trong bài này, lễ tân là MCP client, buồng riêng là một trang nhỏ server phục vụ trên `127.0.0.1`, còn việc hỏi lại là gửi lại lời gọi công cụ ban đầu. Công cụ `demo_forecast` cần một API key giả trước khi trả về dự báo giả. Key không bao giờ đến client, nhật ký của client hay mô hình. Phần này chỉ có bản Python.

### Chọn dạng biểu mẫu hay dạng URL

| | Dạng biểu mẫu (`preview_note`) | Dạng URL (`demo_forecast`) |
| --- | --- | --- |
| Server gửi | `mode: "form"`, `message` và `requestedSchema` | `mode: "url"`, `message` và `url`, không có trường nhập |
| Người dùng trả lời | Trong giao diện của client | Trên trang của server, trong trình duyệt |
| Client trả về | `accept` kèm `content`, `decline` hoặc `cancel` | `accept` (chỉ là đồng ý), `decline` hoặc `cancel`, không có nội dung |
| Ai thấy câu trả lời | Client rồi đến server | Chỉ server |
| Dùng cho | Lựa chọn không nhạy cảm, như kiểu ghi chú | Mật khẩu, API key, access token, thông tin thanh toán |
| Client khai báo | `elicitation.form` (đối tượng `elicitation` rỗng cũng nghĩa là biểu mẫu) | `elicitation.url` |

> [!IMPORTANT]
> Server **KHÔNG ĐƯỢC** (MUST NOT) dùng dạng biểu mẫu để hỏi mật khẩu, API key, access token hay thông tin thanh toán, và **PHẢI** (MUST) dùng dạng URL cho chúng ([Elicitation: mô hình tương tác với người dùng](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation#user-interaction-model)). Không bao giờ thêm ô mật khẩu vào biểu mẫu, kể cả để demo.

### Theo dõi quá trình trao đổi

```mermaid
sequenceDiagram
    participant Person
    participant Browser
    participant Client as MCP client (url_client.py)
    participant Server as MCP server (url_server.py)
    participant Page as Connect page on 127.0.0.1

    Client->>Server: tools/call demo_forecast, id 1, opts in to elicitation.url
    Server-->>Client: input_required: connect (mode url, url), requestState
    Note over Client: Request id 1 has ended
    Client->>Person: Show server, reason, full URL, highlighted host
    Person-->>Client: open
    Client->>Browser: Open the URL (the client never fetches it)
    Browser->>Page: GET /connect/random-link-id
    Person->>Page: Sign in and enter the API key
    Page->>Server: Store the key for this user (out of band)
    Person-->>Client: Press Enter to retry
    Client->>Server: tools/call demo_forecast, new id 2, same arguments and requestState, connect: accept
    Server-->>Client: complete: forecast text (no key)
```

1. **Khai báo hỗ trợ.** Client khai báo `{"elicitation": {"form": {}, "url": {}}}` trong `_meta["io.modelcontextprotocol/clientCapabilities"]` của mỗi yêu cầu. Server **KHÔNG ĐƯỢC** (MUST NOT) gửi dạng mà client không hỗ trợ ([khả năng](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation#capabilities)). Nếu thiếu `url`, server trả lỗi `-32021` kèm `data.requiredCapabilities` và không tạo liên kết. Không có phương án chuyển sang biểu mẫu, vì thông tin bí mật không được dùng biểu mẫu. Python SDK khai báo cả hai dạng mỗi khi bạn truyền `elicitation_callback`, nên `url_client.py` hủy các yêu cầu biểu mẫu mà nó không hiển thị.
2. **Ghép bằng mã không mang ý nghĩa.** Liên kết kết thúc bằng một ID ngẫu nhiên 32 ký tự. Nó không chứa tên người dùng, thành phố hay key. Server giữ chủ sở hữu và thời hạn trong bộ nhớ của mình, đồng thời đặt cùng ID vào `requestState`. `MCPServer` niêm phong giá trị này để client không đọc hay sửa được.
3. **Xin đồng ý.** Client cho biết server nào đang hỏi, lý do, URL đầy đủ và làm nổi bật host, kèm cảnh báo về Punycode, văn bản trước `@` và trang không dùng HTTPS. Chỉ `open` mới mở trình duyệt, mọi câu trả lời khác là hủy. Client không bao giờ tải URL hay siêu dữ liệu của nó.
4. **Hoàn tất ở kênh riêng.** Trang chỉ nhận key từ chính người đã bắt đầu yêu cầu, chỉ từ nguồn của chính nó và chỉ một lần.
5. **Gửi lại để biết kết quả.** `accept` nghĩa là “tôi đồng ý”, không phải “tôi đã xong”. Client gửi lại `tools/call` ban đầu với JSON-RPC ID mới, cùng đối số, đúng `requestState` và `inputResponses.connect`. Server kiểm tra kho dữ liệu của mình. Nếu trang chưa hoàn tất, server trả thêm một `input_required` với cùng liên kết, và client không xin đồng ý lại ([Yêu cầu dạng URL](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation#url-mode-elicitation-requests)).

Phiên bản 2026-07-28 đã bỏ `notifications/elicitation/complete` và trường `elicitationId`. Client biết kết quả bằng cách gửi lại yêu cầu ban đầu. Server cần ghép các lần gửi lại thì đặt định danh của mình trong `requestState` ([mục 11 của nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog)). Đừng chờ thông báo hoàn tất.
<a id="run-the-url-mode-lab"></a>


### Chạy bài thực hành dạng URL

Trong `solution/python`, với môi trường từ [lời giải Python](solution/python/README.md) đã kích hoạt:

```powershell
python -W error url_client.py
```

Gõ `open`. Trình duyệt mặc định mở trang. Đăng nhập bằng `local-process`, nhập một key giả như `demo-key-12345` (8-64 chữ cái, chữ số, gạch nối hoặc gạch dưới) rồi chọn **Connect**. Quay lại terminal và nhấn Enter. Cổng và ID liên kết khác nhau ở mỗi lần chạy:

```text
input_required: original request has ended
Server "Demo forecast" (STDIO: url_server.py) asks you to open a page in your browser.
Reason: Enter your demo forecast API key on this page. It goes only to the server.
Full URL: http://127.0.0.1:51035/connect/upDePQfO-eOTSLVNw0i6l0FduiDzpPrE
Destination: >>> 127.0.0.1:51035 <<<
Warning: Loopback HTTP is for local development only.
open / decline / cancel: open
Finish in the browser, then press Enter to retry (or type cancel):
complete: Demo forecast for Seattle: mild and dry (made-up data). Your key stayed on the server.
```

Nếu nhấn Enter khi chưa xong, bạn sẽ thấy dòng `input_required` thứ hai và `The server says the browser step isn't finished yet.` Chạy lại và gõ `decline` để thấy trường hợp không thành công rõ ràng:

```text
open / decline / cancel: decline
error: decline: the demo service isn't connected, so no forecast was fetched
```

Dùng `--no-browser` để in URL thay vì mở trình duyệt. Với HTTP, chạy `python -W error url_server.py --http` trong một terminal và `python -W error url_client.py --url http://127.0.0.1:8118/mcp` trong terminal khác. Client gửi `Bearer local-alice`, nên hãy đăng nhập vào trang bằng `local-alice`. Các tài khoản dạy học này là công khai. Trang thật dùng cơ chế đăng nhập riêng, như phiên OpenID Connect.

### Bài thực hành đáp ứng các quy tắc bảo mật ra sao

Mọi quy tắc lấy từ [trang elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation), trừ khi có ghi chú khác.

| Quy tắc | Mức độ | Trong bài này |
| --- | --- | --- |
| Cho biết server nào đang yêu cầu thông tin | Client **MUST** | Câu hỏi nêu tên server và kênh truyền. |
| Có lựa chọn từ chối và hủy rõ ràng | Client **MUST** | `decline` và `cancel` khi được hỏi, `cancel` khi đang chờ. |
| Không tải trước URL hay siêu dữ liệu của nó | Client **MUST NOT** | Client không bao giờ kết nối đến trang. Bài kiểm thử đếm mọi yêu cầu đến trang. |
| Không mở URL khi chưa có đồng ý rõ ràng | Client **MUST NOT** | Chỉ `open` mới mở trình duyệt. |
| Hiện URL đầy đủ trước khi xin đồng ý | Client **MUST** | Dòng `Full URL:`, ký tự ngoài ASCII được mã hóa. |
| Làm nổi bật tên miền, cảnh báo Punycode | Client **SHOULD** | `Destination: >>> host <<<` và các cảnh báo. |
| Mở URL sao cho client và mô hình không thấy nội dung hay đầu vào | Client **MUST** | Trình duyệt hệ thống mở trang, client không đọc trang. |
| URL không chứa dữ liệu người dùng hay quyền truy cập đã xác thực sẵn | Server **MUST NOT** | Liên kết chỉ có ID ngẫu nhiên, trang vẫn yêu cầu đăng nhập. |
| Người hoàn tất phải là người đã bắt đầu | Server **MUST** | Người đăng nhập vào trang phải trùng với bên gọi đã tạo liên kết. |
| Gắn elicitation với danh tính client và người dùng | Server **MUST** | Liên kết và `requestState` niêm phong gắn với bên gọi. |
| Thông tin xác thực không đi qua client, server không gửi chúng cho client | **MUST** ([phần luồng OAuth](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation#url-mode-elicitation-for-oauth-flows)) | Kết quả công cụ chỉ nói key nằm lại trên server. |
| Xử lý từ chối và hủy | Server **MUST** | Server bỏ liên kết và trả kết quả lỗi. |
| Dùng HTTPS ngoài môi trường phát triển | Server **SHOULD** | HTTP trên loopback chỉ dành cho bài này. |

Những lựa chọn sau là thực hành tốt, không phải quy tắc của giao thức: mỗi liên kết dùng một lần và hết hạn cùng trạng thái yêu cầu sau mười phút, trang kiểm tra `Host` và `Origin`, gửi `no-store` cùng Content Security Policy chặt chẽ. Dạng URL dùng để kết nối dịch vụ bên thứ ba, không phải để đăng nhập vào MCP server. Server **KHÔNG ĐƯỢC** (MUST NOT) dựa vào dạng URL để phân quyền người dùng cho chính mình.

### Kiểm chứng dạng URL

Trong `solution/python`:

```powershell
python -W error -m unittest -v test_url_mode test_result_type
```

Kết quả mong đợi: `Ran 27 tests` và `OK`. Bài kiểm thử trả lời thay người dùng qua callback và đóng vai trình duyệt bằng HTTP client trên máy, nên không mở trình duyệt thật.

| Điều được chứng minh | Bài kiểm thử trong `test_url_mode.py`, trừ khi có ghi chú |
| --- | --- |
| Client tự khai báo hỗ trợ | `test_a_client_without_url_opt_in_is_refused_before_any_link_exists`, `test_a_server_sends_url_mode_only_after_opt_in`, `test_a_client_opts_in_to_url_mode_on_every_request` |
| Đích chính xác và sự đồng ý | `test_b_consent_sees_exact_url_and_host_before_browser_opens`, `test_b_decline_cancel_and_unrecognized_answers_never_open_the_browser`, `test_b_inspect_url_highlights_the_real_destination`, `test_b_cli_shows_the_exact_server_url_and_destination_before_opening` |
| Không tải trước | `test_c_no_request_reaches_the_page_until_the_person_loads_it`, `test_c_cancel_after_opening_leaves_the_page_untouched`, `test_c_cli_sent_nothing_new_while_the_person_used_the_page` |
| Ghép bằng mã không mang ý nghĩa | `test_d_link_and_state_are_random_and_carry_no_user_data` |
| Thông tin bí mật không đến client | `test_e_secret_stays_out_of_client_output_and_callbacks`, `test_e_secret_absent_from_every_client_visible_frame`, `test_page_never_echoes_the_key_and_each_link_works_once` |
| Gửi lại để biết kết quả, không có `elicitation/complete` | `test_f_outcome_comes_only_from_retrying_the_original_request`, `test_f_accept_before_finishing_reprompts_same_url_without_new_consent`, `test_f_later_calls_use_the_stored_key_without_prompting`, `test_f_cli_retries_original_request_and_never_sends_elicitation_complete` |
| Biểu mẫu so với URL | `test_form_vs_url_form_asks_only_for_a_choice_and_url_mode_sends_no_fields` |
| Từ chối là kết quả không thành công rõ ràng | `test_decline_discards_the_link_and_a_replay_starts_over` |
| Cùng một người bắt đầu và hoàn tất | `test_link_and_state_stay_bound_to_the_user_who_started`, `test_page_rejects_wrong_user_cross_site_posts_bad_host_and_unknown_links` |
| `resultType` lạ là không hợp lệ | `test_result_type.py`: `test_m8_unknown_result_type_is_invalid_not_complete`, `test_m8_url_client_rejects_unknown_result_type`, `test_absent_result_type_from_a_2026_07_28_server_is_invalid`, `test_absent_means_complete_only_for_earlier_revision_peers` |
<a id="parity-exercise-java"></a>


### Bài tập tương đương (Java)

Viết lại client dạng URL bằng API mới của Java SDK (`io.modelcontextprotocol.modern`). Lời giải mẫu nằm trong [client Java dạng URL](solution/java/README.md). Đây chỉ là client, giao tiếp với `url_server.py` của Python.

1. Khai báo `elicitation.url` trong khả năng của client ở mỗi yêu cầu.
2. Khi công cụ trả `input_required` kèm yêu cầu dạng URL, in tên server, URL đầy đủ và host, rồi đọc `open`, `decline` hoặc `cancel`.
3. Chỉ mở URL sau khi nhận `open`, bằng `java.awt.Desktop.browse` hoặc bằng cách in ra. Client không gửi yêu cầu HTTP nào đến đó.
4. Gửi lại `tools/call` ban đầu với ID yêu cầu mới, cùng đối số, đúng `requestState` và `inputResponses.connect`.
5. Từ chối mọi `resultType` khác `complete` hoặc `input_required`.
6. Trỏ đến `url_server.py --http` và kiểm tra client in cùng các dòng `complete:` và `error: decline:` như client Python.

Lời giải mẫu có 4 bài JUnit, và `parity_check.py` chạy 6 kịch bản so sánh từng dòng kết quả của Java và Python. Còn một khoảng trống: Java SDK 2.2.0 coi kết quả không có `resultType` là `complete`, kể cả từ server 2026-07-28, và một bài kiểm thử tương đương có ghi lại điều đó. Việc mở trình duyệt thật **chưa được kiểm chứng** (UNVERIFIED), vì kiểm tra tự động dùng `--no-browser`.

## Phần này thay thế gì

Elicitation dùng [mô hình MRTR](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr) hiện hành. Điều đó không biến nội dung Sampling hay Roots đã bị khuyến cáo ngừng dùng thành API nên dùng. Để sinh nội dung bằng mô hình, dùng [client gọi thẳng nhà cung cấp](../03-llm-client/README.md) hoặc [gọi trực tiếp mô hình (5.6)](../../05-AdvancedTopics/mcp-sampling/README.md). Để cung cấp ngữ cảnh, dùng [đối số tài liệu trong danh sách cho phép](../17-stateless-core/README.md). Xem [nội dung bài 3.14 đã chuyển đi đâu](../14-sampling/README.md) và [danh sách tính năng bị khuyến cáo ngừng dùng](https://modelcontextprotocol.io/specification/2026-07-28/deprecated).
<a id="source-provenance"></a>


## Nguồn tham chiếu

- `modelcontextprotocol/python-sdk@v2.3.0:src/mcp/server/request_state.py` và `src/mcp/server/mcpserver/tools/base.py`; [hướng dẫn MRTR](https://py.sdk.modelcontextprotocol.io/handlers/multi-round-trip/).
- `modelcontextprotocol/typescript-sdk@v2.4.0:examples/mrtr/server.ts` và `packages/server/src/server/requestStateCodec.ts` ([mã nguồn](https://github.com/modelcontextprotocol/typescript-sdk/tree/v2.4.0/examples/mrtr)).
- `modelcontextprotocol/csharp-sdk@v2.4.1:docs/concepts/mrtr/mrtr.md` và `src/ModelContextProtocol.Core/MissingRequiredClientCapabilityException.cs` ([mã nguồn](https://github.com/modelcontextprotocol/csharp-sdk/blob/v2.4.1/docs/concepts/mrtr/mrtr.md)).
- Dạng URL dùng kiểu `ElicitRequestURLParams` và `InputRequiredResult` (`mcp_types/_types.py`) của bản `mcp==2.3.0` đã cài. Khả năng của client đến từ `ClientSession` (`mcp/client/session.py`), nơi khai báo cả biểu mẫu và URL mỗi khi có `elicitation_callback`.
- Đặc tả: [elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation), [yêu cầu nhiều lượt (SEP-2322)](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr), [quy tắc `resultType`](https://modelcontextprotocol.io/specification/2026-07-28/basic/index#result-responses) và [nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog).

Các lần chạy đã ghi lại và giới hạn nằm trong [báo cáo chuyển đổi](../../working/mcp-2026-07-28-migration.md). Quay lại [lộ trình học của module](../README.md#your-learning-path).
