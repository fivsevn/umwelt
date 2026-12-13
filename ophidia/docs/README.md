# 体温调节开发说明

[运行与目录](../README.md) · [测试说明](../tests/README.md) · [素材署名与许可](../assets/CREDITS.txt)

## 三篇故事

从选票页进入 `railway-case/`。三张票分别加载 `voyages/ferry.mjs`、`voyages/railway.mjs` 和 `voyages/night.mjs`。每篇从 `opening` 开始，场景以 `next`、`choices`、`look` 或 `end` 收尾。画面默认取 `view`，可用 `shots` 按对白下标切换特写。搜查时只显示 `look.view`，点击区域用画面百分比定位。每个结局都有独立的 `codas` 文本。

英文和日文版以场景为单位，按先对白后选项的顺序与中文对应。更动行数时同步调整两份译文、镜头下标及存档。运行 `node --test ophidia/tests/*.test.mjs` 可检查路径、译文和图像。下文的旧故事结构适用于 `?demo=1`。

## 演示故事数据

`stories.mjs` 登记 `ferry`、`railway`、`red-eye`。渡轮对白在 `ferry-story.mjs`，车厢与夜航在 `new-stories.mjs`；`story-helpers.mjs` 提供三语行与选项的构造函数。

每个故事的 `opening` 是初始队列。`resolveChoice(value, decisions)` 接收当前选择及包含它的选择数组，返回后续队列。每篇三次二选一，共八条可结束路线。新增或修改文字须覆盖 `zh`、`en`、`ja`，保持重复游玩不污染原始数据。

对白的 `shot` 指定 `main` / `close`，`gesture` 指定 `normal` / `curious` / `away`；省略字段时延续当前镜头或动作。`pose` 是叙事标记，由 `stories.mjs` 在蛇回应或明确场景节拍处转换为实际动作，不让每句人类发言都触发转头。

## 运行资源

`visuals.mjs` 明确登记每个故事的两机位、三姿态及入口票图路径，并提供发布版本标记。资源路径相对 `ophidia/`；场景图片位于 `assets/stories/`，票图位于 `assets/tickets/`。

每篇加载六张不同的完整场景图片，尺寸均为 360×640。页面维持 9:16 和像素边缘，直接切换图片，不用网页旋转、缩放或平移模拟角色动作。票图保留各自尺寸和透明边缘。替换图片时保持资源映射、尺寸与许可记录一致，再检查全部镜头和姿态。

进入故事只等待第一张可见图片，其余五张低优先级预取。若读到尚未就绪的图片，保留上一张画面与上一句对白并暂停推进，图片就绪后一起更新。后台预取失败不会打断当前阅读；实际需要该图片时显示错误，重试从这一句继续并保留已作选择。首帧失败的重试仍从第一句开始。

字体复用仓库根 `assets/fonts/`：中英优先 FusionPixel，日语优先 PixelMplus，许可随共享字体保留。

## 页面状态

无地址片段时进入三张票；`#ferry`、`#railway`、`#red-eye` 从对应故事第一句开始。读完末句再继续后回票。返回票面会清除选择、逐字播放计时器及画面状态，并取消过期的加载结果；加载失败时提供重试和取消。

进度仅保存在当前页面内存，刷新后重新开始。`umwelt-ophidia-language` 只持久化语言，首次可继承 `isopoda-ui-language-v1`。如增加存档，应另行设计兼容规则。

修改后运行[故事与浏览器检查](../tests/README.md)，并实际查看文字断行、像素画面及动作与对白的对应关系。
