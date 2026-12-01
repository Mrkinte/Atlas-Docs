---
outline: deep
---

# 部署与运维

本文汇总 Atlas 的数据目录、监听地址、反向代理、日志、升级和日常运维要点。

## 数据目录

数据库、上传文件、证书和日志都放在同一个可写数据目录下。解析优先级从高到低：

1. 命令行 `--data-dir <路径>`
2. 环境变量 `ATLAS_DATA_DIR`
3. 配置项 `Atlas:DataDirectory`（`appsettings.json` 或环境变量 `Atlas__DataDirectory`）
4. 程序所在目录（ContentRoot）

相对路径会基于 ContentRoot 转为绝对路径，避免换个工作目录启动就变成另一份数据。

目录结构：

```text
<数据目录>/
├── atlas.db              # SQLite 数据库
├── logs/                 # 按天切割的日志，保留 7 天
├── certs/                # HTTPS 配置与证书
└── uploads/
    ├── images/           # 背景图、轮播图等图片
    ├── icons/            # 站点图标、服务卡片图标
    └── live2d/           # 上传的 Live2D 模型
```

启动时会创建目录并探测写权限，权限不足会直接失败并指出具体路径，避免拖到首次上传才报错。

::: warning 迁移
迁移服务器时，停止 Atlas 后整体拷贝数据目录即可。也可以在「设置 → 备份」导出 ZIP，但备份不包含账号密码和 HTTPS 证书。
:::

## 监听地址

- 未显式配置时只监听 `http://localhost:5000`，局域网无法访问。
- 修改方式：
  - 启动参数：`atlas --urls http://0.0.0.0:5000`
  - 环境变量：`ASPNETCORE_URLS=http://0.0.0.0:5000`

各安装方式的默认行为：

| 安装方式 | 默认监听 |
| --- | --- |
| 飞牛 fnOS | `http://0.0.0.0:<应用端口>`，由启动脚本传入 |
| Debian / Ubuntu | `http://localhost:5000`，systemd 未传入 `--urls` |
| Windows | `http://127.0.0.1:<端口>`，由启动器传入 |

Debian / Ubuntu 需要局域网访问时，添加 systemd 覆盖配置：

```bash
sudo systemctl edit atlas.service
```

```ini
[Service]
Environment=ASPNETCORE_URLS=http://0.0.0.0:5000
```

然后执行 `sudo systemctl restart atlas.service`。Windows 可以关闭托盘中的 Atlas，手动用 `--urls http://0.0.0.0:5000` 启动，或修改启动器脚本。

HTTPS 端口在「设置 → HTTPS」中配置，默认 `5443`，修改后需要重启。

## 反向代理

Atlas 会读取 `X-Forwarded-For`、`X-Forwarded-Proto` 和 `X-Forwarded-Host`，用于还原真实客户端 IP、协议和主机。默认只信任本机代理。

### Nginx

```nginx
server {
    listen 80;
    server_name atlas.example.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
    }

    location /api/system-status/ws {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 3600s;
    }
}
```

### Caddy

```text
atlas.example.com {
    reverse_proxy 127.0.0.1:5000
}
```

Caddy 默认支持 WebSocket 升级。使用 HTTPS 时，Caddy 会自动处理证书。

### 子路径部署

Atlas 前端默认按站点根路径构建。如果需要在反向代理的子路径下访问（例如 `https://example.com/atlas/`），需要同步处理静态资源和 API 前缀，建议优先使用独立域名或子域名部署。

## 日志

- 日志文件位于 `<数据目录>/logs/`，按天切割，保留 7 天。
- 控制台同时输出日志，默认带时间戳。
- `/api` 请求会记录方法、路径、状态码和耗时；`/api/health` 不记录，避免探活刷屏。
- 命令行模式（`--user-info`、`--reset-password`）不写文件日志，stdout 只输出结果。

## 健康检查

```bash
curl -fsS http://127.0.0.1:5000/api/health
```

- 数据库可读时返回 `200`，正文 `ok`。
- 数据库异常时返回 `503`，正文 `unavailable`。

适合用于反向代理、容器编排和监控探活。

## 升级

1. 升级前导出备份。
2. 停止 Atlas。
3. 安装新版本安装包，或替换程序文件。
4. 启动 Atlas，确认数据目录未被改变。
5. 打开设置检查版本、卡片和配置。

数据库表结构会在启动时增量同步，破坏性变更由版本化迁移处理。升级不会删除数据目录中的文件。

## 演示模式

用于公开演示站点：

- 配置 `Atlas:Demo` 或环境变量 `ATLAS_DEMO=1` 开启。
- 只创建演示账号，不创建默认管理员。
- 写入请求会被拦截，修改不会落库。
- 系统状态、Docker、IP 等接口返回固定的演示数据。
- 前端会隐藏退出登录等无意义入口。

演示模式不适合正式使用。

## 安全清单

- [ ] 修改默认密码
- [ ] 按需启用 HTTPS
- [ ] 不要把 Atlas 直接暴露在公网而不加认证或访问控制
- [ ] 不要把 Docker Socket 暴露给不可信网络
- [ ] 定期导出备份
- [ ] 检查反向代理是否正确传递真实 IP 与协议
- [ ] 关注更新提示，及时升级

## 常见运维问题

**启动即失败，提示数据目录不可写？**

检查目录权限，或使用 `--data-dir` / `ATLAS_DATA_DIR` 指定其他目录。

**局域网无法访问？**

确认启动参数或环境变量中配置了 `--urls http://0.0.0.0:5000`，并检查防火墙。

**系统状态不更新？**

检查反向代理是否支持 WebSocket，以及 Origin 是否同源。详见 [系统状态](/docs/features/system-status)。

**Docker 卡片不可用？**

检查运行用户是否有 Docker Socket 权限，详见 [Docker](/docs/features/docker)。
