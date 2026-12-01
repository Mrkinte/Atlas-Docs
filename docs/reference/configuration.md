---
outline: deep
---

# 配置项

Atlas 的配置来源包括 `appsettings.json`、环境变量和命令行参数。环境变量优先级高于 `appsettings.json`，命令行参数优先级最高。

## 数据目录

| 配置方式 | 示例 |
| --- | --- |
| 命令行 | `atlas --data-dir /var/lib/atlas` |
| 环境变量 | `ATLAS_DATA_DIR=/var/lib/atlas` |
| 配置项 | `"Atlas": { "DataDirectory": "/var/lib/atlas" }` |
| 环境变量（配置项写法） | `Atlas__DataDirectory=/var/lib/atlas` |

未配置时使用程序所在目录（ContentRoot）。

## 常用配置

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "Atlas": "Data Source=atlas.db"
  },
  "Atlas": {
    "DataDirectory": "",
    "Demo": false,
    "Update": {
      "Repository": "Mrkinte/Atlas"
    }
  },
  "Docker": {
    "Endpoint": ""
  }
}
```

| 配置项 | 说明 |
| --- | --- |
| `ConnectionStrings:Atlas` | SQLite 连接串；相对路径基于数据目录解析，默认 `atlas.db` |
| `Atlas:DataDirectory` | 数据目录 |
| `Atlas:Demo` | 演示模式，`true` / `1` 开启 |
| `Atlas:Update:Repository` | 更新检查使用的 GitHub 仓库，格式 `owner/repo`，默认 `Mrkinte/Atlas` |
| `Docker:Endpoint` | Docker 端点；未配置时读取 `DOCKER_HOST`，再回退平台默认值 |

## 环境变量

| 环境变量 | 说明 |
| --- | --- |
| `ATLAS_DATA_DIR` | 数据目录 |
| `ATLAS_DEMO` | 演示模式，`1` 或 `true` 开启 |
| `ASPNETCORE_URLS` | 监听地址，例如 `http://0.0.0.0:5000` |
| `ASPNETCORE_CONTENTROOT` | 强制指定 ContentRoot，影响 `appsettings.json` 与默认数据目录 |
| `DOCKER_HOST` | Docker 端点 |
| `Atlas__DataDirectory` | 以双下划线写法覆盖 `Atlas:DataDirectory` |

::: tip 单下划线兼容
`ATLAS_DATA_DIR` 和 `ATLAS_DEMO` 是为安装脚本和镜像习惯显式兼容的单下划线写法。.NET 默认只把双下划线映射为配置层级，其他自定义配置请使用 `Section__Key` 形式。
:::

## 数据文件

| 路径 | 说明 |
| --- | --- |
| `<数据目录>/atlas.db` | SQLite 数据库 |
| `<数据目录>/logs/` | 按天切割的日志，保留 7 天 |
| `<数据目录>/certs/https.json` | HTTPS 开关与端口 |
| `<数据目录>/certs/` | 证书与私钥 |
| `<数据目录>/uploads/images/` | 图片（背景图、轮播图等） |
| `<数据目录>/uploads/icons/` | 图标（站点图标、服务卡片图标） |
| `<数据目录>/uploads/live2d/` | Live2D 模型目录 |

## 端口

| 场景 | 默认端口 |
| --- | --- |
| 飞牛 fnOS | `8521` |
| Debian / Ubuntu | `5000` |
| Windows | `5000`（安装时可改） |
| HTTPS | `5443` |

## 限制与缓存

| 项目 | 值 |
| --- | --- |
| 图片/图标上传 | 10 MB |
| Live2D ZIP | 100 MB |
| Live2D 解压后 | 200 MB |
| Live2D 压缩包条目数 | 2000 |
| 备份 ZIP | 512 MB |
| 备份单条目解压 | 50 MB |
| 备份全部解压 | 1 GB |
| 访问令牌 | 30 分钟 |
| 刷新令牌（记住我） | 30 天 |
| 刷新令牌（普通会话） | 2 小时滑动 |
| 登录 IP 限流 | 10 次/分钟 |
| 刷新 IP 限流 | 30 次/分钟 |
| 账号锁定 | 15 分钟内失败 5 次，锁定 15 分钟 |
| 系统状态推送 | 2 秒 |
| 系统状态连接 | 每 IP 6 个，全局 48 个 |
| Docker 缓存 | 5 秒 |
| IP 信息缓存 | 60 秒（手动刷新最小间隔 10 秒） |
| 更新检查缓存 | 30 分钟（手动检查最小间隔 1 分钟） |

## 修改配置

- 修改 `appsettings.json` 后需要重启 Atlas。
- 环境变量在启动时读取，修改后需要重启。
- 站点标题、外观、系统状态开关等运行时配置保存在数据库，通过「设置」页面修改，不需要重启。
- HTTPS 的开关与端口虽然保存在 `certs/https.json`，但监听地址只在启动时绑定，修改后需要重启。
