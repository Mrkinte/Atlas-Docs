---
outline: deep
---

# Live2D

Atlas 的看板娘基于开源项目 `oh-my-live2d` 开发，支持上传自己的 Live2D 模型，并为每个模型单独配置开机动作、待机动作、表情、换装和语音。

::: tip 模型格式
目前只测试了多款 `.moc3` 模型，未对早期版本的 `.moc` 模型进行测试。上传的 ZIP 中需要包含至少一个 `.model3.json`。
:::

::: warning 模型分享
模型分享已迁移至[https://mrkinte.github.io/Live2D-Studio-Docs/docs/models.html](https://mrkinte.github.io/Live2D-Studio-Docs/docs/models.html)，请前往新地址下载。
:::

## 启用看板娘

1. 进入「设置 → 看板娘」。
2. 打开「启用看板娘」。
3. 选择内置模型或上传自己的模型。
4. 点击模型右侧「设置」配置行为。
5. 保存后刷新页面生效。

关闭「启用看板娘」后，首页不再显示看板娘，也不会加载 Live2D 相关代码。

## 上传模型

上传要求：

| 项目 | 限制 |
| --- | --- |
| 文件格式 | `.zip` |
| 压缩包大小 | 不超过 100 MB |
| 解压后大小 | 不超过 200 MB |
| 压缩包内文件数 | 不超过 2000 |
| 模型清单 | 至少包含一个 `.model3.json` |
| 模型名称 | 不超过 64 字符，不能与已有模型重名 |

上传后 Atlas 会：

1. 解压到一个以随机 ID 命名的独立目录。
2. 查找层级最浅的 `.model3.json` 作为模型入口。
3. 如果清单没有声明 `Expressions`，自动把目录中的 `.exp3.json` 登记进去。
4. 记录展示名称、模型相对路径与目录大小。

删除模型时，相关的行为配置会一并清理；如果删除的是当前正在使用的模型，站点会回退到内置模型。

## 模型清单

Atlas 使用一个可选的展示清单来提供更友好的动作名称、台词、分组和换装选项。

- 清单与 `.model3.json` 放在同一目录。
- 文件名为 `<模型文件名>.live2d.json`，例如 `dafeng.model3.json` 对应 `dafeng.live2d.json`。
- 不修改原始模型文件，删除清单后会回到按文件名展示。
- 清单每次加载都会回源，方便调试。
- 清单中的坏条目会被跳过，不影响整份清单。

### 基本结构

```json
{
  "format": "atlas-live2d-manifest",
  "version": 1,
  "name": "模型展示名",
  "defaultDuration": 4000,
  "motions": [],
  "motionGroups": [],
  "expressions": [],
  "wardrobe": [],
  "defaults": {}
}
```

`format` 必须是 `atlas-live2d-manifest`，`version` 当前为 `1`。其余字段均可省略。

### 动作

```json
{
  "motions": [
    {
      "id": "home",
      "name": "回家",
      "group": "Idle",
      "file": "motions/home.motion3.json",
      "text": "欢迎回来～",
      "duration": 5000
    }
  ]
}
```

| 字段 | 说明 |
| --- | --- |
| `id` | 唯一标识，最长 64 字符 |
| `name` | 展示名称，最长 128 字符，缺省用 `id` |
| `group` | 可选，对应 `model3.json` 中的动作组；缺省时按文件全局查找 |
| `file` | 动作文件相对路径，最长 1024 字符 |
| `text` | 可选，气泡台词，最长 512 字符 |
| `duration` | 可选，台词持续时间（毫秒） |

动作以文件路径保存，避免依赖容易变化的组内下标。

### 动作分组

```json
{
  "motionGroups": [
    {
      "id": "idle",
      "name": "待机",
      "motions": ["home", "idle"]
    }
  ]
}
```

分组名会显示在右键菜单中。分组中的动作 ID 必须存在于 `motions` 中，空分组会被忽略。

### 表情

```json
{
  "expressions": [
    {
      "id": "smile",
      "name": "微笑",
      "runtimeName": "smile"
    }
  ]
}
```

`runtimeName` 对应 `model3.json` 中 `Expressions[].Name`。如果显式声明了空数组，表示隐藏模型自带表情；不声明则回退到运行时表情。

### 换装

```json
{
  "wardrobe": [
    {
      "id": "shoes",
      "name": "鞋子",
      "parameters": ["ParamShoes"],
      "options": [
        {
          "id": "on",
          "name": "穿鞋",
          "values": { "ParamShoes": 1 }
        },
        {
          "id": "off",
          "name": "光脚",
          "values": { "ParamShoes": 0 }
        }
      ]
    }
  ]
}
```

| 字段 | 说明 |
| --- | --- |
| `parameters` | 该组控制的模型参数，至少一个；同一参数只能属于一个组 |
| `options[].values` | 参数 ID 到目标值的映射 |
| `parameter` / `value` | 旧清单格式的单参数写法，仍然兼容 |

同组选项互斥，不同组可以同时生效。

### 默认值

```json
{
  "defaults": {
    "entryMotion": "home",
    "expression": "smile",
    "wardrobe": {
      "shoes": "on"
    }
  }
}
```

站点配置中没有选择时使用这些默认值。`expression` 可以写表情 `id` 或 `runtimeName`。

## 行为配置

每个模型可以单独配置：

| 配置 | 说明 |
| --- | --- |
| 开机执行动作 | 页面加载后执行一次；留空使用清单默认 |
| 待机循环动作 | 其他动作结束后循环播放；点击看板娘或右键操作可打断 |
| 默认表情 | 留空使用清单默认 |
| 换装 | 按清单中的分组选择，留空使用清单默认 |
| 播放语音 | 关闭后不播放动作关联音效，不影响气泡台词 |

保存后需要刷新网页生效。

::: tip 没有展示清单的模型
如果模型没有 `.live2d.json` 清单，Atlas 会直接从 `model3.json` 读取动作和表情，此时只能配置语音开关。
:::

## 舞台操作

看板娘默认显示在页面左下角：

- 直接拖动可以移动位置。
- 鼠标移到看板娘上单击右键打开菜单。
- 菜单中可以切换动作、表情、服装，关闭看板娘，切换边缘吸附，或进入尺寸调整。
- 进入「调整尺寸」后拖动右下角手柄改变大小。
- 位置和尺寸按模型分别保存。

## 编辑模型

如果想要给自己的模型指定开机动作、待机动作、语音、互动、台词，或隐藏背景、烘焙动作，请使用配套工具 [Live2D Studio](/docs/live2d-studio)。

## 常见问题

**上传后提示找不到模型文件？**

确认 ZIP 中包含 `.model3.json`，并且没有把模型多套了一层无用目录导致路径异常。Atlas 会选择层级最浅的模型清单。

**动作或表情列表是空的？**

- 模型可能没有声明 `Expressions`，可以补充清单或 `.exp3.json`。
- 清单格式不合法时会被忽略，浏览器控制台会输出警告。
- 文件名或相对路径不正确时，对应条目会被跳过。

**模型显示不全或位置不对？**

使用右键菜单「调整尺寸」重新调整，并检查是否开启了边缘吸附。

**想恢复默认展示？**

删除模型目录中的 `.live2d.json`，然后删除该模型的行为配置（重新上传模型或重新保存配置即可覆盖）。
