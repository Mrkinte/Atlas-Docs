---
outline: deep
---

# 快速开始

这个教程将指导你如何在 `飞牛、Debian、Windows` 等主机上快速部署 Atlas。

## 准备工作

- 系统要求：

| 平台 | 要求 |
| --- | --- |
| 飞牛 fnOS | 支持 x64 / arm64 |
| Debian | Debian 12+ |
| Ubuntu | Ubuntu 22.04+ |
| Windows | Windows 10+（x64） |

- 默认用户名：`atlas`
- 默认密码：`atlas@admin`

::: warning 重要
首次登录后请立即在「设置 → 账户安全」中修改默认密码。默认密码是公开的，任何能访问站点的人都可以尝试登录。
:::

## 飞牛

1. 下载 `.fpk` 安装包，支持 x64 和 arm 架构。
   - [GitHub](https://github.com/Mrkinte/Atlas/releases/latest)
   - [AtomGit](https://atomgit.com/marjin/Atlas/releases)（国内）
2. 进入飞牛系统桌面 → 打开应用中心 → 选择手动安装（左下角）。
3. 安装完成后，按应用中心提示的端口访问，默认端口为 `8521`。

飞牛安装会把数据目录设置为应用数据目录（通常为 `/vol1/@appdata/atlas-fnos`），升级不会覆盖数据。

## Debian & Ubuntu

1. 下载 `.deb` 安装包，支持 x64 和 arm 架构。
   - [GitHub](https://github.com/Mrkinte/Atlas/releases/latest)
   - [AtomGit](https://atomgit.com/marjin/Atlas/releases)（国内）
2. 通过终端进入安装包所在目录，使用 `dpkg -i` 安装（失败时请尝试 `sudo` 或 root）：

```bash
dpkg -i atlas-1.0.0-debian-amd64.deb
```

3. 默认端口为 `5000`，安装后会自动注册并启动 `atlas.service`。

常用命令：

```bash
systemctl enable atlas.service    # 设置开机自启动
systemctl disable atlas.service   # 关闭开机自启动
systemctl start atlas.service     # 启动 atlas
systemctl stop atlas.service      # 停止 atlas
systemctl restart atlas.service   # 重启 atlas
systemctl status atlas.service    # 查看运行状态
```

卸载：

```bash
apt purge atlas         # 卸载 atlas
rm -rf /opt/atlas       # 清除程序与默认数据残留（请先确认不需要保留数据）
```

::: tip 监听地址
deb 安装的服务启动命令是 `/opt/atlas/atlas`，没有额外传入 `--urls`，因此默认只监听 `localhost:5000`，局域网设备无法直接访问。需要局域网访问时，添加 systemd 覆盖配置：

```bash
sudo systemctl edit atlas.service
```

写入：

```ini
[Service]
Environment=ASPNETCORE_URLS=http://0.0.0.0:5000
```

然后执行 `sudo systemctl restart atlas.service`。
:::

::: tip 数据目录
deb 安装的程序位于 `/opt/atlas`，未额外配置时默认数据目录就是程序目录。生产环境建议通过 `ATLAS_DATA_DIR` 或 `--data-dir` 把数据放到独立目录，避免卸载或升级时误删。
:::

## Windows

1. 下载 `.exe` 安装包（仅 x64）。
   - [GitHub](https://github.com/Mrkinte/Atlas/releases/latest)
   - [AtomGit](https://atomgit.com/marjin/Atlas/releases)（国内）
2. 运行安装程序，安装界面可选择服务端口，默认 `5000`。
3. 安装完成后会通过托盘启动器打开浏览器；也可以从开始菜单使用「打开 Atlas」「启动 Atlas」。

- 程序安装目录默认为 `%LOCALAPPDATA%\Programs\Atlas`。
- 数据目录为 `%LOCALAPPDATA%\Atlas`（数据库、上传文件、证书和日志都在这里）。
- 端口保存在注册表 `HKCU\Software\Atlas\Port`，可在安装时修改；安装后修改该值并重启 Atlas 即可。
- 安装时可勾选「登录 Windows 时自动启动 Atlas」。

::: tip 监听地址
Windows 启动器使用 `--urls http://127.0.0.1:<端口>`，默认只允许本机访问。需要局域网访问时，可以关闭托盘中的 Atlas，手动执行：

```powershell
cd "$env:LOCALAPPDATA\Programs\Atlas"
.\atlas.exe --data-dir "$env:LOCALAPPDATA\Atlas" --urls "http://0.0.0.0:5000"
```

或修改启动器脚本中的监听地址。
:::

## 首次使用

1. 浏览器访问 `http://<主机 IP>:<端口>`，使用默认账号登录。
2. 打开右下角菜单 →「编辑布局」，添加第一张卡片。
3. 进入「设置」：
   - 修改密码。
   - 设置网站标题、背景图、主题色。
   - 按需启用系统状态、Docker、Live2D、HTTPS。
   - 导出一份备份。
4. 若需要局域网访问，注意平台差异：飞牛安装包监听 `0.0.0.0`，deb 与 Windows 安装包默认只监听本机回环，需要按上面的「监听地址」说明调整。

## 默认端口一览

| 场景 | 默认端口 |
| --- | --- |
| 飞牛 fnOS | `8521` |
| Debian / Ubuntu | `5000` |
| Windows | `5000`（安装时可改） |
| HTTPS（设置中启用后） | `5443` |

## 下一步

- [首页与布局](/docs/features/home)
- [卡片](/docs/features/cards)
- [站点设置](/docs/features/settings)
- [部署与运维](/docs/guides/deployment)
