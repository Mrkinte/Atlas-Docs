---
outline: deep
---

# Docker

Docker 卡片通过 Docker Engine API 读取容器与镜像信息，并展示简单的资源用量。

## 启用

1. 进入「设置 → 主机 → Docker」。
2. 打开「启用 Docker 状态」。
3. 如有需要，填写 Socket 路径；留空使用平台默认值。
4. 在首页添加 Docker 卡片。

## Socket 路径

| 平台 | 默认值 |
| --- | --- |
| Linux | `unix:///var/run/docker.sock` |
| Windows | `npipe:////./pipe/docker_engine` |

支持的写法：

- `unix:///var/run/docker.sock`
- `npipe:////./pipe/docker_engine`
- `tcp://127.0.0.1:2375`（会自动转换为 `http://`）
- `http://127.0.0.1:2375` / `https://...`
- 以 `/` 开头的 Unix Socket 路径，例如 `/var/run/docker.sock`

配置优先级：

1. 「设置 → 主机 → Docker → Socket 路径」
2. 配置项 `Docker:Endpoint`
3. 环境变量 `DOCKER_HOST`
4. 平台默认值

## 展示内容

- 容器总数、运行中、暂停、已停止数量。
- 镜像数量。
- Docker 引擎报告的 CPU / 内存用量。
- 容器列表：ID、名称、镜像、状态、状态描述。

匿名访客只拿到聚合数字，容器详情需要登录后才会下发。演示站点使用固定假数据。

## 权限

Atlas 需要能访问 Docker Socket：

- Linux 上运行 Atlas 的用户必须在 `docker` 组中，或使用有权限的 Socket 路径。
- Windows 上使用命名管道，需要当前用户能访问 Docker Desktop / Docker Engine 的管道。
- 远程 Docker 需要显式配置 `tcp://` 或 `http(s)://` 地址，并自行保证网络与认证安全。

如果权限不足，卡片会显示不可用，日志中会记录读取失败的原因。

## 缓存与超时

- 读取结果缓存 5 秒，避免首页和多个客户端频繁请求 Docker。
- 单次请求超时 5 秒。
- Docker 不可用时不会阻塞首页其他卡片。

## 相关接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/docker/status` | 匿名 | 返回 Docker 聚合状态；容器详情按登录态裁剪 |

## 常见问题

**卡片一直显示不可用？**

1. 确认「启用 Docker 状态」已打开。
2. 在主机上执行 `docker ps` 验证当前用户能否访问 Docker。
3. 检查 Socket 路径是否正确，特别是通过容器或非默认安装方式运行 Docker 时。
4. 查看数据目录下的 `logs/` 日志。

**修改 Socket 路径后没有生效？**

保存后新的请求会使用新路径，旧路径的 5 秒缓存可能还会短暂生效。
