# Thermoregulation / 体温调节

预渲染图片叙事游戏，桌面程序名为 **OPHIDIA.EXE**。渡轮《今日供应沉船》、车厢《两只胳膊肘》和夜航《还没亮的窗》共七个结局。正式篇目前开放中文，英文、日文保留菜单位置。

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

[打开体温调节](https://umwelt.fivsevn.com/ophidia/)。选票后，对话逐字显示。点按可补全当前句，再点继续。对白框右侧的「⋯」可重新开始、返回选票或回主页。对白框收起时直接点画面中的物件。结尾画面转暗，读者可自行返回选票。原短篇演示保留在 [?demo=1](https://umwelt.fivsevn.com/ophidia/?demo=1)。

## 本地运行

从仓库根目录运行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8765/ophidia/](http://127.0.0.1:8765/ophidia/)。

## 目录与文档

| 位置 | 内容 |
| --- | --- |
| `index.html`、`game.js`、`style.css` | 选票、语言及原演示 |
| `stories.mjs`、`ferry-story.mjs`、`new-stories.mjs`、`story-helpers.mjs` | 原短篇演示 |
| `railway-case/`、`voyages/` | 共用阅读器、场景、中文对白、译稿、分支及尾声 |
| `visuals.mjs`、`assets/` | 故事画面、物件特写及三张入口票；[素材署名与许可](assets/CREDITS.txt) |
| `docs/README.md` | [代码、内容与资源契约](docs/README.md) |
| `tests/` | [检查命令与覆盖范围](tests/README.md) |

## 内容维护

正式篇以 `zh` 为准。`en`、`ja` 暂存原译稿，新增行用 `pending` 占位，中文改写过的旧行标为 `source revised`。恢复语言切换前逐行核对。修改后检查全部路线、镜头与动作。数据接口和运行资源要求见[开发说明](docs/README.md)。

仓库保留游戏代码、运行图片、测试与必要许可；制作原稿和过程记录只在仓库外本地保存。

## 检查

在仓库根运行 `node --test ophidia/tests/*.test.mjs` 检查故事，运行 `node tools/check-all.mjs` 检查共享结构。浏览器试玩与发布入口检查见[测试说明](tests/README.md)。
