---
outline: deep
---

# API 概览

Atlas 的 Web 前端与浏览器扩展都通过 `/api` 下的 HTTP 接口访问后端。本文列出主要端点，便于脚本调用或排查问题。

## 约定

- 所有接口以 `/api` 开头，请求与响应均为 JSON（上传、备份、导出除外）。
- 认证使用 HttpOnly Cookie：登录后浏览器会自动携带 `atlas_token`，前端无需手动加请求头。
- 未显式标注的端点默认要求登录；匿名端点会在下表中标注。
- 错误统一使用 `ProblemDetails` 格式：

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "Bad Request",
  "status": 400,
  "detail": "具体原因"
}
```

常见状态码：

| 状态码 | 含义 |
| --- | --- |
| `400` | 参数不合法 |
| `401` | 未登录或令牌失效 |
| `403` | 无权限 |
| `404` | 资源不存在 |
| `409` | 冲突（例如用户名已被占用） |
| `429` | 触发限流或账号锁定 |
| `502` | 上游依赖不可用（IP 查询、更新检查） |

## 认证

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | 匿名 | 登录，写入访问令牌与刷新令牌 Cookie |
| `POST` | `/api/auth/refresh` | 匿名 | 使用刷新令牌轮换访问令牌 |
| `POST` | `/api/auth/logout` | 匿名 | 吊销当前访问令牌与刷新令牌 |
| `GET` | `/api/auth/status` | 匿名 | 查询登录状态，未登录也返回 200 |
| `POST` | `/api/auth/reset-password` | 登录 | 修改密码，需要旧密码 |
| `POST` | `/api/auth/change-username` | 登录 | 修改用户名，需要当前密码 |
| `POST` | `/api/auth/extension/login` | 匿名 | 扩展登录，返回访问令牌与刷新令牌 |
| `POST` | `/api/auth/extension/refresh` | 匿名 | 扩展刷新令牌 |
| `POST` | `/api/auth/extension/logout` | 匿名 | 扩展登出，幂等 |

登录示例：

```bash
curl -c cookies.txt -X POST http://127.0.0.1:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"atlas","password":"atlas@admin","rememberMe":true}'
```

## 卡片与分组

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/cards` | 匿名 | 卡片列表；匿名只返回公开卡片 |
| `POST` | `/api/cards` | 登录 | 新建卡片 |
| `PUT` | `/api/cards/{cardId}` | 登录 | 更新卡片 |
| `DELETE` | `/api/cards/{cardId}` | 登录 | 删除单张卡片 |
| `DELETE` | `/api/cards` | 登录 | 删除全部卡片 |
| `GET` | `/api/card-groups` | 匿名 | 分组列表 |
| `POST` | `/api/card-groups` | 登录 | 新建分组 |
| `PUT` | `/api/card-groups/{groupId}` | 登录 | 更新分组 |
| `DELETE` | `/api/card-groups/{groupId}` | 登录 | 删除分组；最后一个分组不能删 |
| `DELETE` | `/api/card-groups` | 登录 | 删除全部分组 |

卡片主要字段：

```json
{
  "uuid": "卡片 ID",
  "smX": 0, "smY": 0, "smWidth": 4, "smHeight": 2,
  "lgX": 0, "lgY": 0, "lgWidth": 4, "lgHeight": 2,
  "minWidth": 2, "minHeight": 1,
  "isVisible": true,
  "mobileVisible": true,
  "type": "ServiceCard",
  "groupUuid": "分组 ID",
  "data": {}
}
```

`type` 对应前端卡片插件名，`data` 是卡片自己的配置。

## 图片与图标

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/images?kind=image|icon` | 登录 | 列出图片或图标 |
| `POST` | `/api/images?kind=image|icon` | 登录 | 上传文件（multipart） |
| `POST` | `/api/images/favicon` | 登录 | 抓取指定网址的站点图标并保存 |
| `DELETE` | `/api/images/{imageId}` | 登录 | 删除图片 |

上传限制：10 MB，支持 `jpg / jpeg / png / gif / webp / bmp`。

## 站点设置

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/settings` | 匿名 | 获取站点设置；匿名会隐藏白名单与 Docker Socket |
| `PUT` | `/api/settings` | 登录 | 保存站点设置 |

## Live2D

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/live2d/models` | 登录 | 模型列表 |
| `POST` | `/api/live2d/models` | 登录 | 上传 ZIP 模型（multipart，可选 `name`） |
| `DELETE` | `/api/live2d/models/{id}` | 登录 | 删除模型及相关配置 |
| `GET` | `/api/live2d/config?modelPath=...` | 匿名 | 获取模型行为配置 |
| `PUT` | `/api/live2d/config` | 登录 | 保存模型行为配置 |

上传限制：ZIP 不超过 100 MB，解压后不超过 200 MB。

## 备份

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/backup/export?sections=cards,settings,...` | 登录 | 导出 ZIP |
| `POST` | `/api/backup/inspect` | 登录 | 解析备份内容（multipart） |
| `POST` | `/api/backup/restore?sections=...` | 登录 | 恢复所选内容（multipart） |

`sections` 可选：`cards`、`settings`、`images`、`live2d`，留空表示全部。

## 系统状态

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/system-status/hardware` | 登录 | 当前硬件 ID 与名称 |
| `GET` | `/api/system-status/ws` | 匿名 | WebSocket 状态推送 |

## 关于与更新

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/about` | 登录 | 版本、运行时长、数据库大小、内存与内容统计 |
| `GET` | `/api/update/check?refresh=true` | 登录 | 检查 GitHub 最新 Release |

## 其他

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/ip?refresh=true` | 匿名 | 公网 IP、归属地、运营商、延迟；匿名会打码 |
| `GET` | `/api/docker/status` | 匿名 | Docker 聚合状态；容器详情需要登录 |
| `GET` | `/api/demo` | 匿名 | 是否开启演示模式 |
| `POST` | `/api/demo/session` | 匿名 | 创建演示会话 |
| `GET` | `/api/https` | 登录 | HTTPS 配置与证书信息 |
| `PUT` | `/api/https` | 登录 | 保存启用状态与端口 |
| `POST` | `/api/https/certificate` | 登录 | 上传证书 |
| `POST` | `/api/https/self-signed` | 登录 | 生成自签名证书 |
| `GET` | `/api/health` | 匿名 | 健康检查，返回 `ok` 或 `unavailable` |

## 使用建议

- 脚本调用时使用 Cookie 保存登录态，例如 `curl -c/-b`。
- 扩展使用 `/api/auth/extension/*` 获取 Bearer 令牌，不依赖浏览器 Cookie。
- 上传类接口关闭了 ASP.NET Core 的防伪校验，认证 Cookie 为 `SameSite=Lax`，不要把接口暴露给不可信站点跨站调用。
- 大量写操作前先导出备份。
