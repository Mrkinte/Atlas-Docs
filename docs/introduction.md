---
outline: deep
---

# 介绍

Atlas 是一款简单、易用的个人 NAS 导航页：把首页功能拆成一张张卡片，按自己的喜好自由摆放，并内置 Live2D 看板娘、系统状态、Docker、IP 检测等实用组件。

- **前端**：`Vue 3` + `Vite` + `Naive UI`，桌面端与移动端分别维护布局。
- **后端**：ASP.NET Core `Minimal API`，以 `AOT` 模式发布，体积和内存占用都更小。
- **数据**：`SQLite` 单文件数据库，与上传文件、日志一起放在可写的数据目录中，方便迁移和备份。

![Atlas 首页（深色）](/images/docs/introduction/sample-dark.png)

## 核心能力

### 卡片式首页

首页上的每一项功能都是一张卡片：欢迎语、时钟、倒计时、NAS 应用入口、系统状态、Docker、IP 信息、Markdown、图片轮播、搜索等。卡片可以拖动、缩放、复制、删除，也可以只对登录用户展示。

![首页卡片](/images/docs/introduction/sample.png)

### 分组与双端布局

- 支持多个卡片分组，分组可重命名、折叠、排序和删除，卡片能在分组之间拖拽。
- 桌面端与移动端各自保存布局，互不影响。
- 编辑模式下可直接切换「编辑移动端 / 编辑桌面端」预览效果。

![编辑布局](/images/docs/introduction/edit-sample.png)

### 内置组件

| 组件 | 说明 |
| --- | --- |
| Live2D 看板娘 | 可交互、播放语音、接管通知弹窗，支持上传自己的模型 |
| 系统状态 | CPU、内存、磁盘、负载、进程内存、运行时长，按 WebSocket 实时推送 |
| Docker | 容器数量、运行状态与资源用量 |
| IP 检测 | 公网 IPv4/IPv6、归属地、运营商与延迟 |
| 搜索卡片 | Bing、百度、Google、GitHub 快捷搜索 |
| 服务可达性探测 | 自动检测 NAS 应用卡片是否在线并显示延迟 |

### 设置与运维

- 站点标题、副标题、页脚、图标、主题色、背景图等外观配置。
- HTTPS 一键开关，支持上传证书或生成自签名证书。
- 备份与恢复：卡片、站点设置、图库、Live2D 配置可分别导出与恢复。
- 内置更新检查、运行状态与内容统计。

![设置页](/images/docs/introduction/settings-sample.png)

### 浏览器扩展

配套的 Chrome / Firefox 扩展可以把当前网页或整个书签目录快速保存为 Atlas 卡片，支持选择目标分组、跳过重复地址、自动抓取网站图标。

## 技术架构

| 层 | 技术 |
| --- | --- |
| 前端 | Vue 3、TypeScript、Vite、Naive UI、grid-layout-plus、oh-my-live2d、openapi-fetch |
| 后端 | .NET 10、ASP.NET Core Minimal API、JWT（HttpOnly Cookie）、BCrypt |
| 数据 | FreeSql + SQLite |
| 扩展 | WebExtension Manifest V3、Vue 3、webextension-polyfill |
| 发布 | 单文件 AOT，支持 Linux x64/arm64 与 Windows x64 |

## 演示站点

- [Atlas Demo](https://atlas.mrkinte.dpdns.org)（服务器在国外，访问速度可能受限）

::: tip 提示
演示站点已默认登录，但所做的任何修改都不会写入后端，刷新后失效。
:::

## 文档导航

- 第一次部署：从 [快速开始](/docs/quick-start) 开始。
- 想了解首页怎么用：[首页与布局](/docs/features/home)、[卡片](/docs/features/cards)。
- 配置站点：[站点设置](/docs/features/settings)。
- 使用看板娘：[Live2D](/docs/live2d)。
- 排查问题：[常见问题](/docs/faq)、[忘记密码](/docs/forgot-password)。
