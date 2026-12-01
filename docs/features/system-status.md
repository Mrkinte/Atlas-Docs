---
outline: deep
---

# 系统状态

系统状态卡片展示 Atlas 所在主机的运行指标，通过 WebSocket 实时推送，不依赖轮询接口。

## 指标

| 指标 | 说明 |
| --- | --- |
| CPU 使用率 | Linux 下读取 `/proc/stat` 的总 CPU 时间差；其他平台退回 Atlas 进程自身的 CPU 占用 |
| 内存 | 总量与已用（Linux 读取 `/proc/meminfo`） |
| 磁盘 | Atlas 程序所在卷的总量与可用空间 |
| 负载 | 1 分钟平均负载（仅 Linux，读取 `/proc/loadavg`） |
| 进程内存 | Atlas 进程工作集与托管堆 |
| 运行时长 | 系统运行时长；Linux 不可用时退回进程运行时长 |

::: tip 平台差异
Windows 上部分指标可能为空：内存、负载、系统运行时长依赖 Linux `/proc`，磁盘与进程信息不受影响。
:::

## 启用

1. 进入「设置 → 主机」。
2. 打开「启用系统状态」。
3. 在首页添加「系统状态」卡片，选择经典、极简、环形或分段样式。
4. 按需配置显示内存、磁盘、负载、进程、运行时长。

关闭「启用系统状态」后，所有已建立的连接会在下一轮推送时收到 `disabled` 消息并断开。

## 匿名访问与白名单

系统状态端点允许匿名连接，但不是所有匿名请求都能看到数据：

- 登录用户可以看到本机完整指标。
- 匿名连接需要本机硬件 ID 位于「允许匿名查看」白名单中。
- 白名单支持 `*`，表示允许所有匿名连接查看聚合指标。
- 匿名连接只会收到 CPU、内存、磁盘等聚合指标，不包含硬件 ID 与真实主机名。
- 不在白名单中的连接会收到 `denied` 消息并断开，原因为 `hardware-not-public`。

「设置 → 主机」中「允许匿名查看本机状态」开关只切换当前硬件是否在白名单中，不会清空其他硬件条目。

::: warning 隐私
公开的系统状态属于匿名可读数据。只应在确认指标不含敏感信息时开启。
:::

## WebSocket 协议

- 地址：`/api/system-status/ws`
- 推送间隔：2 秒
- 连接限制：同一 IP 最多 6 个连接，全局最多 48 个
- Origin 校验：浏览器携带的 `Origin` 必须与当前请求同源；非浏览器客户端不携带 `Origin` 时放行
- 消息格式：

```json
{
  "type": "status",
  "timestamp": "2026-01-01T00:00:00+00:00",
  "devices": [
    {
      "hardwareId": "nas",
      "hardwareName": "nas",
      "cpuUsagePercent": 12.5,
      "memoryTotalBytes": 8589934592,
      "memoryUsedBytes": 3221225472,
      "processWorkingSetBytes": 104857600,
      "managedHeapBytes": 20971520,
      "diskTotalBytes": 1000204886016,
      "diskFreeBytes": 500102443008,
      "loadAverage1m": 0.42,
      "uptimeSeconds": 864000
    }
  ],
  "reason": null
}
```

`type` 取值：

| 类型 | 含义 |
| --- | --- |
| `status` | 正常推送 |
| `denied` | 当前连接无权查看，`reason` 为 `hardware-not-public` |
| `disabled` | 系统状态已在设置中关闭，`reason` 为 `system-status-disabled` |

## 相关接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/system-status/hardware` | 需要登录 | 返回当前硬件 ID 与名称，供设置页展示 |
| `GET` | `/api/system-status/ws` | 匿名 | WebSocket 状态推送 |

## 反向代理

使用 Nginx / Caddy 等反向代理时，需要允许 WebSocket 升级：

```nginx
location /api/system-status/ws {
    proxy_pass http://127.0.0.1:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 3600s;
}
```

如果 Atlas 前面还有一层代理，请确保 `X-Forwarded-For` / `X-Forwarded-Proto` 能正确传递，否则限流和同源校验可能不准确。Atlas 默认只信任本机代理，跨机部署需要额外配置受信任代理。
