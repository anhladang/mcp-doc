# AGENTS.md

## Tổng quan về dự án

**MCP for Beginners** (MCP dành cho người mới bắt đầu) là giáo trình mã nguồn mở về Model Context Protocol (MCP). Giao thức này chuẩn hóa cách mô hình AI tương tác với ứng dụng khách (client). Kho mã cung cấp tài liệu học tập và các ví dụ thực hành bằng nhiều ngôn ngữ lập trình.

### Công nghệ chính

- **Ngôn ngữ lập trình** gồm C#, Java, JavaScript, TypeScript, Python và Rust.
- **Framework và bộ công cụ phát triển phần mềm (SDK)**
  - MCP SDK dạng mô-đun (`@modelcontextprotocol/server`, `@modelcontextprotocol/client`)
  - Spring Boot (Java)
  - MCP Python SDK 2.x (`MCPServer`, trước đây là FastMCP) cho Python
  - LangChain4j (Java)
- **Cơ sở dữ liệu** dùng PostgreSQL với tiện ích mở rộng pgvector.
- **Nền tảng đám mây** dùng Azure (Container Apps, OpenAI, Content Safety, Application Insights).
- **Công cụ build** gồm npm, Maven, pip và Cargo.
- **Tài liệu** viết bằng Markdown và được dịch tự động sang hơn 48 ngôn ngữ.

### Cấu trúc giáo trình

- **13 mô-đun (00–12)** dẫn dắt người học từ kiến thức nền tảng đến các chủ đề nâng cao.
- **Bài thực hành (lab)** đi kèm mã nguồn lời giải hoàn chỉnh bằng nhiều ngôn ngữ.
- **Dự án mẫu** minh họa cách xây dựng máy chủ (server) và client MCP có thể chạy được.
- **Hệ thống dịch** sử dụng quy trình tự động của GitHub Actions để hỗ trợ nhiều ngôn ngữ.
- **Hình ảnh** được quản lý tập trung và có các phiên bản đã dịch.

## Các phiên bản MCP hiện hành

Các phiên bản dưới đây đã được đối chiếu với nguồn chính thức vào **2026-12-04 (UTC)**.
Đây là các phiên bản đích cho quá trình chuyển đổi. Một số ví dụ có thể vẫn đang dùng phiên bản cũ.
Tại thời điểm kiểm tra, cả trang chủ đặc tả và toàn bộ lịch sử phát hành công khai đều xác định
**2026-07-28** là bản ổn định mới nhất. Không chọn bản nháp (draft) hoặc bản ứng viên phát hành (release candidate) làm đích.

| Thành phần | Phiên bản đích | Mức hỗ trợ giao thức hoặc quy định về môi trường chạy | Nguồn chính thức |
|---|---|---|---|
| Đặc tả MCP | `2026-07-28` | Bản ổn định hiện hành | [Đặc tả](https://modelcontextprotocol.io/specification/2026-07-28), [Các bản phát hành](https://github.com/modelcontextprotocol/modelcontextprotocol/releases), [Nhật ký thay đổi](https://modelcontextprotocol.io/specification/2026-07-28/changelog) |
| Python SDK (`mcp`) | `2.3.0` | Dùng API `MCPServer` hiện hành và kiểm tra khả năng hỗ trợ phiên bản giao thức đích. | [Bản phát hành](https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.3.0) |
| TypeScript/JavaScript SDK | `2.4.0` | Dùng các gói client, server và core riêng biệt. Không dùng adapter cũ cho ví dụ mới. | [Bản phát hành](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.4.0) |
| Adapter Node.js cho TypeScript/JavaScript | `2.1.2` | Adapter có hệ thống đánh số phiên bản riêng. | [Phiên bản các gói SDK](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.4.0) |
| C# SDK (`ModelContextProtocol`) | `2.4.1` | Ngoài phiên bản gói, cần kiểm tra cơ chế khám phá khả năng của server (discovery) theo API mới và việc thương lượng phiên bản cho từng yêu cầu. Bản 2.4.1 (2026-12-04) sửa lỗi tuần tự hóa nội dung có chú thích, ghi cả thuộc tính do người dùng định nghĩa có giá trị null và sửa lỗi mã hóa base64 hai lần trong sampling. Phần mở rộng Tasks nằm trong gói riêng `ModelContextProtocol.Extensions.Tasks` 2.4.1, yêu cầu phiên bản phụ thuộc khớp chính xác. | [Bản phát hành](https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.4.1) |
| Java SDK | `2.2.0` | Dùng `io.modelcontextprotocol.modern`. API cũ nằm ngoài mục tiêu chuyển đổi. | [Bản phát hành](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0) |
| Spring AI | `2.1.0` | Chọn rõ chế độ `MODERN`. Cấu hình mặc định dùng API cũ chưa đủ để chứng minh tuân thủ đặc tả. | [Bản phát hành](https://github.com/spring-projects/spring-ai/releases/tag/v2.1.0) |
| Rust SDK (`rmcp`) | `3.12.1` | Sau khi chuyển đổi API, kiểm tra cách triển khai xử lý các yêu cầu theo phiên bản giao thức đích. | [Bản phát hành](https://github.com/modelcontextprotocol/rust-sdk/releases/tag/rmcp-v3.12.1) |
| Go SDK (nếu cần dùng Go cho giải pháp thay thế) | `1.9.0` | Hỗ trợ phiên bản đích. Chỉ thêm ngôn ngữ khi có lý do cụ thể gắn với bài học. | [Bản phát hành](https://github.com/modelcontextprotocol/go-sdk/releases/tag/v1.9.0) |
| MCP Inspector | `2.18.0` | Dùng bản ổn định này. Tránh dùng bản cũ mà kho gói sao lưu (mirror) chọn mặc định. | [Bản phát hành](https://github.com/modelcontextprotocol/inspector/releases/tag/2.18.0) |
| Bộ kiểm thử tuân thủ của dự án gốc (upstream) | `0.2.0-alpha.12` (commit `c37eec888e1c6ff140af79987a40008548b7cc5f`) | Phiên bản được cố định trong [`.github/workflows/conformance.yml`](../../.github/workflows/conformance.yml). Danh sách các ca dự kiến thất bại dùng làm mốc đối chiếu nằm trong [`.github/conformance/canonical-expected-failures.yml`](../../.github/conformance/canonical-expected-failures.yml). Dự án tạm dùng bản phát hành trước vì thẻ `latest` trên npm (`0.1.16`) có trước `2026-07-28` và chưa có bộ yêu cầu cho phiên bản này. Khi có bản ổn định hỗ trợ `2026-07-28`, hãy chuyển sang cố định bản đó. | [Kho mã kiểm thử tuân thủ](https://github.com/modelcontextprotocol/conformance) |
| Node.js | `26.14.0` | Bản hỗ trợ dài hạn (LTS) mới nhất tại thời điểm kiểm tra. Dùng cùng phiên bản trong hướng dẫn chạy ví dụ và hệ thống tích hợp liên tục (CI). | [Danh mục bản phát hành](https://nodejs.org/dist/index.json) |
| .NET SDK / runtime | `10.0.404` / `10.0.15` | Kênh LTS đang được hỗ trợ tích cực. Chọn `net10.0` làm nền tảng đích. | [Siêu dữ liệu bản phát hành](https://builds.dotnet.microsoft.com/dotnet/release-metadata/10.0/releases.json) |
| Java | `25.0.5.1+2` (Temurin) | Dòng Java LTS mới nhất là 25. | [Các dòng LTS](https://api.adoptium.net/v3/info/available_releases), [Bản phát hành](https://github.com/adoptium/temurin25-binaries/releases/tag/jdk-25.0.5.1%2B2) |
| Python | `3.13.17` | Bản CPython còn được hỗ trợ, được chọn để có thể lặp lại việc kiểm tra ví dụ trong cùng điều kiện. Điều này không có nghĩa 3.13 là phiên bản phụ mới nhất. | [Các bản cho Windows](https://www.python.org/downloads/windows/), [Bản phát hành](https://www.python.org/downloads/release/python-31317/) |
| Rust | `1.100.1` | Trình biên dịch ổn định mới nhất tại thời điểm kiểm tra. | [Tệp kê khai kênh ổn định](https://static.rust-lang.org/dist/channel-rust-stable.toml) |

Mỗi bài học và mỗi tệp README của ví dụ hiện hành đều phải có nguyên văn câu sau bằng tiếng Anh.

> This lesson targets [MCP specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Câu này có nghĩa là bài học được xây dựng theo đặc tả MCP phiên bản 2026-07-28.

Dùng [nhật ký thay đổi của phiên bản](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
làm danh sách kiểm tra khi chuyển đổi. Sau khi nâng cấp SDK, cần chạy thử `server/discover`,
kiểm tra siêu dữ liệu (metadata) của yêu cầu, `resultType`, cách xử lý lỗi phiên bản và từng tính năng mà ví dụ cung cấp.
Hãy nâng cấp hoặc thay thế các ví dụ còn dùng giao thức cũ để tránh khiến người học hiểu nhầm đó là cách hoạt động hiện hành.
Ghi rõ những trở ngại chưa thể khắc phục. Đánh dấu các bước chưa chạy là **UNVERIFIED** (chưa xác minh) và nêu lý do.

Mỗi kết quả dưới đây chỉ trả lời một câu hỏi riêng.

- **Gọi thành công trong MCP Inspector** — Bên nhận có phản hồi lời gọi này không?
- **Khôi phục các gói phụ thuộc thành công** — Trình quản lý gói có tìm được các phiên bản thỏa mãn yêu cầu phụ thuộc không?
- **Vượt qua một kịch bản kiểm thử tuân thủ của dự án gốc** — Bản triển khai có đáp ứng các tiêu chí của kịch bản đó không?

Không dùng kết quả của bước này để chứng minh cho bước khác.

**Lịch sử đánh giá.** Giữ lại các báo cáo đánh giá và phân tích chênh lệch có ghi ngày để tiện truy vết.
Khi bảng này hoặc một báo cáo mới hơn khác với báo cáo cũ, ưu tiên nguồn có ngày mới hơn.
Khi cập nhật trang có trích dẫn báo cáo cũ, hãy ghi rõ nguồn nào thay thế kết luận trước đó và giữ lại bản ghi cũ.

## Lệnh thiết lập

Kho mã này chủ yếu chứa tài liệu. Hầu hết các bước thiết lập được thực hiện riêng trong từng dự án mẫu hoặc bài thực hành.

### Thiết lập kho mã

```bash
# Sao chép kho mã về máy
git clone https://github.com/microsoft/mcp-for-beginners.git
cd mcp-for-beginners
```

### Làm việc với dự án mẫu

- `03-GettingStarted/samples/` — Ví dụ theo từng ngôn ngữ.
- `03-GettingStarted/01-first-server/solution/` — Lời giải cho bài xây dựng server đầu tiên.
- `03-GettingStarted/02-client/solution/` — Lời giải cho bài xây dựng client.
- `11-MCPServerHandsOnLabs/` — Chuỗi bài thực hành chuyên sâu về tích hợp cơ sở dữ liệu.

Mỗi dự án mẫu đều có hướng dẫn thiết lập riêng.

#### Dự án TypeScript/JavaScript

```bash
cd <project-directory>
npm install
npm start
```

#### Dự án Python

```bash
cd <project-directory>
pip install -r requirements.txt
# hoặc
pip install -e .
python main.py
```

#### Dự án Java

```bash
cd <project-directory>
mvn clean install
mvn spring-boot:run
```

## Quy trình phát triển

### Mức độ sẵn sàng cho MCP 2026-07-28

#### Danh sách kiểm tra cho kho mã

- [x] **Hướng dẫn rõ ràng cho người mới đóng góp**. Tệp này mô tả mục đích, cấu trúc kho mã, quy tắc đóng góp và đường dẫn để thiết lập các ví dụ.
- [x] **Có đầy đủ lệnh build, kiểm thử và kiểm tra định dạng (lint) kèm các cờ chính xác**.
  - Kiểm tra định dạng tài liệu trong kho mã
    `npx --yes markdownlint-cli2 "**/*.md" "#node_modules" "#translations" "#translated_images"`
  - Rà soát mẫu cú pháp liên kết trong tài liệu
    `find . -name "*.md" -not -path "*/node_modules/*" -not -path "./translations/*" -not -path "./translated_images/*" -print0 | xargs -0 grep -En "\[.*\]\(.*\)"`
  - Kiểm tra ví dụ TypeScript
    `cd 03-GettingStarted/samples/typescript && npm ci && npm test && npm run build`
  - Kiểm tra ví dụ Python
    `cd 03-GettingStarted/samples/python && python -m pip install -r requirements.txt "pytest>=9.2.0,<10" && python -m pytest -q`
  - Kiểm tra ví dụ Java
    `cd 03-GettingStarted/samples/java/calculator && mvn -B -ntp test verify`
- [x] **Có quy trình thực tế có thể chuyển thành công cụ MCP** mang tên `validate_curriculum_change`.
- [x] **Đầu vào và đầu ra được xác định rõ** trong đặc tả bên dưới.
- [x] **Quyền hạn và các trường hợp lỗi được mô tả** trong đặc tả bên dưới.
- [x] **Có thể kiểm thử trên CI** với các lệnh cho kết quả nhất quán, mã thoát rõ ràng và đầu ra mà máy có thể đọc được.

#### Quy trình đề xuất cho công cụ MCP `validate_curriculum_change`

##### Mục tiêu

Kiểm tra các thay đổi trong tài liệu của giáo trình và khả năng hoạt động của một số ví dụ tiêu biểu trước khi hợp nhất mã (merge).

##### Đầu vào

- `changed_paths: string[]` (bắt buộc) — Danh sách đường dẫn tương đối của các tệp thay đổi trong pull request (PR).
- `run_docs_lint: boolean` (mặc định `true`) — Kiểm tra định dạng tài liệu.
- `run_links_audit: boolean` (mặc định `true`) — Rà soát cú pháp liên kết.
- `run_samples: { typescript?: boolean, python?: boolean, java?: boolean }` — Chọn các ví dụ cần chạy theo ngôn ngữ. Mặc định tất cả đều là `false`.

##### Đầu ra

- `status: "ok" | "failed"` — Trạng thái chung.
- `checks: Array<{ name: string, command: string, exit_code: number, summary: string }>` — Tên, lệnh, mã thoát và kết quả tóm tắt của từng bước.
- `artifacts: Array<{ type: "log" | "report", path: string }>` — Loại và đường dẫn của từng tệp nhật ký hoặc báo cáo.
- `failed_checks: string[]` — Danh sách các bước thất bại.

##### Quyền hạn

- Được đọc tệp trong thư mục làm việc và chỉ được ghi các tệp do công cụ tạo ra, chẳng hạn như báo cáo lint và nhật ký kiểm thử. Không ghi vào `translations/` hoặc `translated_images/`.
- Được chạy lệnh shell trên máy cục bộ.
- Chỉ được truy cập mạng khi cần tải các gói phụ thuộc (`npm ci`, `python -m pip install` hoặc cơ chế giải quyết phụ thuộc của `mvn`).
- Không được đẩy thay đổi lên kho từ xa (push), hợp nhất mã (merge) hoặc chỉnh sửa `translations/` hay `translated_images/`.

##### Các trường hợp lỗi

- `E_NO_INPUT_PATHS` — Danh sách `changed_paths` trống.
- `E_INVALID_PATH` — Đường dẫn đầu vào trỏ ra ngoài thư mục gốc của kho mã.
- `E_LINT_FAILED` — Lệnh lint Markdown trả về mã thoát khác 0.
- `E_LINK_AUDIT_FAILED` — Lệnh rà soát liên kết trả về mã thoát khác 0.
- `E_SAMPLE_TEST_FAILED` — Lệnh kiểm thử hoặc build ví dụ trả về mã thoát khác 0.
- `E_TIMEOUT` — Lệnh chạy quá thời gian cho phép trong cấu hình.

##### Đề xuất cấu hình CI

Để tự động hóa việc kiểm tra, hãy cấu hình một tác vụ CI đáp ứng các yêu cầu sau.

- Tự chạy khi PR thay đổi tệp `*.md`, mã nguồn ví dụ hoặc chính tệp này.
- Chạy đúng các lệnh đã liệt kê ở trên.
- Lưu nhật ký dưới dạng tệp đầu ra của CI (artifact).
- Đánh dấu tác vụ thất bại nếu bất kỳ lệnh nào trả về mã thoát khác 0.

#### Trước khi phát hành server MCP từ kho mã này

- [ ] Đọc nhật ký thay đổi chính thức của MCP `2026-07-28`.
  <https://modelcontextprotocol.io/specification/2026-07-28/changelog>
- [ ] Xác minh phiên bản SDK đã chọn hỗ trợ MCP `2026-07-28`.
  <https://modelcontextprotocol.io/docs/sdk>
- [ ] Loại bỏ giả định rằng đã có phiên làm việc (session) hoặc bước bắt tay (handshake). Xử lý từng yêu cầu độc lập với đầy đủ thông tin trong chính yêu cầu đó.
  <https://modelcontextprotocol.io/specification/2026-07-28/basic/lifecycle>
- [ ] Khi tự gửi yêu cầu HTTP trực tiếp, thêm hai trường tiêu đề (header) `Mcp-Method` và `Mcp-Name`.
  <https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http>
- [ ] Trả về lỗi Invalid Params (`-32602`) khi tài nguyên không tồn tại.
- [ ] Chuyển đổi các phần đang dùng những tính năng đã bị khuyến cáo ngừng sử dụng (deprecated), gồm Roots, Sampling, Logging và Dynamic Client Registration.
  <https://modelcontextprotocol.io/specification/2026-07-28/deprecated>
- [ ] Chuyển từ API thử nghiệm trước đây trong phần lõi sang phần mở rộng Tasks.
  <https://modelcontextprotocol.io/extensions/tasks>
- [ ] Rà soát cơ chế phân quyền (authorization) để tăng cường bảo mật cho OAuth và OpenID Connect.
  <https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization>

### Cấu trúc tài liệu

- **Các mô-đun 00–12** chứa nội dung chính của giáo trình theo thứ tự học. Mô-đun 12 nằm trong `12-tooling`.
- **`translations/`** chứa các bản dịch được tạo tự động. Không chỉnh sửa trực tiếp.
- **`translated_images/`** chứa hình ảnh được bản địa hóa tự động.
- **`images/`** chứa hình ảnh và sơ đồ gốc.

### Cách chỉnh sửa tài liệu

1. Chỉ chỉnh sửa các tệp Markdown tiếng Anh trong các thư mục mô-đun cấp cao nhất (00–12).
2. Cập nhật hình ảnh trong thư mục `images/` nếu cần.
3. GitHub Action `co-op-translator` sẽ tự động tạo các bản dịch.
4. Mỗi lần đẩy thay đổi lên nhánh `main`, hệ thống sẽ tạo lại các bản dịch.

### Làm việc với bản dịch

- **Dịch tự động** do quy trình GitHub Actions đảm nhiệm.
- **Không chỉnh sửa thủ công** các tệp trong thư mục `translations/`.
- Mỗi tệp đã dịch đều chứa siêu dữ liệu về bản dịch.
- Hệ thống hỗ trợ hơn 48 ngôn ngữ, trong đó có tiếng Ả Rập, Trung, Pháp, Đức, Hindi, Nhật, Hàn, Bồ Đào Nha, Nga, Tây Ban Nha và nhiều ngôn ngữ khác.

## Hướng dẫn kiểm thử

### Kiểm tra tài liệu

Vì kho mã chủ yếu chứa tài liệu, hãy tập trung vào ba bước sau.

1. **Rà soát cú pháp liên kết** bằng cách liệt kê các liên kết Markdown để xem xét.

   ```bash
   # Liệt kê các liên kết khớp với mẫu cú pháp Markdown
   find . -name "*.md" -not -path "*/node_modules/*" -not -path "./translations/*" -not -path "./translated_images/*" -print0 | xargs -0 grep -En "\[.*\]\(.*\)"
   ```

2. **Kiểm tra mã nguồn ví dụ** để xác nhận có thể biên dịch hoặc chạy mã.

   ```bash
   # Chuyển đến thư mục dự án mẫu và chạy bộ kiểm thử
   cd 03-GettingStarted/samples/typescript
   npm install && npm test
   ```

3. **Kiểm tra định dạng Markdown** để bảo đảm tài liệu có định dạng nhất quán.

   ```bash
   # Dùng markdownlint khi cần
   npx --yes markdownlint-cli2 "**/*.md" "#node_modules" "#translations" "#translated_images"
   ```

### Kiểm thử dự án mẫu

Mỗi ngôn ngữ có cách kiểm thử riêng.

#### TypeScript/JavaScript

```bash
npm test
npm run build
```

#### Python

```bash
pytest
python -m pytest tests/
```

#### Java

```bash
mvn test
mvn verify
```

## Quy ước trình bày tài liệu và mã nguồn

### Cách viết tài liệu

- Dùng ngôn ngữ rõ ràng, dễ hiểu với người mới bắt đầu.
- Khi phù hợp, minh họa bằng ví dụ viết bằng nhiều ngôn ngữ lập trình.
- Tuân thủ các quy ước Markdown sau.
  - Dùng tiêu đề kiểu ATX (cú pháp `#`).
  - Đặt mã trong khối có dấu phân cách (fenced code block) và ghi rõ tên ngôn ngữ.
  - Viết văn bản thay thế (alt text) mô tả nội dung hình ảnh.
  - Giữ độ dài dòng hợp lý để dễ đọc. Không có giới hạn cứng.

### Quy ước viết mã ví dụ

#### TypeScript/JavaScript

- Dùng ES modules (`import`/`export`).
- Tuân thủ quy ước của chế độ kiểm tra nghiêm ngặt (strict mode) trong TypeScript.
- Ghi rõ kiểu dữ liệu (type annotations).
- Chọn ES2022 làm phiên bản đích.

#### Python

- Tuân thủ quy ước PEP 8.
- Dùng gợi ý kiểu dữ liệu (type hints) khi phù hợp.
- Viết chuỗi mô tả (docstring) cho hàm và lớp.
- Dùng các tính năng hiện đại của Python từ phiên bản 3.10 trở lên. Đây là phiên bản tối thiểu mà SDK `mcp` hỗ trợ.

#### Java

- Tuân thủ quy ước của Spring Boot.
- Dùng các tính năng của Java 21.
- Tổ chức dự án theo cấu trúc chuẩn của Maven.
- Viết chú thích Javadoc.

### Cách tổ chức tệp

```text
<module-number>-<ModuleName>/
├── README.md              # Nội dung chính của mô-đun
├── samples/               # Mã ví dụ (nếu có)
│   ├── typescript/
│   ├── python/
│   ├── java/
│   └── ...
└── solution/              # Lời giải hoàn chỉnh có thể chạy được
    └── <language>/
```

## Build và triển khai

### Xuất bản tài liệu

Khi cần đưa tài liệu lên web, dự án sử dụng GitHub Pages hoặc dịch vụ tương tự.
Các thay đổi trên nhánh `main` sẽ kích hoạt quy trình sau.

1. Chạy quy trình dịch (`.github/workflows/co-op-translator.yml`).
2. Tự động dịch tất cả các tệp Markdown tiếng Anh.
3. Bản địa hóa hình ảnh khi cần.

### Nội dung chính không cần bước build

Kho mã chủ yếu chứa tài liệu Markdown. Bạn có thể sử dụng nội dung chính của giáo trình mà không cần biên dịch hay chạy lệnh build.

### Triển khai dự án mẫu

Từng dự án mẫu có thể có hướng dẫn triển khai riêng.

- Xem hướng dẫn triển khai server MCP trong `03-GettingStarted/09-deployment/`.
- Xem ví dụ triển khai lên Azure Container Apps trong `11-MCPServerHandsOnLabs/`.

## Hướng dẫn đóng góp

### Quy trình tạo pull request

1. **Fork và clone**. Tạo bản sao của kho mã trên GitHub (fork), sau đó tải bản sao đó về máy (clone).
2. **Tạo nhánh**. Đặt tên mô tả rõ thay đổi, ví dụ `fix/typo-module-3` hoặc `add/python-example`.
3. **Thực hiện thay đổi**. Khi sửa tài liệu, chỉ chỉnh sửa tệp Markdown tiếng Anh. Giữ nguyên các bản dịch.
4. **Kiểm tra trên máy**. Xác nhận nội dung Markdown hiển thị đúng.
5. **Gửi PR**. Viết tiêu đề và mô tả rõ ràng.
6. **Ký CLA**. Ký Thỏa thuận cấp phép dành cho người đóng góp của Microsoft (Microsoft Contributor License Agreement) khi được yêu cầu.

### Định dạng tiêu đề PR

Viết tiêu đề ngắn gọn, rõ nghĩa theo mẫu phù hợp.

- `[Module XX] Brief description` — Thay đổi trong một mô-đun cụ thể.
- `[Samples] Description` — Thay đổi mã nguồn ví dụ.
- `[Docs] Description` — Cập nhật tài liệu chung.

### Những đóng góp được khuyến khích

- Sửa lỗi trong tài liệu hoặc mã ví dụ.
- Bổ sung ví dụ bằng các ngôn ngữ lập trình khác.
- Làm rõ và cải thiện nội dung hiện có.
- Bổ sung tình huống nghiên cứu (case study) hoặc ví dụ thực tế.
- Mở issue để báo nội dung khó hiểu hoặc thiếu chính xác.

### Những việc cần tránh

- Không chỉnh sửa trực tiếp các tệp trong thư mục `translations/`.
- Không chỉnh sửa thư mục `translated_images/`.
- Không thêm tệp nhị phân dung lượng lớn khi chưa trao đổi trước.
- Không thay đổi các tệp cấu hình quy trình dịch khi chưa phối hợp với nhóm phụ trách.

## Ghi chú bổ sung

### Bảo trì kho mã

- **Nhật ký thay đổi** ghi lại mọi thay đổi quan trọng trong `changelog.md`.
- **Hướng dẫn học tập** trong `study_guide.md` giúp bạn tìm nội dung và nắm được lộ trình học.
- **Mẫu issue** trên GitHub dùng để báo lỗi và đề xuất tính năng.
- **Quy tắc ứng xử** áp dụng cho mọi người đóng góp theo Microsoft Open Source Code of Conduct.

<a id="learning-path"></a>

### Lộ trình học

Để đạt hiệu quả tốt nhất, hãy học lần lượt các mô-đun từ 00 đến 12.

1. **00–02** — Kiến thức nền tảng, gồm phần giới thiệu, khái niệm cốt lõi và bảo mật.
2. **03** — Bắt đầu xây dựng ứng dụng qua các bài thực hành.
3. **04–05** — Triển khai trong thực tế và tìm hiểu các chủ đề nâng cao.
4. **06–10** — Cộng đồng, các phương pháp được khuyến nghị và ứng dụng thực tế.
5. **11** — Tích hợp cơ sở dữ liệu qua 13 bài thực hành liên tiếp.
6. **12** — Công cụ phát triển MCP.

### Tài nguyên hỗ trợ

- [Tài liệu MCP](https://modelcontextprotocol.io/)
- [Đặc tả MCP](https://modelcontextprotocol.io/specification/2026-07-28/)
- [Cộng đồng thảo luận trên Microsoft Foundry Discord](https://aka.ms/foundry/discord)
- Xem các khóa học và lộ trình khác của Microsoft trong `README.md`.

### Khắc phục sự cố thường gặp

**Vì sao PR của tôi không vượt qua bước kiểm tra bản dịch?**

Hãy kiểm tra xem bạn có vô tình sửa tệp đã dịch hay không. Chỉ chỉnh sửa các tệp Markdown tiếng Anh trong các thư mục mô-đun cấp cao nhất.

**Làm thế nào để thêm một ngôn ngữ dịch mới?**

Quy trình `co-op-translator` quản lý các ngôn ngữ được hỗ trợ. Hãy mở một issue để thảo luận về việc bổ sung ngôn ngữ mới.

**Tôi cần kiểm tra gì khi mã ví dụ không chạy?**

Đối chiếu các bước thiết lập với tệp README của ví dụ đang chạy. Kiểm tra xem các gói phụ thuộc đã được cài đúng phiên bản chưa.

**Vì sao hình ảnh không hiển thị?**

Kiểm tra xem đường dẫn hình ảnh có dùng đường dẫn tương đối và dấu gạch chéo xuôi (`/`) hay không. Ảnh gốc nằm trong `images/`, còn ảnh đã bản địa hóa nằm trong `translated_images/`.

### Lưu ý về hiệu năng

- Quy trình dịch có thể mất vài phút để hoàn tất.
- Tối ưu hóa hình ảnh dung lượng lớn trước khi commit.
- Giới hạn mỗi tệp Markdown trong một chủ đề cụ thể và giữ dung lượng hợp lý.
- Dùng đường dẫn tương đối để tài liệu vẫn hoạt động khi chuyển sang môi trường khác.

### Quản trị dự án

Dự án tuân theo các thông lệ nguồn mở của Microsoft.

- Mã nguồn và tài liệu được cấp phép theo giấy phép MIT.
- Áp dụng Bộ quy tắc ứng xử nguồn mở của Microsoft (Microsoft Open Source Code of Conduct).
- Người đóng góp phải ký CLA.
- Khi phát hiện vấn đề bảo mật, hãy làm theo hướng dẫn trong `SECURITY.md`.
- Xem các nguồn trợ giúp trong `SUPPORT.md`.
