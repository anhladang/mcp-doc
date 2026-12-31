# Lưu đệm danh mục bằng TypeScript

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

Bản này của [bài lưu đệm](../README.md) phục vụ cùng danh mục bằng TypeScript SDK. Các bài kiểm thử đếm số yêu cầu đến server trong từng kịch bản của [bảng đếm](../README.md#count-the-requests-that-reach-the-server), nên hãy học xong bài Python trước.

## Chuẩn bị và thiết lập

Dùng Node.js 26.14.0. Trong thư mục này:

```powershell
npm ci
npm run build
```

Các gói client, server và core tách rời cố định ở 2.4.0, Zod ở 4.6.7, `@types/node` ở 26.0.0 và TypeScript ở 6.0.3.

Phần ghi đè `cross-spawn` cố định ở commit phát hành 7.1.1 của dự án gốc là `f408280b07671b1c24d22c7282259016da80403a`, theo quy ước của kho mã về bản đã vá cho gói khởi chạy tiến trình trên Windows. npm kiểm tra tính toàn vẹn theo lockfile, không cần bỏ qua TLS.

## Chạy

```powershell
npm run client
```

Client khởi động server qua stdio và in kết quả từng lần đọc. Như bài Python, số phản hồi lặp lại nghĩa là client đã trả lần đọc đó từ bộ nhớ đệm:

```json
{
  "protocol_version": "2026-07-28",
  "catalog": { "ttl_ms": 60000, "cache_scope": "public", "resources": 6 },
  "item_reads": ["Item 001 (response 1)", "Item 001 (response 1)"],
  "live_reads": ["Live status (response 2)", "Live status (response 3)"],
  "profile_reads": [
    "Profile for the signed-in user (response 4)",
    "Profile for the signed-in user (response 4)",
    "Profile for the signed-in user (response 5)",
    "Profile for the signed-in user (response 5)"
  ],
  "report_reads": [
    "Report for the signed-in user as csv (response 7)",
    "Report for the signed-in user as json (response 9)"
  ]
}
```

Kết quả thật được thụt lề trên nhiều dòng hơn. Mỗi lần đọc báo cáo mất hai yêu cầu: một lượt `input_required`, rồi lần gửi lại mang câu trả lời. Cả hai không được lưu đệm, nên các số bị nhảy.

`npm start` phục vụ cùng danh mục qua stdio cho MCP client bất kỳ.

## Các tệp trong ví dụ

| Tệp | Làm gì |
| --- | --- |
| [src/catalog.ts](../../../../../04-PracticalImplementation/caching/typescript/src/catalog.ts) | Server danh mục, `RequestLog` ghi mọi yêu cầu đến server, và một endpoint Streamable HTTP trong cùng tiến trình, đứng sau các bearer token kiểm thử. |
| [src/cache-client.ts](../../../../../04-PracticalImplementation/caching/typescript/src/cache-client.ts) | `cachePartition()` cho ngữ cảnh phân quyền, `createCatalogClient()` và `readWithInput()` cho các lượt MRTR. |
| [src/client.ts](../../../../../04-PracticalImplementation/caching/typescript/src/client.ts) và [src/server.ts](../../../../../04-PracticalImplementation/caching/typescript/src/server.ts) | Phần demo stdio ở trên. |
| [test/cache.test.ts](../../../../../04-PracticalImplementation/caching/typescript/test/cache.test.ts) | Một bài kiểm thử cho mỗi kịch bản đếm. |

Server dùng `Server` mức thấp vì danh mục tự quản lý các trang. Nó đặt gợi ý danh sách chung bằng `cacheHints` và trả `ttlMs`, `cacheScope` ở mỗi lần đọc, giống server Python.

`createCatalogClient()` cố định `2026-07-28`, truyền `cachePartition` cùng `responseCacheStore` dùng chung (không bắt buộc), và tắt việc tự hoàn tất MRTR. Phần sau giải thích lý do.

## Client TypeScript lưu đệm thế nào

Client TypeScript mặc định có lưu đệm, với kho riêng trong bộ nhớ cho mỗi client. Các bài kiểm thử cho thấy những khác biệt với client Python:

| Hành vi | Python `mcp` 2.3.0 | Client TypeScript 2.4.0 |
| --- | --- | --- |
| Liệt kê không có con trỏ | Chỉ lưu trang đầu. | Duyệt mọi trang và lưu một kết quả gộp theo gợi ý của trang đầu. Lần liệt kê đầu gửi hai yêu cầu. |
| Liệt kê có con trỏ, kể cả `""` | Luôn đến server. Lỗi `-32602` xóa trang đầu đã lưu. | Luôn đến server. Lỗi `-32602` không xóa gì, nên bài truyền `cacheMode: 'refresh'` để bắt đầu lại. |
| Phân vùng riêng tư | `CacheConfig(partition=...)` | Tùy chọn `cachePartition`. |
| Đồng hồ | `CacheConfig(clock=...)` | `Date.now`, được đọc khi tạo client. Bài kiểm thử giả lập `Date` trước đó. |
| Danh sách đổi hoặc tài nguyên cập nhật trên luồng `subscriptions/listen` | SDK tự xóa mục. | SDK tự xóa mục. |
| Kết quả đi qua `input_required`, hoặc lần gửi lại có sẵn dữ liệu | Không bao giờ lưu. | `readResource()` lưu kết quả cuối của lần trao đổi được tự hoàn tất, chỉ theo khóa URI, và trả mục đó cho lần gửi lại có sẵn dữ liệu sau này. |

Đặc tả nói kết quả của lần gửi lại mang `inputResponses` hoặc `requestState` **KHÔNG ĐƯỢC** (MUST NOT) lưu đệm. Đặc tả cũng nói client **KHÔNG ĐƯỢC** (MUST NOT) trả phản hồi đã lưu cho yêu cầu có phương thức hoặc tham số khác với yêu cầu đã tạo ra nó. Dòng cuối của bảng vi phạm cả hai quy tắc. Bài kiểm thử cảnh báo sớm `canary: SDK 2.4.0 readResource() caches a result reached through input_required` chứng minh điều đó: lần gửi lại với `json` nhận báo cáo `csv` đã lưu.

Vì vậy client của bài đặt `inputRequired: { autoFulfill: false }`. Khi đó `readResource()` từ chối kết quả `input_required` bằng `UNSUPPORTED_RESULT_TYPE`, và `readWithInput()` chạy mọi lượt qua `client.request()`, vốn không bao giờ đọc hay ghi bộ nhớ đệm. Nếu bài cảnh báo sớm bắt đầu thất bại sau khi nâng cấp SDK, hãy xem ghi chú phát hành trước khi bỏ biện pháp này.

Đặc tả mô tả mỗi trang là một phản hồi lưu đệm độc lập. Kết quả gộp là lựa chọn thiết kế của SDK. Ở đây nó vẫn an toàn vì server áp dụng một `cacheScope` cho mọi trang, đúng như đặc tả yêu cầu.

## Kiểm chứng

```powershell
npm test
```

Kết quả mong đợi: `pass 8` và `fail 0`. Các bài chạy server trong cùng tiến trình qua Streamable HTTP với `fetch` tùy chỉnh, nên không mở cổng nào. Các token `Bearer local-alice` và `Bearer local-bob` thay cho thông tin xác thực đã kiểm tra, không phải xác thực thật.

Để kiểm tra lại, cho `cachePartition()` trả một hằng số rồi chạy lại. Bài đổi bên gọi sẽ thất bại vì Bob nhận hồ sơ đã lưu của Alice:

```text
+ 'Profile for alice (response 1)'
- 'Profile for bob (response 2)'
```

Khôi phục phần băm trước khi tiếp tục.

## Nguồn tham chiếu

- `@modelcontextprotocol/client@2.4.0`: `Client.listResources()`, `Client._readResource()`, `Client._onnotification()` và `ClientResponseCache` trong gói `dist` đã phát hành.
- `@modelcontextprotocol/server@2.4.0`: `Server`, `createMcpHandler()`, `inputRequired()`, `inputResponse()` và `acceptedContent()`.
- [Đặc tả về lưu đệm](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching) và [đặc tả về phân trang](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination).
