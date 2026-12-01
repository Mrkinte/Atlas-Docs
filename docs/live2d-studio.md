---
outline: deep
---

# Live2D Studio

Live2D Studio 是专为 Atlas 开发的 Live2D 模型编辑工具。它用于整理原始模型，并把改动导出为 Atlas 可识别的展示清单。

::: tip 独立文档
查看更多 Live2D Studio 使用技巧，请 **[前往 Live2D Studio 文档](https://mrkinte.github.io/Live2D-Studio-Docs/)** 。
:::

![Live2D Studio](/images/docs/live2d-studio/sample.png)

## 主要能力

- 隐藏 `.moc3` 中的 Part 或 ArtMesh，例如去掉不透明的模型背景。
- 为 `motion3.json` 添加声音和台词。
- 绑定 `HitArea`，实现点击不同部位触发对应动作。
- 修改模型参数并添加绑定，实现表情切换和换装。
- 烘焙多个动作文件，实现连续播放。
- 导出 Atlas 使用的 `.live2d.json` 清单。

具体操作步骤和界面说明请查阅 [Live2D Studio 文档](https://mrkinte.github.io/Live2D-Studio-Docs/)。

## 下载

- [AtomGit](https://atomgit.com/marjin/Live2D-Studio/releases)（国内）
- [GitHub](https://github.com/Mrkinte/Live2D-Studio/releases/latest)

## 在 Atlas 中使用

1. 在 Live2D Studio 中打开模型目录，完成需要的编辑并导出清单。
2. 将清单保存为 `<模型文件名>.live2d.json`，与 `.model3.json` 放在同一目录。
3. 把整个模型目录打成 ZIP。
4. 在 Atlas 的「设置 → 看板娘」中上传 ZIP。
5. 在模型设置中选择开机动作、待机动作、默认表情和换装，保存后刷新页面。

模型上传和展示设置的说明见 [Live2D 看板娘](/docs/live2d)。

## 清单约定

导出的清单格式为：

- `format`: `atlas-live2d-manifest`
- `version`: `1`

清单各字段的含义见 [模型清单](/docs/live2d#模型清单)。

## 说明

- 目前只测试过 `.moc3` 模型，早期 `.moc` 模型未经验证。
- 清单文件名必须是 `<模型文件名>.live2d.json`，否则 Atlas 不会加载。
- 修改清单后需要重新上传模型，或直接在服务器上替换对应文件。
- 模型没有清单时，Atlas 会退回按 `model3.json` 中的动作和表情名称展示。
