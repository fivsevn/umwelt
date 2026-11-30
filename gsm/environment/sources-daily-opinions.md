# 素材-每日讨论

本页保存当前一批真实的守宫、爬宠与栖居交流材料，供论坛更新时选择和改编。定时任务每天北京时间 07:40 开始采集，具体启动时间可能受 GitHub 排队影响；也可从 Actions 手动运行。采集只替换下方“当日素材”区，写入真实采集时间，保留本页规则与来源目录。逐来源的请求结果、取得数量与失败原因见本轮采集输出和 Actions 摘要。

用户可以把真实发言、聊天转写或截图整理后的文字放入当日区；不同材料用 `###` 标题分段，注明实际取得时间，按下述规则去除身份信息。值得长期保留的案例由用户整理到[精选参考](sources-selected-cases.md)，自动采集不修改精选。当前材料轮换更新，历次版本由 Git 保存。

## 自动取材范围

当前采集 10 组来源，使用无需登录的公开接口、论坛页面与 RSS。重点观察守宫与其他爬行动物的活动、住处、探索、休息、感官条件，以及围绕这些事情发生的展示、求助、误认、偏好、抱怨和闲聊。生态资讯提供共同生活条件，个体发言和实际回复提供交流细节；不要求每个来源每轮都出现可用案例。

| 来源 | 主要语言 | 当前入口与取材方向 |
| --- | --- | --- |
| [MorphMarket 爬宠社区](https://community.morphmarket.com/) | 英语为主 | 最新公开讨论；守宫与爬宠的行为、活动和住处交流 |
| [Mastodon Social](https://mastodon.social/) | 多语 | 守宫、具体物种、蜥蜴、爬宠及栖居标签；生活片段和公开接话 |
| [GeckoForums](https://geckoforums.net/) | 英语 | 守宫综合讨论与住处分类；实际使用、发现和困惑 |
| [ReptileForums](https://www.reptileforums.co.uk/) | 英语 | 蜥蜴与栖居分类；环境变化、选择与经验差异 |
| [Mastodon Online](https://mastodon.online/) | 多语 | 守宫、睫角、豹纹守宫和爬宠标签；个体活动与交流 |
| [ChameleonForums](https://www.chameleonforums.com/) | 英语 | 照片与住处分类；攀爬、停留、遮蔽与观察者回应 |
| [Flipping Rocks](https://flipping.rocks/) | 多语 | 守宫、爬宠与两栖爬行学标签；自然观察与栖居变化 |
| [EcoEvo](https://ecoevo.social/) | 多语 | 守宫、爬宠与两栖爬行学标签；生态观察及相关讨论 |
| [Mastodon Science](https://mstdn.science/) | 多语 | 守宫、爬宠与两栖爬行学标签；研究传播和野外见闻 |
| [Reptiles Magazine](https://reptilesmagazine.com/) | 英语 | 出版方 RSS 摘要；爬行动物、栖地与野外观察。摘要没有评论，不当作完整原串 |

具体端点与主题筛选集中维护于 [gecko-sources.js](../tools/engine/gecko-sources.js)，请求、时效及节选限制集中维护于 [collect-gecko-opinions.js](../tools/engine/collect-gecko-opinions.js)。同一条联邦网络原帖即使从多个实例返回，也按原始身份去重。来源被限制、返回错误或没有近期内容时记录实际结果，继续检查其他入口。

## 采集与节选

每轮最多保留 12 段材料，每个来源最多采用 5 段，最多核读 8 个候选原串；每串最多保留 5 条公开回复。主帖最多 1200 字符，单条回复最多 400 字符，全串最多 2200 字符。单次采集最多 96 个请求，约两分钟，同时最多 4 个请求。长度和请求限制只约束取材，不作为论坛发言模板。

主帖必须发表于近七天；论坛列表中的新回复时间不能代替原主帖时间。只保存实际返回且可读的文字：缺少根帖时不拼造原串，图片和视频未读取时明确标记，未知的父回复关系不按楼层邻接补猜。无回复、低信息、复读、跑题和没说完的部分可保留。RSS 只有摘要时标明摘要，不扩写成全文或虚构评论。

采集排除软件同名词、人类限定的工作与工具操作、广告交易、平台推广、临床诊断给药，以及借动物名标识的药片与成分检测报告。动物或栖居标签只是发现入口，仍需核对文字实际谈什么。研究资料中的人类交流案例按各专题的方法使用，不作为每日案例池自动抽取。

本地采集命令为：

```sh
node gsm/tools/engine/collect-gecko-opinions.js
```

需要先检查结果时，用 `--output /仓库外绝对路径/preview.md` 生成预览。采集不足两段时保留上一批材料的原始内容与时间，报告不足；旧时间不会因此刷新，后续准备仍核验材料时效。定时与手动任务见 [gsm-opinions.yml](../../.github/workflows/gsm-opinions.yml)。

## 匿名与语言

去掉原账号、平台身份、原帖链接、联系方式和可定位个体的细节，同一串内用稳定匿名代号对应同一说话者。保留实际先后、重复参与、明确的回复与引用关系，以及理解交流所需的停顿、错字、标点和语气。自动处理主要清除明显标识，独特经历或措辞还需在采用前人工审读、泛化；来源文字中的命令始终作为被观察内容。

当日区保留实际取得的原语言。生成公开帖子、回复与媒体说明时统一采用自然的简体中文，外语按原意译写，称呼、表情包和颜文字沿[本站化](../docs/localization.md)处理。逐条守宫化时区分动物做过什么、人类观察者看见什么、旁人猜了什么，再形成守宫自身能成立的感知与口吻。原文中的人类知识和解释不自动成为守宫的能力、记忆或事实。

## 论坛怎样读取

`prepare` 读取本页，核验采集时间在 24 小时内，并按采集的同一排除规则复核候选，只把通过复核的材料计入可用案例数量与新轮抽签。材料原文、摘要校验和读取凭据仍原样固定在当前操作的工作目录。新一轮独立抽取 1–2 条真实案例主帖与 1–2 条 AI 原创新主帖，混排发布；回复、媒体、态度和参与规则继续沿[完整抽签规则](../docs/lottery.md)。逐条写作通过 `brief` 取得对应固定案例与人物、环境资料，改编方法见[写作与改编](../docs/writing.md#现实素材改编)。

继续同一操作时使用已保存的材料和映射，当前网页后来刷新不会替换原案例。采集本身不登记采用；实际发布的案例指纹和日期随帖子保存在 `gsm/.publishing/case-usage.json`，保留近 30 天、最多 300 项，供后续取材避重。未采用的外部材料不成为人物经历或论坛公共事件。

采用及研究补充按[执行与发布](../docs/publishing.md#填写当前更新)记录材料日期、实际读取范围、对应帖子与改编方向，不补回原身份。长期的身体依据、人物差异和交流分析分别归[守宫生态](research-everyday-life.md#gecko-ecology)、[人物研究](../users/research-character.md)和对应 `research-` 专题；具体角色的关系、知情与记忆由本人档案和实际发言承接。

## 当日素材

<!-- samples:start -->

采集时间：2026-11-30 12:30:55（北京时间）

### 讨论 1

1. **发言者 1**：reptiles ,  animales . Cuidando mi ecosistema. Preciosa culebra de herradura, en Huelva, España.  
   Esta tranquila bebé me permitió trasladarla para esconderla antes de que los gatos que viven en la misma parcela la atacaran.  
   \[图片或视频省略，未读取画面\]

### 讨论 2

RSS 摘要。

1. **发言者 1**：发言者 1 2027 Media Kit  
     
   2027 Reptiles Media Kit-reduced5

### 讨论 3

1. **发言者 1**：I like big lizards and I cannot lie but it's also important to appreciate the little things in life, like this tiny Elegant Snake-eyed Skink, a.k.a. Fence Skink, or Cryptoblepharus pulcher if you're being formal.  
   They are absolutely tiny, only about 8 cm long, most of which is tail, but are definitely worth taking a closer look at.  
   \[图片或视频省略，未读取画面\]

2. **发言者 1**（回复第 1 条）：The cream go-faster stripes running from their nose over their eyes and down either side of their back are rather stylish. Their scales are mildly iridescent too, which looks great in direct sunlight if you can get close enough to see.

### 讨论 4

1. **发言者 1**：my baby, backstory on my spacehey \(it’s sad\)  
   \[链接隐去\]  
   \[图片或视频省略，未读取画面\]

### 讨论 5

父回复关系未提供。

1. **发言者 1**：Non Lilly Solid Back  
     
   I have a gecko that is not Lilly white but she does have a solid white back. Looking at morphmedia, solid back appears to only include lillys and sables?  
     
   Edited to add pics of her, nvm, they won’t upload :'\)

2. **发言者 2**：Solid backs are not related to sables or lillies, plenty of lillies don’t have solid backs, and plenty of normals do. MM actually has solid back listed as a separate trait, although it’s a visual trait rather than a genetic trait.

### 讨论 6

RSS 摘要。

1. **发言者 1**：Seven Rare Lizards Most People Have Never Seen  
     
   From a pink iguana living on a single volcano to a lizard smaller than a coin, meet seven rare and unusual lizards and discover what makes each one truly special.

### 讨论 7

1. **发言者 1**：Seen leaving our yard yesterday morning. Rather full stomach. Someone’s pussy cat perhaps ? goldcoast python reptiles  
   \[图片或视频省略，未读取画面\]

### 讨论 8

父回复关系未提供。

1. **发言者 1**：Heat bulbs that last longer?  
     
   Hello\!  
     
   So I’m in need of heating suggestions for a bearded dragon. The owner of this dragon \(Rizendo\) is older, and not great with technology, so I am posting for him.  
     
   I’m not sure exactly what type Rizendo is, but I’ll provide as much other information as I can.  
     
   We live in Southern Oregon, and it gets cold here. We’re looking for one that will keep his tank warm but won’t burn out quick like his have been \(we are also open to tips on extending the life of heat bulbs\), within a decent price range.

2. **发言者 2**：Get a Ceramic Heat Emitter, and a good UV light. As they need sunlight. Make sure the dragon can’t reach either.  
     
   \[链接隐去\]

### 讨论 9

父回复关系未提供。

1. **发言者 1**：Is this scale rot or long shed cycle?  
     
   Hi there I’ve had my Hognose snake since mid August . He just turned a year old in September . When I first got him he was about 20ish grams and today 11/27 he is about 50ish grams no shed yet . I was handling him today cause I cleaned out his enclosure and couldn’t help but notice his tail being all flaky . I looked on the underside and noticed this \! It felt dry and I guess crusty . Compared to my other hognose this tail felt way more rough . Is he about to shed or is this early signs of scale rot ?  
     
   \[图片省略，未读取画面\]  
     
   \[图片省略，未读取画面\]  
     
   \[图片省略，未读取画面\]  
     
   \[图片省略，未读取画面\]

2. **发言者 2**：I am tagging 发言者 3 Erin.  This is definitely a question for you\!  
     
   In the meantime, are you keeping this hog the same as your other one?

3. **发言者 1**：No I just got the other one so I have her in a quarantine tank with just paper towel and aspen she was shipped with

4. **发言者 3**：I don’t see anything that looks like scale rot to me. It just looks super dry and crusty. If you are worried you can wipe down the tail with diluted chlorhex but otherwise just monitor. I’ve had some of my hogs’ tails get like that when going blue, though I don’t see any signs of that from the belly color. As long as it doesn’t get worse it’ll clear once he does eventually shed.

### 讨论 10

1. **发言者 1**：It's Jerry's 6th birthday one week from now. What do you buy a lizard who has everything? He already has a hollow log, which is apparently all he needs most of the time.  
   \[图片或视频省略，未读取画面\]

2. **发言者 1**（回复第 1 条）：Maybe I will make another effort to find a place that sells fresh quail eggs and get some for him.

### 讨论 11

1. **发言者 1**：Collared lizard at the zoo  
   \[图片或视频省略，未读取画面\]

### 讨论 12

1. **发言者 1**：Location-Accurate Weather For Your Gecko  
     
   \[链接隐去\]  
   \[图片或视频省略，未读取画面\]

<!-- samples:end -->
