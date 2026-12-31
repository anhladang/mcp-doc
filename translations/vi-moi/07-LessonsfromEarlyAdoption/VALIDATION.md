# Mô-đun 07 bằng chứng xác nhận

**Đã kiểm tra:** 2026-12-03. **Phạm vi:** Nguồn tiếng Anh và mẫu Python cục bộ mới chỉ dưới `07-LessonsfromEarlyAdoption`. Bản ghi này không xác nhận các mô-đun khác, bản dịch, server bên ngoài, hay triển khai sản xuất.

## Kết quả

Server và client Python thay thế chạy với gói `mcp==2.3.0`. **Chín bài kiểm thử tích hợp đã qua** chính thức sau khi phục hồi các quan hệ phụ thuộc trực tiếp đã ghim vào môi trường mới. Chúng thực hiện tiến trình con tiêu chuẩn thực tế và các yêu cầu hiện đại thô, không phải một SDK bị nhại.

Ba kịch bản kinh doanh trên là minh họa. Trước đây, kết quả khách hàng và sự đảm bảo tuân thủ không được chứng minh trong các bài báo và đã bị xóa bỏ. Kết quả khách hàng thực sự vẫn là **UNVERIFIED**.

## Bằng chứng về phát hiện và thay thế

Các liên kết nguồn gốc bên dưới được ghim vào đường cơ sở đã được xem xét, `216c2875c2d0a25e51d9d7e7b8b3ad262d34559b`, chứ không phải vào một nhánh đang di chuyển.

| Đang tìm | Bằng chứng ban đầu | Giải pháp và bằng chứng |
| --- | --- | --- |
| 07-01: Người tiếp nhận không có nguồn và kết quả số | [Kết quả hỗ trợ](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/README.md#L28-L99) tuyên bố giảm 30% chi phí và cải thiện 45% tính nhất quán; [Kết quả tài chính](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/README.md#L178-L219) tuyên bố triển khai nhanh hơn 40%. | **UNVERIFIED**, không đo lường kết quả. [README.md](README.md) hiện đang xác định các kịch bản được phát minh, bảo tồn các bài học miền của chúng và chỉ định cách đo lường kết quả có thể được thực hiện. Không có số liệu hiệu suất thay thế nào được khẳng định. |
| 07-02: đoạn Python không phải là một ví dụ SDK chính thức có thể chạy được | [Hàng nhập khẩu gốc và người xử lý](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/README.md#L38-L97) sử dụng `modelcontextprotocol.create_server`, `ServerConfig`, và các bộ xử lý ứng dụng không xác định. Trong môi trường SDK chính thức sạch, `find_spec("modelcontextprotocol")` trả lại `None`; `mcp.server.mcpserver.MCPServer` nhập thành công. | Thay thế bằng [server.py](../../../07-LessonsfromEarlyAdoption/samples/python/server.py) và [client.py](../../../07-LessonsfromEarlyAdoption/samples/python/client.py), căn cứ vào [ví dụ đăng ký chính thức](https://github.com/modelcontextprotocol/python-sdk/blob/2118f14f8a19bc158d8a1cf90af58d85d187f849/docs_src/index/tutorial001.py), cộng với các phép thử stdio thực sự. |
| 07-03: Phân đoạn chăm sóc sức khỏe và bảo đảm tuân thủ không có cơ sở thực hiện | [Đoạn C # gốc](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/README.md#L112-L176) sử dụng `MCPHostClient`, `EncryptionLevel.Medical`, và `HIPAACompliantAuthProvider` mà không có package/project, sau đó tuyên bố tuân thủ HIPAA đầy đủ. | Thay thế bằng công cụ tham khảo chăm sóc sức khỏe tổng hợp đã thực hiện. Tính hữu dụng lâm sàng và tuân thủ vẫn là **UNVERIFIED**; không có đánh giá lâm sàng hoặc pháp lý nào được thực hiện. Không có tuyên bố rằng đoạn bị loại bỏ đã được biên soạn. |
| 07-04: Phần tài chính thiếu một thực thi có thể chạy được | [Đoạn Java gốc](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/README.md#L186-L217) tham chiếu đến các nhà cung cấp `org.mcp`, `SOCCompliantAccessControl`, và các nhà cung cấp ứng dụng cụ thể mà không có nguồn hoặc bản kê khai xây dựng. | Thay thế bằng số học thập phân bị chặn trên MCP. Các kiểm thử bao gồm một kết quả đã biết, xác suất và phục hồi zero/full, phơi sáng tối đa, làm tròn nửa xu, và đầu vào không hợp lệ. Việc biên dịch Java của đoạn cũ là **UNVERIFIED**; không có dự án Java hoàn chỉnh tồn tại trong mô-đun này. |
| 07-05: Các ví dụ Playwright được tái tạo và Azure không phải là các triển khai nhà xuất bản có thể thực thi | [Mã trình duyệt gốc](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/README.md#L236-L270) sử dụng `createServer` từ `modelcontextprotocol`; [Phần Azure](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/README.md#L280-L328) trình bày lưu trữ được quản lý và tài nguyên tùy chỉnh `mcp.microsoft.com/v1` mà không có thực hiện. | Thay thế bằng các liên kết nguồn của nhà xuất bản và ranh giới thí nghiệm cụ thể. [Nguồn Playwright](https://github.com/microsoft/playwright-mcp/blob/1c3292069e5e04b6f206734eaa64464c6fc10cea/README.md) xác định gói thực tế của nó. [Nguồn Azure](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/servers/Azure.Mcp.Server/README.md) phân biệt công cụ dịch vụ với lưu trữ từ xa. Không thực hiện việc triển khai bên ngoài. |
| 07-06: Hướng dẫn thiết lập bao gồm các gói không khớp và hướng dẫn host cũ | [Hướng dẫn nhà cung cấp gốc](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md#L140-L146) gửi cấu hình VS Code cho `settings.json`; dòng 278, 319, và 338 nhúng các tên gói cũ MarkItDown, Playwright, và Dev Box. | [Hướng dẫn sửa đổi](microsoft-mcp-servers.md) liên kết hướng dẫn hiện thời của host và bằng chứng của nhà xuất bản được ghim. Danh tính tài liệu đúng là Python `markitdown-mcp`, npm `@playwright/mcp`, và danh mục thư mục `@microsoft/devbox-mcp`. Cài đặt vẫn là **UNVERIFIED**; các lệnh một cú nhấn chưa ghim đã bị gỡ bỏ thay vì được thay thế một cách âm thầm. |
| 07-07: Lệnh Foundry Cũ không phải là hướng dẫn dịch vụ hiện thời | [Cài đặt nền tảng gốc](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md#L348-L380) cài đặt thực hiện Git thử nghiệm. | [thông báo của nhà xuất bản](https://github.com/microsoft-foundry/mcp-foundry/blob/93bc2600ad0e65f6aac4de319347236be8bed580/README.md) đánh dấu rõ ràng thông tin đã lạc hậu và chỉ cho người đọc xem thử từ xa. Hướng dẫn bây giờ bảo tồn sự khác biệt đó. Tính sẵn có của xem thử và hỗ trợ giao thức vẫn còn là **UNVERIFIED**. |
| 07-08: Mô tả server bên ngoài đặt quá mức khả năng tương thích và kết quả | [Tổng quan ban đầu](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md#L1-L20) khẳng định tác động trong thế giới thực mà không cần đo lường; [giai thoại trình duyệt](https://github.com/microsoft/mcp-for-beginners/blob/216c2875c2d0a25e51d9d7e7b8b3ad262d34559b/07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md#L321-L333) tuyên bố một kiểm thử được tạo ra được thông qua trong lần chạy đầu tiên mà không có một tạo tác thực thi. | Mọi tích hợp bên ngoài giờ đây đều có ranh giới **UNVERIFIED** protocol/execution rõ ràng. Mô tả nguồn không phải là kết quả khám phá, chứng nhận bảo mật, hoặc bằng chứng năng suất đo lường. Ghi chú blog SQL không có sẵn và những giai thoại không được hỗ trợ đã bị xóa. |

Đây là những tài liệu và kết quả tái tạo mẫu. Bản ghi này không công bố thông tin dễ bị tổn thương cá nhân hoặc tuyên bố đánh giá bảo mật toàn diện.

## Kiểm tra nguồn và phiên bản

[URL đặc tả mới nhất](https://modelcontextprotocol.io/specification/latest) chuyển hướng đến `2026-07-28.md` trong quá trình xem xét này.
[bản ghi thay đổi đã phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/changelog) định nghĩa các yêu cầu không lưu trạng thái, discovery, siêu dữ liệu kết quả, trường bộ nhớ đệm, và thay đổi mã lỗi được sử dụng bởi các kiểm thử.

Thẻ SDK Python chính thức `v2.3.0` được giải quyết thông qua API tham chiếu Git của GitHub để cam kết `2118f14f8a19bc158d8a1cf90af58d85d187f849`. Gói đã cài đặt báo cáo phiên bản `2.3.0`. Các liên kết nguồn đăng ký, nhắc, khám phá và chấp nhận nằm trong [mẫu README](samples/python/README.md). Các cấu hình miền và công thức là mã giảng dạy gốc.

Các mô tả khả năng bên ngoài đã được kiểm tra so với các nguồn nhà xuất bản này:

| Kho lưu nhà xuất bản | Rà soát lại | Nguồn |
| --- | --- | --- |
| `MicrosoftDocs/mcp` | `f0a9478a954c9b3a7c6525a5183466902ca60731` | [README.md](https://github.com/MicrosoftDocs/mcp/blob/f0a9478a954c9b3a7c6525a5183466902ca60731/README.md) |
| `microsoft/mcp` | `8806958dde090bd85d11f4a27c3bb5f2bed37db6` | [Thư mục](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/README.md) và [README TRÊN KÝ TỰ](https://github.com/microsoft/mcp/blob/8806958dde090bd85d11f4a27c3bb5f2bed37db6/servers/Azure.Mcp.Server/README.md) |
| `github/github-mcp-server` | `9b7b2007fe2062f6ecc4e39b25404eac60f5f5da` | [README.md](https://github.com/github/github-mcp-server/blob/9b7b2007fe2062f6ecc4e39b25404eac60f5f5da/README.md) |
| `microsoft/azure-devops-mcp` | `cc9970b50cb57b10be9d9424480433ba72529594` | [README.md](https://github.com/microsoft/azure-devops-mcp/blob/cc9970b50cb57b10be9d9424480433ba72529594/README.md) |
| `microsoft/markitdown` | `71e81487f3ee23ac68026153e58ee102cc9d1ab7` | [README MCP](https://github.com/microsoft/markitdown/blob/71e81487f3ee23ac68026153e58ee102cc9d1ab7/packages/markitdown-mcp/README.md) |
| `microsoft/playwright-mcp` | `1c3292069e5e04b6f206734eaa64464c6fc10cea` | [README.md](https://github.com/microsoft/playwright-mcp/blob/1c3292069e5e04b6f206734eaa64464c6fc10cea/README.md) |
| `microsoft-foundry/mcp-foundry` | `93bc2600ad0e65f6aac4de319347236be8bed580` | [Thông báo về sự hạ cấp](https://github.com/microsoft-foundry/mcp-foundry/blob/93bc2600ad0e65f6aac4de319347236be8bed580/README.md) |
| `nlweb-ai/NLWeb` | `b423f15d9aeaa023ce75993ac9deed2354597043` | [README.md](https://github.com/nlweb-ai/NLWeb/blob/b423f15d9aeaa023ce75993ac9deed2354597043/README.md) |

Dev Box, SQL, và Microsoft 365 Agents Toolkit được quy cho thư mục Microsoft, chứ không phải là một kiểm tra các triển khai của họ. Không có tuyên bố nào về việc chạy bất kỳ tích hợp bên ngoài nào được thực hiện.

## 10. Tái sản xuất các kiểm tra cục bộ

Từ gốc kho trong PowerShell:

```powershell
python -m venv 07-LessonsfromEarlyAdoption\samples\python\.venv
$python = ".\07-LessonsfromEarlyAdoption\samples\python\.venv\Scripts\python.exe"
& $python -m pip install -r 07-LessonsfromEarlyAdoption\samples\python\requirements-test.txt
& $python -m pip check
& $python -m compileall -q `
  07-LessonsfromEarlyAdoption\samples\python\server.py `
  07-LessonsfromEarlyAdoption\samples\python\client.py `
  07-LessonsfromEarlyAdoption\samples\python\tests
& $python -m pytest 07-LessonsfromEarlyAdoption\samples\python\tests -q
& $python 07-LessonsfromEarlyAdoption\samples\python\client.py
npx --yes markdownlint-cli2 "07-LessonsfromEarlyAdoption/**/*.md"
```

Trong chạy được ghi lại, môi trường ảo được đặt trong bộ lưu trữ tạo tác phiên thay vì được cam kết vào kho mã. Các lệnh sử dụng khả năng thực thi Python tuyệt đối của môi trường đó; phiên bản đường tương đối ở trên là quy trình làm việc đóng góp tương đương.

| Kiểm tra | Kết quả quan sát được |
| --- | --- |
| Môi trường chạy | Windows x64, CPython `3.13.17` |
| Phục hồi quan hệ phụ thuộc mới | Thoát 0; `mcp==2.3.0`, `pytest==9.2.0` |
| `pip check` | Thoát 0; `No broken requirements found.` |
| Biên dịch Python | Thoát 0 |
| Pytest | Thoát 0; `9 passed` |
| Client đã ghi chép | Thoát khỏi 0; các trường đã quan sát bên dưới |
| Gạch xơ đánh dấu | Thoát 0; CLI `0.24.2`, động cơ `0.42.2` |

Các trường khách quan quan sát (trích, không phải kết quả đầu ra hoàn chỉnh):

```json
{
  "protocol_version": "2026-07-28",
  "supported_versions": ["2026-07-28"],
  "support": {"article_id": "KB-DEMO-001", "synthetic": true},
  "healthcare": {"case_id": "DEMO-001", "synthetic": true},
  "finance": {"expected_loss_usd": "12.00", "formula_version": "demo-el-v1"}
}
```

[các thử tích hợp](../../../07-LessonsfromEarlyAdoption/samples/python/tests/test_scenarios.py) thiết lập:

- Phát hiện thực tế từ server với bộ nhớ đệm bị vô hiệu hoá, theo sau là kiểm tra khả năng gõ, công cụ, tài nguyên và nhắc nhở.
- Cả hai chủ đề hỗ trợ và các dấu hiệu đánh giá của con người, vật cố định chăm sóc sức khỏe và kết quả tổn thất dự kiến `"12.00"`.
- Năm trường hợp ranh giới tài chính, bao gồm giới hạn tổn thất zero/full, phơi nhiễm tối đa và hành vi vòng tròn một nửa ở mức nửa xu.
- Lỗi rõ ràng cho các đối số cố định unknown/missing và mười bốn giá trị tài chính không hợp lệ, bao gồm không hữu hạn, âm, ngoài phạm vi, quá chính xác, loại sai, chú thích khoa học và đầu vào dòng mới theo sau.
- Thiếu tài nguyên JSON-RPC `-32602`.
- Client hoàn chỉnh được ghi lại như một quy trình riêng biệt.
- Phát hiện và liệt kê stdio thô **không có khởi tạo**, các trường kết quả và bộ nhớ đệm yêu cầu, siêu dữ liệu nhận dạng server và phiên bản `-32022` không được hỗ trợ.

Yêu cầu thô không phụ thuộc vào trình tự của client cấp cao. Đây không phải là kiểm tra sự phù hợp giao thức đầy đủ.

## Kiểm tra CLI Inspector độc lập

Trên 2026-12-03, Inspector CLI chính thức đã báo cáo phiên bản `2.17.0` và liệt kê thành công và gọi các công cụ của server mới ở chế độ **hiện đại**. Thanh toán nguồn chỉ đọc đã được xác minh tại
[`2069a1a4d8c777360621f4c90c04017012bd5fae`](https://github.com/modelcontextprotocol/inspector/tree/2069a1a4d8c777360621f4c90c04017012bd5fae). Node.js báo cáo `v26.14.0`. Đây là bằng chứng cho rằng **CLI được xây dựng từ nguồn**, không phải là gói npm đã xuất bản, giao diện người dùng trình duyệt, hoặc kiểm tra cây Inspector.

Cả hai lời gọi đều thoát 0. `tools/list` trả về ba công cụ:
`lookup_support_article`, `get_training_case`, và `estimate_demo_expected_loss`. Gọi điện thoại `estimate_demo_expected_loss` đã trả về `isError=false`, `expected_loss_usd="12.00"`, `synthetic=true`, và `formula_version="demo-el-v1"`.

Lệnh bên dưới dùng môi trường Python giống như trên. Đặt `$node` thành trình thực hiện được Node, `$inspector` thành `clients\cli\build\index.js` của bản xây dựng nguồn, và `$artifacts` thành thư mục ghi tạm riêng có chứa `inspector-client.json` với `{}`. Cấu hình và trạng thái ở trong thư mục ghi tạm đó, không phải trong cấu hình Inspector của người dùng khác.

```powershell
$env:XDG_CONFIG_HOME = "$artifacts\inspector-config"
$env:XDG_STATE_HOME = "$artifacts\inspector-state"
$server = (Resolve-Path `
  "07-LessonsfromEarlyAdoption\samples\python\server.py").Path
& $node $inspector --protocol-era modern --connect-timeout 15000 `
  --client-config "$artifacts\inspector-client.json" `
  --method tools/list --output "$artifacts\module07-inspector-tools.json" `
  -- $python $server
$arguments = '{"exposure_usd":"1000.00",' +
  '"default_probability":"0.02","recovery_rate":"0.40"}'
& $node $inspector --protocol-era modern --connect-timeout 15000 `
  --client-config "$artifacts\inspector-client.json" `
  --method tools/call --tool-name estimate_demo_expected_loss `
  --tool-args-json $arguments `
  --output "$artifacts\module07-inspector-loss.json" -- $python $server
```

`--tool-args-json` bảo tồn đầu vào thập phân dưới dạng chuỗi chứ không phụ thuộc vào sự ép buộc key/value. Mỗi lệnh khởi chạy tiến trình server stdio riêng của nó. Chạy đã ghi lại vẫn còn tồn tại các tệp JSON kết quả hoàn chỉnh cộng với `module07-inspector-tools.stdout.log`, `module07-inspector-tools.stderr.log`, `module07-inspector-loss.stdout.log`, và `module07-inspector-loss.stderr.log` tương ứng trong bộ nhớ giả tạo phiên chạy. Các kết quả phân tích được kiểm tra cho chính xác ba công cụ và một kết quả thành công, tổn thất dự kiến tổng hợp của `"12.00"`.

Điều này chỉ thêm bằng chứng client chéo cho server cục bộ. Nó không xác minh tích hợp bên ngoài, HTTP, quy trình làm việc giao diện người dùng hoặc sự phù hợp giao thức đầy đủ.

## Giới hạn và xác nhận liên tục

**UNVERIFIED:** HTTP vận chuyển và các tiêu đề, từ xa OAuth/authorization, triển khai đám mây, quy trình trình duyệt, tích hợp EHR/database, lời gọi nhà cung cấp, hiệu quả lâm sàng, hiệu lực mô hình rủi ro, tuân thủ, sửa đổi server bên ngoài, thực thi phi Windows và các phiên bản môi trường chạy khác với CPython `3.13.17`. Không có yêu cầu hoặc thực thi trong các kiểm thử cố định cục bộ.

Phụ thuộc là các chân phiên bản trực tiếp, không phải là tệp khóa chuyển tiếp hoàn toàn. Tính sẵn sàng của gói trong tương lai và sự phục hồi sạch trong tương lai cần bằng chứng mới. Việc vượt qua những kiểm tra này không thiết lập tính mới hay an toàn trong tương lai.

Hợp đồng xác nhận bao gồm `requirements-test.txt`, lệnh pytest ở trên, và lệnh khách được ghi lại. Nó được cung cấp cho chủ sở hữu root-CI phối hợp; thay đổi chỉ mô-đun này không chỉnh sửa quy trình làm việc của người chủ hoặc tuyên bố rằng quy trình đó đã chạy.

Các thay đổi tiếng Anh yêu cầu dịch lại tự động bình thường:
`07-LessonsfromEarlyAdoption/README.md`, `07-LessonsfromEarlyAdoption/microsoft-mcp-servers.md`, `07-LessonsfromEarlyAdoption/VALIDATION.md`, và `07-LessonsfromEarlyAdoption/samples/python/README.md`. Không thay đổi tệp nào dưới `translations/` hay `translated_images/`.
