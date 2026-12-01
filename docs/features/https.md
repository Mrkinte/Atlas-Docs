---
outline: deep
---

# HTTPS

Atlas 内置 HTTPS 支持，可以直接监听 HTTPS 端口，也可以配合反向代理使用。

## 启用方式

1. 进入「设置 → HTTPS」。
2. 打开「启用 HTTPS」。
3. 按需修改端口，默认 `5443`。
4. 上传证书，或点击「生成自签名证书」。
5. 若修改了开关或端口，重启 Atlas 后生效。

启用后：

- HTTP 请求会自动跳转到 HTTPS。
- 下发 HSTS（有效期 365 天），浏览器后续会优先使用 HTTPS。
- 认证 Cookie 只在 HTTPS 下带 `Secure` 标记。
- 未配置证书时会先生成一张自签名证书兜底，保证服务能启动。

::: tip 重启范围
证书上传后立即生效，不需要重启；启用开关和端口属于监听配置，只在启动时绑定，修改后需要重启 Atlas。
:::

## 上传证书

支持两种形式：

| 形式 | 文件 |
| --- | --- |
| PKCS#12 | 单个 `.pfx` / `.p12`，可填写密码 |
| PEM | 证书文件 + 私钥文件（私钥需包含 `PRIVATE KEY` 标记） |

上传成功后页面会显示：

- 证书名称（Subject）。
- 颁发者（Issuer）。
- 有效期至。
- 剩余天数（少于 30 天会提示）。
- 类型（CA 签发 / 自签名）。

如果证书解析失败，错误信息会显示在页面中，原证书保持不变。

## 自签名证书

适合内网临时使用。浏览器仍会提示证书不受信任，需要手动信任，或者改用 CA 签发的证书。

## 存储位置

HTTPS 配置与证书保存在数据目录的 `certs/` 下：

```text
<数据目录>/
└── certs/
    ├── https.json      # 是否启用与端口
    └── ...             # 证书与私钥
```

`https.json` 在写入时先写临时文件再替换，避免中断后留下半截配置。配置缺失或损坏时会回退为「关闭 + 5443」。

## Cookie 行为

Atlas 使用 HttpOnly Cookie 保存访问令牌与刷新令牌：

- HTTPS 下 Cookie 名称是 `atlas_token` / `atlas_refresh`，并带 `Secure`。
- HTTP 下名称变为 `atlas_token_http` / `atlas_refresh_http`，不带 `Secure`。

这样从 HTTPS 切回 HTTP 时，旧的安全 Cookie 不会阻止新 Cookie 写入，避免出现「登录成功但后续请求一直 401」。

## 配合反向代理

如果前面还有 Nginx、Caddy、Traefik 等反向代理，通常有两种做法：

1. **反向代理终止 TLS**：Atlas 只监听 HTTP，由代理提供 HTTPS。此时需要在代理中设置 `X-Forwarded-Proto`，Atlas 才能正确判断协议和 Cookie 的 `Secure`。
2. **Atlas 自己提供 TLS**：代理只做转发，Atlas 监听 HTTPS 端口。注意代理到 Atlas 的连接也应为 HTTPS，或使用回环地址并限制访问。

Atlas 默认只信任本机代理的转发头，跨机部署时需要在反向代理配置中额外处理受信任代理，否则限流、协议判断和同源校验可能不准确。

## 相关接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/https` | 需要登录 | 返回 HTTPS 配置、证书信息与是否需要重启 |
| `PUT` | `/api/https` | 需要登录 | 保存启用状态与端口 |
| `POST` | `/api/https/certificate` | 需要登录 | 上传证书（multipart） |
| `POST` | `/api/https/self-signed` | 需要登录 | 生成自签名证书 |

## 常见问题

**开启 HTTPS 后无法访问？**

- 确认重启了 Atlas。
- 确认防火墙放行了 HTTPS 端口。
- 如果使用自签名证书，浏览器会提示不受信任，需要手动继续访问或信任证书。
- 检查反向代理是否仍然把请求转发到旧的 HTTP 端口。

**登录后立刻又变成未登录？**

通常是从 HTTPS 切回 HTTP 或代理没有传递 `X-Forwarded-Proto` 导致 Cookie 的 `Secure` 判断错误。确认代理头和访问协议一致后重新登录。
