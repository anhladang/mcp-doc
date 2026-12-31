# Cổng phù hợp MCP ngược dòng

Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Thư mục này chạy chính thức
[Bộ thích ứng MCP](https://github.com/modelcontextprotocol/conformance) trong CI ([`conformance.yml`](../../../../.github/workflows/conformance.yml)) tại một phiên bản ghim, chống lại một client SDK Python và ba server:

1. **Canonical:** bài học 3.17 server không lưu trạng thái Python,
   [`03-GettingStarted/17-stateless-core/solution/python/server.py`](../../../../03-GettingStarted/17-stateless-core/solution/python/server.py), không thay đổi, thông qua [`canonical_adapter.py`](../../../../.github/conformance/canonical_adapter.py). Nó phải vượt qua, ngoài các thất bại per-check đã biết trong
   [`canonical-expected-failures.yml`](../../../../.github/conformance/canonical-expected-failures.yml). Bất kỳ sai sót nào khác, và bất kỳ kiểm tra nào được liệt kê bắt đầu vượt qua, đều thất bại.
2. **Thiết bị:** [`fixture_server.py`](../../../../.github/conformance/fixture_server.py), một `mcp==2.3.0` `MCPServer` nhỏ với các công cụ, tài nguyên và nhắc nhở mà các kịch bản ngược dòng gọi. Nó phải vượt qua mọi kịch bản cần thiết mà không có đường cơ sở.
3. **Âm:** [`broken_server.py`](../../../../.github/conformance/broken_server.py), vật cố định với một lỗi phiên bản giao thức có chủ ý. Nó phải thất bại trong chính xác ba lần kiểm tra có tên. Nếu nó được thông qua, hoặc thất bại trong bất cứ việc nào khác, công việc sẽ thất bại.

Nó đóng khoảng cách chương trình giảng dạy "không có bộ phù hợp ngược được ghim chạy trong mẫu CI". nó không thay thế người thuê kho của chính kho, thất bại, thử lại và bảng điểm các bài kiểm thử, chẳng hạn như
[`17-stateless-core/test_protocol.py`](../../../../03-GettingStarted/17-stateless-core/test_protocol.py) và
[`18-multi-round-trip/test_protocol.py`](../../../../03-GettingStarted/18-multi-round-trip/test_protocol.py). Những thứ này tiếp tục chạy trong quy trình làm việc của mẫu.

Công việc riêng biệt **Sự phù hợp với khách** chạy tất cả 32 kịch bản yêu cầu client bị đóng băng với [`client.py`](../../../../.github/conformance/client.py), mà không có đường cơ sở thất bại. Một client tiêu cực bỏ qua siêu dữ liệu yêu cầu bắt buộc; công việc yêu cầu lỗi ngược dòng chính xác thay vì xử lý bất kỳ sự cố nào làm bằng chứng cho thấy cổng hoạt động.

## Bộ ghim

- **Gói:**
  [`@modelcontextprotocol/conformance`](https://www.npmjs.com/package/@modelcontextprotocol/conformance)
- **Phiên bản:** `0.2.0-alpha.12` (npm dist-tag `alpha`, đã xuất bản 2026-10-01)
- **Bản sửa đổi:**
  [`c37eec888e1c6ff140af79987a40008548b7cc5f`](https://github.com/modelcontextprotocol/conformance/commit/c37eec888e1c6ff140af79987a40008548b7cc5f) ("lõi: đẩy phiên bản lên 0.2.0- alpha. 12 (# 503)"). kho mã không có thẻ git cho phiên bản này.
- **npm shasum:** `d6f5776dabbb55e76e58d964536fa399c266fbc2`
- **tính toàn vẹn npm:** `sha512-eXtZFgmtZiU5SsvXty+RGXGnyIqEVm3GLU/HZmg1wMjtKOocPZZgD9HQKd30oJhio5UB0wFJmsc6r8u48Q+EYA==`. CI so sánh giá trị này với `npm view` trước khi nó chạy bất cứ điều gì.
- **Thiết lập yêu cầu:** `--requirements 2026-07-28`, các kịch bản server và client yêu cầu đông lạnh cho phiên bản này.
- **Giấy phép:** `package.json` tuyên bố MIT. kho mã `LICENSE` mô tả một sự chuyển đổi từ MIT sang Apache-2.0 cho những đóng góp mới, và GitHub báo cáo `NOASSERTION`. CI chỉ chạy công cụ với `npx`; không có gì từ nó được đề cập ở đây.

Tại sao một bản phát hành trước: thẻ npm `latest` (`0.1.16`) có trước MCP 2026-07-28 và không có thiết lập yêu cầu 2026-07-28. Dòng alpha `0.2.0` là một trong những kiểm tra bản sửa đổi đích; MCP Python SDK v2. 3.0 CI tự nó ghim `0.2.0-alpha.11`.

Chuỗi phiên bản tồn tại ở một nơi,
[`run_conformance.py`](../../../../.github/conformance/run_conformance.py) (`CONFORMANCE_PACKAGE`). Quy trình làm việc lặp lại trong khối `env` để có thể nhìn thấy và sẽ thất bại nếu cả hai không đồng ý.

<a id="required-scenarios"></a>

## Các kịch bản cần thiết

Lệnh này liệt kê 37 kịch bản server cần thiết:

```bash
npx --yes @modelcontextprotocol/conformance@0.2.0-alpha.12 \
  list --server --requirements 2026-07-28
```

[`required-server-scenarios.txt`](../../../../.github/conformance/required-server-scenarios.txt) giữ cùng một danh sách, và runner dừng lại với một lỗi thiết lập nếu gói đính kèm báo cáo một lỗi khác.

Các chân [danh sách yêu cầu client](../../../../.github/conformance/required-client-scenarios.txt) riêng biệt có 32 kịch bản: gọi công cụ, siêu dữ liệu, tiêu đề standard/custom, trạng thái yêu cầu MRTR, xử lý giản đồ an toàn và 25 trường hợp OAuth. Trình chạy kiểm tra cả hai danh sách với gói đã cài đặt, từ chối kết quả thiếu hoặc trống, và bảo tồn các tên lồng nhau như `auth/iss-wrong-issuer`.

```bash
npx --yes @modelcontextprotocol/conformance@0.2.0-alpha.12 \
  list --client --requirements 2026-07-28
```

### Lõi không lưu trạng thái (SEP-2575)

Bao gồm `server/discover`, phiên bản giao thức `_meta`, lỗi phiên bản và HTTP 400, không khớp tiêu đề, kiểm tra khả năng và `subscriptions/listen`.
[Lõi không lưu trạng thái 3.17](../../03-GettingStarted/17-stateless-core/README.md) và [3.19 Các cước đăng kí](../../03-GettingStarted/19-subscriptions/README.md).

- `server-stateless`

### Yêu cầu đa vòng khứ hồi (SEP-2322)

Trang bìa: `resultType`, `inputRequests` và `requestState`.
[3.18 Nhiều chuyến khứ hồi](../../03-GettingStarted/18-multi-round-trip/README.md).

- `input-required-result-basic-elicitation`
- `input-required-result-basic-sampling`
- `input-required-result-basic-list-roots`
- `input-required-result-request-state`
- `input-required-result-multiple-input-requests`
- `input-required-result-multi-round`
- `input-required-result-missing-input-response`
- `input-required-result-non-tool-request`
- `input-required-result-result-type`
- `input-required-result-unsupported-methods`
- `input-required-result-tampered-state`
- `input-required-result-capability-check`
- `input-required-result-ignore-extra-params`
- `input-required-result-validate-input`

### Công cụ, tài nguyên, gợi ý và hoàn thành

Gồm các Tham số không hợp lệ (`-32602`) cho một tài nguyên bị thiếu (SEP-2164). Bài học liên quan:
[3.1 server đầu tiên](../../03-GettingStarted/01-first-server/README.md).

- Công cụ: `tools-list`, `tools-call-simple-text`, `tools-call-image`, `tools-call-audio`, `tools-call-embedded-resource`, `tools-call-mixed-content`, `tools-call-error`, `tools-call-with-progress`
- Tài nguyên: `resources-list`, `resources-read-text`, `resources-read-binary`, `resources-templates-read`, `sep-2164-resource-not-found`
- Nhiều lần & hoàn thành: `prompts-list`, `prompts-get-simple`, `prompts-get-with-args`, `prompts-get-embedded-resource`, `prompts-get-with-image`, `completion-complete`

### Lưu trữ và vận chuyển

- `caching`: gợi ý bộ nhớ đệm. Bài học liên quan:
  [Lõi không lưu trạng thái 3.17](../../03-GettingStarted/17-stateless-core/README.md).
- `server-sse-multiple-streams` và `dns-rebinding-protection`: Streamable HTTP và bảo vệ tái ràng buộc DNS. Bài học liên quan:
  [Phát HTTP 3.6](../../03-GettingStarted/06-http-streaming/README.md).

### Chưa ghi

Bộ ứng dụng cũng chạy các kịch bản **chưa ghi** cho 2026-07-28: các kịch bản mở rộng `tasks-*`, `json-schema-2020-12`, `http-custom-header-server-validation` và `http-header-validation`. Kết quả của chúng là trong các hiện vật và được in dưới dạng thông tin, nhưng chúng không bao giờ thay đổi phán quyết. Nhiệm vụ là một phần mở rộng, không phải lõi 2026-07-28.

## Những gì các cuộc chạy cho thấy địa phương

Chạy cục bộ sử dụng portable Node.js 26.14.0, Python 3.13.14 và `mcp==2.3.0` trên Windows. CI sử dụng Python 3.13.17 trên `ubuntu-24.04`.

### Server Canonical: bài 3.17

Bộ này không thể gửi chứng chỉ giảng dạy cục bộ của bài học, vì vậy `canonical_adapter.py` nhập mô-đun bài học không thay đổi, chạy `serve_http` (cổng, cả bản sao, cửa hàng chia sẻ và `LocalBoundary`) và đặt một loopback forwarder ở phía trước. Bộ chuyển tiếp chỉ thêm `Authorization: Bearer local-alice` khi yêu cầu không có, chuyển tiếp mọi tiêu đề khác (bao gồm `Host`, `Origin` và `MCP-Protocol-Version`) và luồng phản hồi không thay đổi.

Sửa chữa ngày 5/12 giảm các thất bại **34** đã biết trước đó thành **29**. Đường cơ sở trước đó vẫn còn trong lịch sử Git; kết quả này thay thế các phát hiện về sự đệm luồng, thiếu nhận dạng và nguồn gốc lặp lại. Các kịch bản vượt qua mà không có mục cơ bản: `tools-list`, `tools-call-simple-text`, `tools-call-error`, `server-sse-multiple-streams`, `resources-list`, `sep-2164-resource-not-found`, `prompts-list`, `caching`, `input-required-result-unsupported-methods` và `input-required-result-ignore-extra-params`. Trong `server-stateless`, 26 kiểm tra pass, bao gồm `_meta` xác thực, `server/discover`, lỗi phiên bản không được hỗ trợ và HTTP 400, không khớp phần đầu, 404 cho các phương thức bị loại bỏ và id phản hồi lỗi.

**Đã sửa chữa:** gateway bây giờ chuyển tiếp các phần phản hồi ngay lập tức, với một thời hạn đọc không giới hạn chỉ cho `subscriptions/listen`. Chú ý, ID đăng ký và kiểm tra bộ lọc qua. Đưa cho mỗi bản sao một phiên bản rõ ràng sửa chữa `_meta["io.modelcontextprotocol/serverInfo"]` được đề nghị của nó.
[`test_canonical.py`](../../../../.github/conformance/test_canonical.py) thực hiện cổng kết nối thực sự với một luồng nghe và một lời gọi danh sách công cụ riêng biệt, và giữ từ chối xác thực. Đường cơ sở cũ đã thất bại một cách chính xác với bốn mục cũ trước khi loại bỏ.

**Chính sách nguồn vòng lặp:** mẫu HTTP 3.17 chấp nhận nguồn gốc `http` có máy chính xác là `localhost` hay `127.0.0.1`; chúng từ chối nguồn gốc rỗng, dị hình và nguồn gốc khác. Việc xác nhận máy vẫn hạn chế yêu cầu lặp lại. Kiểm tra giao thức dùng chung thực hiện chính sách này trên các cổng ngôn ngữ; sự phù hợp ngược tự chạy nhắm vào server Python chính tắc.

**Phạm vi bao phủ của giáo trình còn lại:** tất cả 29 mục cơ bản đều được dán nhãn `not implemented in lesson scope` một cách rõ ràng. Chúng gọi các công cụ `test_*` ngược dòng, tài nguyên `test://` và prompt `test_*`, hoàn thành và các công cụ yêu cầu đầu vào SEP-2322 theo tên. server bài học là một bản demo giỏ công cụ hai, vì vậy những kiểm tra đó thất bại; vật cố định thực hiện chúng và vượt qua. Hai cảnh báo thay đổi danh sách cũng cần các móc đột biến không có trong catalog giỏ tĩnh. 29 mục này vẫn là khoảng trống rõ ràng, không phải là một thông qua tuân thủ sạch.

### Server thiết bị

**Kết quả cố định tham chiếu (tách khỏi server bài học):** tất cả 37 kịch bản `PASS` cần thiết với 0 cảnh báo: `Suite exit code: 0; failed required checks: none` và `OK: fixture_server.py passed`. Kết quả cố định này không xác nhận server bài học giỏ 3.17. server bài học chính tắc được báo cáo riêng ở trên với 29 kiểm tra cơ sở đã được kiểm tra.

### Định vị lại âm

`broken_server.py` âm thầm hoán đổi một phiên bản giao thức chưa biết (trong `_meta` hoặc tiêu đề `MCP-Protocol-Version`) cho 2026-07-28, một lỗi "thừa" hợp lý. Mọi kịch bản đều vượt qua trừ `FAIL server-stateless: 27 passed, 3 failed, 0 warnings`, bộ thoát với `1` và người chạy báo cáo `OK: broken_server.py failed as expected` vì các kiểm tra yêu cầu thất bại là chính xác:

- `server-stateless:sep-2575-server-unsupported-version-error`
- `server-stateless:sep-2575-http-server-unsupported-version-400` ("Thư yêu cầu HTTP 400 xấu dự kiến, đã nhận mã trạng thái 200")
- `server-stateless:sep-2575-http-server-header-mismatch-400` ("Dự kiến HTTP 400 và JSON-RPC lỗi -32020, đã nhận trạng thái 200 với mã chưa xác định"). đầu dò gửi một phiên bản thân không xác định với một tiêu đề hợp lệ; một khi thân được viết lại, hai đồng ý, vì vậy sự không phù hợp biến mất.

Chạy trình chạy bộ cũng thất bại khi cổng bị hỏng. Chạy server bị hỏng với lối ra `--expect pass` với `1`, và chạy cố định với lối ra đường cơ sở chính tắc với `1` vì các mục của nó là cũ.

<a id="sdk-client-and-negative-client"></a>

### Client SDK và client âm

Đường chạy cục bộ mới vượt qua tất cả **32 kịch bản cần thiết: 402 kiểm tra thành công, không lỗi và không cảnh báo**, mà không có đường cơ sở thất bại mong đợi. Client được điều chỉnh từ MIT-licensed
[Trình điều khiển Python SDK v2. 3.0](https://github.com/modelcontextprotocol/python-sdk/blob/v2.3.0/.github/actions/conformance/client.py). Bản gốc Giấy phép được lưu giữ trong hồ sơ.

Mọi yêu cầu HTTP ra nước ngoài bị hạn chế trong vòng lặp, thiết lập môi trường ủy nhiệm bị bỏ qua, và sự đồng ý OAuth chỉ được mô phỏng chống lại nhà phát hành cục bộ. Đồng tiền ảo vẫn còn trong bộ nhớ. Không sử dụng trình duyệt, thông tin xác thực hay dịch vụ được quản lý. Gọi lại sampling/roots được khuyến cáo ngừng sử dụng chỉ kiểm tra khả năng khai thác; chúng không phải là khuyến nghị cho ứng dụng mới.

Mỗi kịch bản `stdout.txt` giữ lại các yêu cầu JSON-RPC, các phong bì phản hồi khi trả về dưới dạng JSON, và các tiêu đề MCP. Các tiêu đề ủy quyền và các phản hồi thẻ bài không được ghi lại. Upstream `checks.json` giữ lại các khẳng định. Client âm tạo ra `request-metadata:sep-2575-client-populates-meta` chính xác; runner thoát ra với `1` nếu thất bại đó biến mất, thay đổi danh tính hoặc không tạo ra kết quả.

**Ngoại lệ bộ yên cương cấy ghép:** `json-schema-ref-no-deref` sử dụng một mô phỏng vòng đời cũ hơn ngay cả trong bộ yêu cầu tháng 7. Giống như trình điều khiển SDK được gắn thẻ, kịch bản này chọn `legacy` một cách rõ ràng và ghi lại lựa chọn đó. Vượt qua nó chứng minh không có sự tham chiếu `$ref` mạng, **không hỗ trợ dây tháng bảy**. Các kịch bản yêu cầu khác sử dụng đàm phán tự động hiện đại của SDK và giữ lại vết dây.

Bảy kịch bản thông tin là **không được hỗ trợ bởi trình điều khiển này**:
sáu kịch bản mở rộng cấp phép bổ sung và `json-schema-2020-12-preservation` (được thêm vào sau khi phát hành). các thất bại ngược dòng của chúng vẫn còn trong các tạo tác, tách biệt với các thất bại bắt buộc; chúng không được trình bày dưới dạng vượt qua hoặc âm thầm thêm vào đường cơ sở.

<a id="read-the-results-with-care"></a>

## Cẩn thận đọc kết quả

- **Một số đường chuyền còn trống cho server canonical.** Upstream chấp nhận kết quả lỗi cho một công cụ không rõ trong `tools-call-simple-text`, `tools-call-error`, `input-required-result-ignore-extra-params` và `input-required-result-validate-input`. server bài học chuyển chúng bằng cách trả về `Unknown tool: ...`, không phải bằng cách thực hiện công cụ. Xử lý các cố định chạy như là bằng chứng cho thấy những kiểm tra bắt thực hành.
- **Một lối vào cơ bản vẫn còn là một khoảng trống.** Trong chế độ cơ sở, bộ xử lý cả hai kết quả `FAILURE` và `WARNING` cấp SHOULD là thất bại, và nó thất bại khi một kiểm tra được liệt kê bắt đầu vượt qua, vì vậy đường cơ sở phải thu nhỏ khi bài học được cải thiện.
- **Phạm vi bảo hiểm client là cụ thể.** Trình điều khiển SDK Python nhận diện kịch bản nhận URL server và `MCP_CONFORMANCE_SCENARIO`; kết quả của nó không xác nhận mọi trình trình diễn cố định hoặc ngôn ngữ SDK khác.
- **Đặc điểm kỹ thuật cổng SEP-2484 thay đổi, không phải mọi mẫu.**
  [SEP-2484](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2484) cần kiểm tra sự phù hợp trước khi SEP theo dõi tiêu chuẩn đạt đến trạng thái cuối cùng. Nó không cần mọi mẫu trong khoá này để vượt qua toàn bộ bộ. Cửa này chạy toàn bộ bộ cần thiết đối với một server chính tắc và giữ cho các khoảng trống có thể nhìn thấy.
- **Sự phù hợp, Inspector và phục hồi gói trả lời các câu hỏi khác nhau.** Một pass phù hợp cho thấy một server đáp ứng các kiểm tra trong một phiên bản bộ được ghim.
  Phiên chạy [MCP Inspector](../../03-GettingStarted/13-mcp-inspector/README.md) cho thấy một người có thể kết nối và thực hiện một số tính năng. Một phục hồi gói thành công chỉ hiển thị các phụ thuộc được giải quyết. Không có tùy chọn nào ngụ ý các tùy chọn khác.

## Chạy nó cục bộ

Bạn cần Node.js 26.14.0 (cho `npx`) và Python 3.10 hay mới hơn. CI dùng 3.13.17. Các lệnh dùng cổng phù du và ghi vào `conformance-results/`.

```bash
python -m pip install -r .github/conformance/requirements.txt
python -m unittest discover -s .github/conformance -p "test_*.py" -v
python .github/conformance/run_conformance.py \
  --client .github/conformance/client.py --check-timeout-ms 60000 \
  --output-dir conformance-results/client
python .github/conformance/run_conformance.py \
  --client .github/conformance/broken_client.py --scenario request-metadata \
  --expect fail \
  --expect-failed-check request-metadata:sep-2575-client-populates-meta \
  --output-dir conformance-results/client-negative
python .github/conformance/run_conformance.py \
  --server .github/conformance/canonical_adapter.py \
  --expected-failures .github/conformance/canonical-expected-failures.yml \
  --output-dir conformance-results/canonical
python .github/conformance/run_conformance.py \
  --server .github/conformance/fixture_server.py --expect pass \
  --output-dir conformance-results/fixture
python .github/conformance/run_conformance.py \
  --server .github/conformance/broken_server.py --expect fail \
  --expect-failed-check \
    server-stateless:sep-2575-server-unsupported-version-error \
  --expect-failed-check \
    server-stateless:sep-2575-http-server-unsupported-version-400 \
  --expect-failed-check \
    server-stateless:sep-2575-http-server-header-mismatch-400 \
  --output-dir conformance-results/negative
```

Trên Windows PowerShell, sử dụng dấu gạch ngược trong đường dẫn và đặt từng lệnh trên một dòng, hoặc thay thế `\` theo sau bằng dấu gạch ngược.

Mỗi lần chạy mất khoảng 1 đến 3 phút. Người chạy thoát với `0` khi kết quả khớp với mong đợi, `1` khi không, và `2` cho một lỗi thiết lập như thiếu `npx`, drift danh sách kịch bản, hoặc một server không bắt đầu trong vòng 30 giây.

## Đọc kết xuất

Mỗi `--output-dir` chứa các tệp tin sau:

- `summary.json`: gói, thiết lập yêu cầu, kỳ vọng, mã thoát bộ, số đếm per-scenario, `failed_required_checks`, `known_failures`, `unexpected_failures`, `stale_baseline_entries`, `problems` và kết quả không được tính.
- `conformance.log`: đầu ra riêng của bộ, bao gồm báo cáo cơ sở.
- `raw/server-<scenario>-<timestamp>/checks.json`: mỗi tờ séc có các chữ `id`, `status` (`SUCCESS`, `FAILURE`, `WARNING`, `INFO` hoặc `SKIPPED`), `errorMessage` và các chi tiết.
- `server.log`: lỗi tiêu chuẩn từ server đang thử.
- Client chạy thêm giữ lại `raw/<scenario>-<timestamp>/stdout.txt` (bản ghi dây) và `stderr.txt` (chẩn đoán). Kịch bản xác thực sử dụng một thư mục `raw/auth/` lồng nhau. `unsupported_informational_scenarios` trong bản tóm tắt phân biệt các phần tự chọn không được thực hiện một cách có chủ ý với các lỗi yêu cầu.

Console in một dòng cho mỗi kịch bản cần thiết: `PASS`, `FAIL`, hoặc `KNOWN-FAIL (n baselined)`. Quy trình làm việc thêm một bảng kết quả vào bản tóm tắt công việc và tải lên mọi thư mục đầu ra như đồ tạo tác `conformance-results`, ngay cả khi một bước thất bại. Công việc của client tải lên đồ tạo tác `client-conformance-results` riêng biệt của nó với cùng hành vi lưu giữ.

## Cập nhật pin

Thay đổi chúng cùng nhau trong một yêu cầu kéo:

1. `CONFORMANCE_PACKAGE` trong `run_conformance.py`, và `CONFORMANCE_VERSION`, `CONFORMANCE_REVISION` và `CONFORMANCE_INTEGRITY` trong `../workflows/conformance.yml`.
2. `required-server-scenarios.txt` và `required-client-scenarios.txt`, từ lệnh `list` trong
   [Các kịch bản cần thiết](#required-scenarios).
3. `fixture_server.py` và `client.py`, nếu kịch bản mới cần hành vi cố định mới.
4. `canonical-expected-failures.yml`, sau một cuộc chạy kinh điển.
5. "Bộ được đóng gói" và các phần kết quả của README này.
