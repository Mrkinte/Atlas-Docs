---
outline: deep
---

# 忘记密码

如果忘记了密码，可以通过命令行重置；如果连用户名也忘记了，可以先查看账号信息。

::: tip 交互式终端
`--reset-password` 需要在交互式终端中输入新密码。通过 `docker exec`、计划任务或非交互式脚本调用时可能无法输入，请改用 SSH 等交互式方式。
:::

## 飞牛

使用 `ssh` 登录飞牛系统，进入软件安装路径，默认 `/vol1/@appcenter/atlas-fnos/server`，执行：

```bash
cd /vol1/@appcenter/atlas-fnos/server
./atlas --data-dir /vol1/@appdata/atlas-fnos --reset-password atlas
```

其中：

- `/vol1/@appdata/atlas-fnos` 是飞牛应用的数据目录。
- `atlas` 是要重置的用户名。

## Debian & Ubuntu

使用 `ssh` 登录 Linux 系统。

如果安装后没有修改过数据目录：

```bash
/opt/atlas/atlas --reset-password atlas
```

如果修改过数据目录：

```bash
/opt/atlas/atlas --data-dir <数据目录> --reset-password <用户名>
```

例如：

```bash
sudo /opt/atlas/atlas --data-dir /var/lib/atlas --reset-password atlas
```

## Windows

打开命令提示符或 PowerShell，进入 Atlas 安装目录（默认 `%LOCALAPPDATA%\Programs\Atlas`）：

```powershell
cd "$env:LOCALAPPDATA\Programs\Atlas"
.\atlas.exe --data-dir "$env:LOCALAPPDATA\Atlas" --reset-password atlas
```

如果安装时修改过数据目录，请把 `--data-dir` 换成实际路径。

## 重置后

- 使用新密码重新登录。
- 旧令牌全部失效，其他设备需要重新登录。
- 建议同时检查用户名是否需要修改。

## 忘记用户名

使用 `--user-info` 查看数据库中的账号、数据目录和数据库路径：

```bash
atlas --user-info
```

如果在非默认数据目录：

```bash
atlas --data-dir <数据目录> --user-info
```

输出类似：

```text
数据目录: /var/lib/atlas
数据库:   /var/lib/atlas/atlas.db
账号:     atlas
```

## 密码要求

新密码至少 8 个字符，UTF-8 编码后不超过 72 字节。重置时同样受此限制。

## 还是无法重置？

1. 确认 `--data-dir` 指向的是实际数据库所在目录，可以先用 `--user-info` 验证。
2. 确认当前用户对数据目录有读写权限。
3. 确认执行的是正确版本的 `atlas` 可执行文件。
4. 查看启动日志或控制台输出中的错误信息。

更多命令行说明见 [命令行](/docs/reference/cli)。
