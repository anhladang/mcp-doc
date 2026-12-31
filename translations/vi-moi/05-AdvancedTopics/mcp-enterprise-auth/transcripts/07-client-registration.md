# Đăng ký lại client sau khi MCP server chuyển sang tenant khác

> Bài học này dựa trên [đặc tả MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

MCP server quản lý ghi chú chuyển sang một tenant mới. Ba ứng dụng trên máy tính cần tìm client ID phù hợp với bên cấp token mới. MCP khuyến nghị ưu tiên ID đã đăng ký trước, tiếp đến là CIMD và cuối cùng mới dùng cơ chế đăng ký động đã được khuyến cáo ngừng sử dụng. Khi đăng ký động, cần khai báo đúng `application_type`.

Lệnh `solution/python/demo.py --write-transcripts` tạo bản ghi gốc từ môi trường mô phỏng trên máy. Một bài kiểm thử sẽ tạo lại bản ghi và so sánh với bản gốc. Vì vậy, đừng sửa thủ công tệp gốc.

- Đường dẫn đích và dữ liệu biểu mẫu được ngắt dòng để dễ đọc. Các giá trị dưới đây đã được giải mã. Khi truyền đi, chúng được mã hóa theo dạng phần trăm (percent-encoding).
- Các ký hiệu `{{name_n}}` thay cho JWT và giá trị ngẫu nhiên. Xem nội dung token đã giải mã ở cuối trang.
- Trong header `Authorization` dùng HTTP Basic, `{{basic:client_id}}` thay cho cặp `client_id:client_secret` đã mã hóa Base64.
- `X-Fixture-User` mô phỏng phiên trình duyệt của người dùng tại máy chủ phân quyền trong bài tập.

Quay lại [bài học](../README.md).

Server ghi chú hiện dùng tenant 2. Cả ba client đều lưu ID do tenant 1 cấp theo định danh issuer của tenant 1, vì vậy không client nào gửi ID cũ sang tenant 2. Client thứ nhất có tài liệu siêu dữ liệu định danh client (CIMD). Vì tenant 2 hỗ trợ CIMD, client này không cần gọi endpoint đăng ký.

## 1. Gọi `list_my_notes` khi chưa có token

```http
POST /notes HTTP/1.1
Host: mcp.example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: list_my_notes

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "list_my_notes",
    "arguments": {},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "enterprise-auth-lab",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer scope="notes:read", resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource/notes"
```

## 2. Lấy siêu dữ liệu của tài nguyên được bảo vệ (RFC 9728)

```http
GET /.well-known/oauth-protected-resource/notes HTTP/1.1
Host: mcp.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "resource": "https://mcp.example.com/notes",
  "authorization_servers": [
    "https://auth.example.com/tenant2"
  ],
  "scopes_supported": [
    "notes:read",
    "notes:write"
  ],
  "bearer_methods_supported": [
    "header"
  ]
}
```

## 3. Tìm siêu dữ liệu của máy chủ phân quyền theo thứ tự quy định trong SEP-2351

```http
GET /.well-known/oauth-authorization-server/tenant2 HTTP/1.1
Host: auth.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "issuer": "https://auth.example.com/tenant2",
  "authorization_endpoint": "https://auth.example.com/tenant2/authorize",
  "token_endpoint": "https://auth.example.com/tenant2/token",
  "response_types_supported": [
    "code"
  ],
  "grant_types_supported": [
    "authorization_code",
    "refresh_token"
  ],
  "token_endpoint_auth_methods_supported": [
    "none",
    "client_secret_basic",
    "client_secret_post",
    "private_key_jwt"
  ],
  "token_endpoint_auth_signing_alg_values_supported": [
    "ES256"
  ],
  "code_challenge_methods_supported": [
    "S256"
  ],
  "scopes_supported": [
    "notes:read",
    "notes:write",
    "reports:read",
    "offline_access"
  ],
  "authorization_response_iss_parameter_supported": true,
  "client_id_metadata_document_supported": true,
  "registration_endpoint": "https://auth.example.com/tenant2/register"
}
```

## 4. Gửi yêu cầu phân quyền để người dùng đăng nhập và chấp thuận

```http
GET /tenant2/authorize?response_type=code
    &client_id=https://client.example.com/oauth/client-metadata.json
    &redirect_uri=http://127.0.0.1:33418/callback
    &scope=notes:read
    &state={{state_1}}
    &code_challenge={{code_challenge_1}}
    &code_challenge_method=S256
    &resource=https://mcp.example.com/notes HTTP/1.1
Host: auth.example.com
X-Fixture-User: alice
```

```http
HTTP/1.1 302 Found
Location: http://127.0.0.1:33418/callback?code=code-1&state={{state_1}}&iss=https://auth.example.com/tenant2
```

## 5. Máy chủ phân quyền tải tài liệu siêu dữ liệu định danh client (CIMD)

```http
GET /oauth/client-metadata.json HTTP/1.1
Host: client.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "client_id": "https://client.example.com/oauth/client-metadata.json",
  "client_name": "Notes Desktop (CIMD)",
  "redirect_uris": [
    "http://127.0.0.1:33418/callback"
  ],
  "grant_types": [
    "authorization_code",
    "refresh_token"
  ],
  "response_types": [
    "code"
  ],
  "token_endpoint_auth_method": "none"
}
```

## 6. Đổi mã ủy quyền lấy token

```http
POST /tenant2/token HTTP/1.1
Host: auth.example.com
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code
&code=code-1
&redirect_uri=http://127.0.0.1:33418/callback
&code_verifier={{code_verifier_1}}
&client_id=https://client.example.com/oauth/client-metadata.json
&resource=https://mcp.example.com/notes
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store

{
  "access_token": "{{access_token_1}}",
  "token_type": "Bearer",
  "expires_in": 600,
  "scope": "notes:read"
}
```

## 7. Máy chủ phân quyền tải tài liệu siêu dữ liệu định danh client (CIMD)

```http
GET /oauth/client-metadata.json HTTP/1.1
Host: client.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "client_id": "https://client.example.com/oauth/client-metadata.json",
  "client_name": "Notes Desktop (CIMD)",
  "redirect_uris": [
    "http://127.0.0.1:33418/callback"
  ],
  "grant_types": [
    "authorization_code",
    "refresh_token"
  ],
  "response_types": [
    "code"
  ],
  "token_endpoint_auth_method": "none"
}
```

## 8. Gọi `list_my_notes` bằng access token

```http
POST /notes HTTP/1.1
Host: mcp.example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: list_my_notes
Authorization: Bearer {{access_token_1}}

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "list_my_notes",
    "arguments": {},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "enterprise-auth-lab",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "list_my_notes ran for 00u-alice via https://client.example.com/oauth/client-metadata.json"
      }
    ],
    "structuredContent": {
      "tool": "list_my_notes",
      "acting_for": "00u-alice",
      "via_client": "https://client.example.com/oauth/client-metadata.json",
      "audience": "https://mcp.example.com/notes"
    }
  }
}
```

Client thứ hai không có CIMD nên chuyển sang cách đăng ký động cũ. Do client bỏ qua `application_type`, OpenID Connect mặc định coi đây là ứng dụng `web`. Ứng dụng web không được dùng URI chuyển hướng về địa chỉ loopback.

## 9. Gọi `list_my_notes` khi chưa có token

```http
POST /notes HTTP/1.1
Host: mcp.example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: list_my_notes

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "list_my_notes",
    "arguments": {},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "enterprise-auth-lab",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer scope="notes:read", resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource/notes"
```

## 10. Lấy siêu dữ liệu của tài nguyên được bảo vệ (RFC 9728)

```http
GET /.well-known/oauth-protected-resource/notes HTTP/1.1
Host: mcp.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "resource": "https://mcp.example.com/notes",
  "authorization_servers": [
    "https://auth.example.com/tenant2"
  ],
  "scopes_supported": [
    "notes:read",
    "notes:write"
  ],
  "bearer_methods_supported": [
    "header"
  ]
}
```

## 11. Tìm siêu dữ liệu của máy chủ phân quyền theo thứ tự quy định trong SEP-2351

```http
GET /.well-known/oauth-authorization-server/tenant2 HTTP/1.1
Host: auth.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "issuer": "https://auth.example.com/tenant2",
  "authorization_endpoint": "https://auth.example.com/tenant2/authorize",
  "token_endpoint": "https://auth.example.com/tenant2/token",
  "response_types_supported": [
    "code"
  ],
  "grant_types_supported": [
    "authorization_code",
    "refresh_token"
  ],
  "token_endpoint_auth_methods_supported": [
    "none",
    "client_secret_basic",
    "client_secret_post",
    "private_key_jwt"
  ],
  "token_endpoint_auth_signing_alg_values_supported": [
    "ES256"
  ],
  "code_challenge_methods_supported": [
    "S256"
  ],
  "scopes_supported": [
    "notes:read",
    "notes:write",
    "reports:read",
    "offline_access"
  ],
  "authorization_response_iss_parameter_supported": true,
  "client_id_metadata_document_supported": true,
  "registration_endpoint": "https://auth.example.com/tenant2/register"
}
```

## 12. Đăng ký client động (đã được khuyến cáo ngừng sử dụng)

```http
POST /tenant2/register HTTP/1.1
Host: auth.example.com
Content-Type: application/json

{
  "client_name": "Notes Desktop",
  "redirect_uris": [
    "http://127.0.0.1:33418/callback"
  ],
  "grant_types": [
    "authorization_code",
    "refresh_token"
  ],
  "response_types": [
    "code"
  ],
  "token_endpoint_auth_method": "none"
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": "invalid_redirect_uri",
  "error_description": "http://127.0.0.1:33418/callback isn't allowed for application_type web; native apps register as native"
}
```

Client thứ ba đặt `application_type` thành `native` để dùng URI chuyển hướng về địa chỉ loopback.

## 13. Gọi `list_my_notes` khi chưa có token

```http
POST /notes HTTP/1.1
Host: mcp.example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: list_my_notes

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "list_my_notes",
    "arguments": {},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "enterprise-auth-lab",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer scope="notes:read", resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource/notes"
```

## 14. Lấy siêu dữ liệu của tài nguyên được bảo vệ (RFC 9728)

```http
GET /.well-known/oauth-protected-resource/notes HTTP/1.1
Host: mcp.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "resource": "https://mcp.example.com/notes",
  "authorization_servers": [
    "https://auth.example.com/tenant2"
  ],
  "scopes_supported": [
    "notes:read",
    "notes:write"
  ],
  "bearer_methods_supported": [
    "header"
  ]
}
```

## 15. Tìm siêu dữ liệu của máy chủ phân quyền theo thứ tự quy định trong SEP-2351

```http
GET /.well-known/oauth-authorization-server/tenant2 HTTP/1.1
Host: auth.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "issuer": "https://auth.example.com/tenant2",
  "authorization_endpoint": "https://auth.example.com/tenant2/authorize",
  "token_endpoint": "https://auth.example.com/tenant2/token",
  "response_types_supported": [
    "code"
  ],
  "grant_types_supported": [
    "authorization_code",
    "refresh_token"
  ],
  "token_endpoint_auth_methods_supported": [
    "none",
    "client_secret_basic",
    "client_secret_post",
    "private_key_jwt"
  ],
  "token_endpoint_auth_signing_alg_values_supported": [
    "ES256"
  ],
  "code_challenge_methods_supported": [
    "S256"
  ],
  "scopes_supported": [
    "notes:read",
    "notes:write",
    "reports:read",
    "offline_access"
  ],
  "authorization_response_iss_parameter_supported": true,
  "client_id_metadata_document_supported": true,
  "registration_endpoint": "https://auth.example.com/tenant2/register"
}
```

## 16. Đăng ký client động (đã được khuyến cáo ngừng sử dụng)

```http
POST /tenant2/register HTTP/1.1
Host: auth.example.com
Content-Type: application/json

{
  "client_name": "Notes Desktop",
  "redirect_uris": [
    "http://127.0.0.1:33418/callback"
  ],
  "grant_types": [
    "authorization_code",
    "refresh_token"
  ],
  "response_types": [
    "code"
  ],
  "token_endpoint_auth_method": "none",
  "application_type": "native"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "client_id": "tenant2-dcr-1",
  "client_id_issued_at": 1800000000,
  "application_type": "native",
  "redirect_uris": [
    "http://127.0.0.1:33418/callback"
  ],
  "grant_types": [
    "authorization_code",
    "refresh_token"
  ],
  "token_endpoint_auth_method": "none"
}
```

## 17. Gửi yêu cầu phân quyền để người dùng đăng nhập và chấp thuận

```http
GET /tenant2/authorize?response_type=code
    &client_id=tenant2-dcr-1
    &redirect_uri=http://127.0.0.1:33418/callback
    &scope=notes:read
    &state={{state_2}}
    &code_challenge={{code_challenge_2}}
    &code_challenge_method=S256
    &resource=https://mcp.example.com/notes HTTP/1.1
Host: auth.example.com
X-Fixture-User: alice
```

```http
HTTP/1.1 302 Found
Location: http://127.0.0.1:33418/callback?code=code-3&state={{state_2}}&iss=https://auth.example.com/tenant2
```

## 18. Đổi mã ủy quyền lấy token

```http
POST /tenant2/token HTTP/1.1
Host: auth.example.com
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code
&code=code-3
&redirect_uri=http://127.0.0.1:33418/callback
&code_verifier={{code_verifier_2}}
&client_id=tenant2-dcr-1
&resource=https://mcp.example.com/notes
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store

{
  "access_token": "{{access_token_2}}",
  "token_type": "Bearer",
  "expires_in": 600,
  "scope": "notes:read"
}
```

## 19. Gọi `list_my_notes` bằng access token

```http
POST /notes HTTP/1.1
Host: mcp.example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: list_my_notes
Authorization: Bearer {{access_token_2}}

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "list_my_notes",
    "arguments": {},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "enterprise-auth-lab",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "list_my_notes ran for 00u-alice via tenant2-dcr-1"
      }
    ],
    "structuredContent": {
      "tool": "list_my_notes",
      "acting_for": "00u-alice",
      "via_client": "tenant2-dcr-1",
      "audience": "https://mcp.example.com/notes"
    }
  }
}
```

## Nội dung các token sau khi giải mã

Mỗi lần khởi động, môi trường mô phỏng tạo một khóa tạm để ký các token.

| Token | `typ` | `iss` | `sub` | `aud` |
| --- | --- | --- | --- | --- |
| `{{access_token_1}}` | `at+jwt` | `https://auth.example.com/tenant2` | `00u-alice` | `https://mcp.example.com/notes` |
| `{{access_token_2}}` | `at+jwt` | `https://auth.example.com/tenant2` | `00u-alice` | `https://mcp.example.com/notes` |

### `{{access_token_1}}`

Header: `{"alg": "ES256", "kid": "as-teaching-key", "typ": "at+jwt"}`

```json
{
  "iss": "https://auth.example.com/tenant2",
  "sub": "00u-alice",
  "aud": "https://mcp.example.com/notes",
  "client_id": "https://client.example.com/oauth/client-metadata.json",
  "scope": "notes:read",
  "iat": 1800000000,
  "exp": 1800000600,
  "jti": "at-2"
}
```

### `{{access_token_2}}`

Header: `{"alg": "ES256", "kid": "as-teaching-key", "typ": "at+jwt"}`

```json
{
  "iss": "https://auth.example.com/tenant2",
  "sub": "00u-alice",
  "aud": "https://mcp.example.com/notes",
  "client_id": "tenant2-dcr-1",
  "scope": "notes:read",
  "iat": 1800000000,
  "exp": 1800000600,
  "jti": "at-4"
}
```
