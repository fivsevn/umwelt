# Thermoregulation / 体温调节

预渲染图片叙事游戏，桌面程序名为 **OPHIDIA.EXE**。当前有渡轮、车厢、夜航三个占位故事，支持中文、英文和日文；对白与分支尚未定稿。

[维护总入口](../MAINTENANCE.md) · [共用规则](../docs/structure.md) · [开发说明](docs/README.md) · [测试说明](tests/README.md)

## 名称与标识

| 项目 | 名称 |
| --- | --- |
| 中文 | 体温调节 |
| English | Thermoregulation |
| 日本語 | 体温調節 |
| 桌面文件名 | `OPHIDIA.EXE` |
| 仓库目录 | `ophidia/` |

遵循[游戏名称规则](../docs/naming.md)，可读标题随语言切换。

## 游戏入口

[打开体温调节](https://umwelt.fivsevn.com/ophidia/)。选择一张票直接开始对应故事，读完末句后继续即返回选票。游戏内「⋯」提供语言、重来、返回选票和主页。

## 本地运行

从仓库根目录运行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8765/ophidia/](http://127.0.0.1:8765/ophidia/)。

## 目录与文档

| 位置 | 内容 |
| --- | --- |
| `index.html`、`game.js`、`style.css` | 页面、播放器与交互 |
| `stories.mjs`、`ferry-story.mjs`、`new-stories.mjs`、`story-helpers.mjs` | 故事登记、三语对白与分支 |
| `visuals.mjs`、`assets/` | 两机位、三姿态的运行图片及三张入口票；[素材署名与许可](assets/CREDITS.txt) |
| `docs/README.md` | [代码、内容与资源契约](docs/README.md) |
| `tests/` | [检查命令与覆盖范围](tests/README.md) |

## 内容维护

对白、分支和界面文字同步维护 `zh`、`en`、`ja`。每篇有三次二选一；修改后检查全部路线、镜头与动作。数据接口和运行资源要求见[开发说明](docs/README.md)。

仓库保留游戏代码、运行图片、测试与必要许可；制作原稿和过程记录只在仓库外本地保存。

## 检查

在仓库根运行 `node --test ophidia/tests/stories.test.mjs` 检查故事，运行 `node tools/check-all.mjs` 检查共享结构。浏览器试玩与发布入口检查见[测试说明](tests/README.md)。
