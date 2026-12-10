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

采集时间：2026-12-10 16:57:07（北京时间）

### 讨论 1

RSS 摘要。

1. **发言者 1**：New Venomous Snake Species Discovered in China’s Hengduan Mountains  
     
   The discovery of the Shambhala Plateau Viper adds to the known diversity of pit vipers inhabiting the Hengduan Mountains, a globally recognized biodiversity hotspot in southwestern China.

### 讨论 2

1. **发言者 1**：🦴 NEW: Trace fossils from CorralBluffs in Colorado document how plants, insects, and reptiles rebuilt ecosystems after the asteroid impact 66 million years ago.   
   Researchers studied beetle borings, aquatic insect burrows, palm roots and leaf damage, and a freshwater turtle nest to trace ecological recovery ahead of the rise of larger mammals.  
   👉 \[链接隐去\]

### 讨论 3

1. **发言者 1**：I encountered this elegant gentleman—adorned in a suit of black, turquoise, and yellow scales—resting placidly on his stone terrace and soaking up the sun in Pichidangui.  
   \[图片或视频省略，未读取画面\]

### 讨论 4

1. **发言者 1**：Reptile Decor &amp; Hideaways for Terrariums  
   Add hides, branches and habitat decor so your reptile feels safe and secure.  
   URL: \[链接隐去\]  
   \[图片或视频省略，未读取画面\]

### 讨论 5

父回复关系未提供。

1. **发言者 1**：Trait Request: Mimosa \(Corn snake\)  
     
   Submitted by: \[某参与者\]  
     
   Species  
   Corn snake  
     
   Name of gene  
   Mimosa  
     
   First produced by  
   Don’t know.  
     
   Year first produced  
   0000  
     
   Inheritance type  
   Polygenic  
     
   In complex with other genes?  
   Not provided  
     
   Other names / aliases  
   Not provided  
     
   Description  
   None.  
     
   Appearance - Head  
   Not provided  
     
   Appearance - Body  
   Not provided  
     
   Appearance - Belly  
   Not provided  
     
   Appearance - Tail  
   Not provided  
     
   Proven lines  
   Not provided  
     
   Related genes  
   Not provided  
     
   Proven  
   Not provided  
     
   Unique  
   Don’t know.  
     
   Problems  
   Not provided  
     
   History  
   Don’t know.  
     
   Disagreement or controversy  
   Not provided  
     
   References  
   Not provided

2. **发言者 2**：For this \(and your other submission\) there are twenty fields that need to be filled out and you have provided \(minimal\) information to only three of them and also failed to provide any of the requested photo documentation  
     
   Without any information, the traits will not be added

### 讨论 6

1. **发言者 1**：Wildlife At Home  
   "Please see our resources below to make your garden or local green space more welcoming.."  
   \[链接隐去\]

### 讨论 7

1. **发言者 1**：🦎 Did you know Jacky Dragons can rapidly change their skin color to regulate body temperature? Spot these clever little reptiles sunbathing this season\! Check out community encounters and log yours at \[链接隐去\] JackyDragon Reptiles wildlife 发言者 1

### 讨论 8

1. **发言者 1**：Small woods Anole at the zoo  
   \[图片或视频省略，未读取画面\]

### 讨论 9

1. **发言者 1**：My "I'm a two-meter long lizard but don't worry I'm mostly herbivorous" sign has people asking a lot of questions already answered by my sign.

### 讨论 10

父回复关系未提供。

1. **发言者 1**：Indonesian Tree Boas  
     
   Hello everybody\! I am a newer snake owner, only got into the hobby this year. I have two Indonesian Tree Boas; m/f; both wild caught both juveniles.  
     
   I placed them in a divided 4x2x2 after getting them\(their permanent enclosure is mid-waterproofing\), but left a small crack in between their divider so they could hang out if they wanted. I had read from a few posts that these snakes enjoy being kept together.  
     
   Sure enough, every single time I seperate them; I find them both back on the same side of the enclosure. Both sides are setup identically with temp/humidity/water/and manzanita.  
     
   Assuming this behaviour continues, I plan to just house them together in a large enclosure since they seemingly want to be together anyways? Looking for any and all guidance and opinions.

2. **发言者 2**：One issue with housing any snakes together is that feeding becomes a more complicated process. Separating them for feeding is prudent, but not all snakes tolerate that sort of upheaval prior to eating.  
     
   I’m very skeptical of claims about what herps “enjoy”.  Often this is more of a rationalization of what a keeper wants to do to satisfy their own preconceptions.

3. **发言者 1**：I see. I wouldn’t say I have any preconceptions, every other snake I own \(burms and BCIs\) are kept seperate. These two chose to move to each other’s enclosures as mentioned.

### 讨论 11

1. **发言者 1**：A few years ago I was walking along the Pierce Road in Harvard Forest, and encountered this Garter Snake basking in the middle of the road. It had formed itself into the shape of the symbol for Infinity. I assumed that this was some sort of message, but am still pondering it.  
   \[图片或视频省略，未读取画面\]

2. **发言者 2**（回复第 1 条）：Class\!

3. **发言者 3**（回复第 1 条）：发言者 1 Beautiful.

### 讨论 12

1. **发言者 1**：new gecko release on testflight\!\!\! \[链接隐去\]

<!-- samples:end -->
