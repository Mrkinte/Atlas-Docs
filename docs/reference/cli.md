---
outline: deep
---

# 命令行

Atlas 既是 Web 服务，也提供少量运维命令。命令模式执行完立即退出，不会启动 Web 服务，也不会写入日志文件。

## 用法

```bash
atlas                              # 启动 Web 服务
atlas --user-info                  # 查看账号信息
atlas --reset-password [用户名]    # 重置账号密码
atlas --help                       # 显示帮助
atlas --version                    # 显示版本
```

## 全局选项

| 选项 | 说明 |
| --- | --- |
| `-h, --help` | 显示帮助；可与命令组合查看子命令帮助 |
| `-V, --version` | 显示版本 |
| `--data-dir <路径>` | 指定数据目录，优先级最高 |

`--data-dir` 也支持 `--data-dir=<路径>` 写法。

## 用户命令

### `--user-info`

列出数据库中的账号、数据目录和数据库路径，不修改任何数据。

```bash
atlas --user-info
atlas --user-info --data-dir /var/lib/atlas
```

### `--reset-password`

在交互式终端中重置指定账号的密码。

```bash
atlas --reset-password atlas
atlas --reset-password --user atlas
atlas --reset-password
```

- 用户名可以省略，省略时会提示输入。
- 用户名也可以放在 `--reset-password` 后面作为位置参数。
- 密码要求：至少 8 个字符，UTF-8 编码后不超过 72 字节。
- 重置后旧令牌全部失效，需要重新登录。

::: tip 数据目录
如果安装时修改过数据目录，重置密码时也需要通过 `--data-dir` 或 `ATLAS_DATA_DIR` 指向同一目录，否则会操作另一个数据库。
:::

## 服务选项

| 选项 | 说明 |
| --- | --- |
| `--urls <地址>` | 监听地址，默认 `http://localhost:5000` |
| 其他参数 | 原样传递给 ASP.NET Core |

示例：

```bash
atlas --urls "http://0.0.0.0:5000"
```

## 数据目录解析顺序

从高到低：

1. `--data-dir <路径>`
2. 环境变量 `ATLAS_DATA_DIR`
3. 配置项 `Atlas:DataDirectory`（`appsettings.json` 或 `Atlas__DataDirectory`）
4. 程序所在目录

## 退出码

| 退出码 | 含义 |
| --- | --- |
| `0` | 成功 |
| `1` | 执行失败 |
| `2` | 参数错误 |

参数错误时会在 stderr 输出错误原因，并提示使用 `atlas --help`。

## 常用示例

查看当前数据目录中的账号：

```bash
atlas --user-info
```

指定数据目录重置密码：

```bash
atlas --data-dir /vol1/@appdata/atlas-fnos --reset-password atlas
```

查看某个子命令的帮助：

```bash
atlas --reset-password --help
```
