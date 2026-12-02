import {line, choice, option, localize} from './story-helpers.mjs';

const shot = (name, entry) => ({...entry, shot: name});

const railwayFirst = {
  sun: [
    shot('close', line('scene', 'normal', '你把包收进桌下。\n那一块光又连起来了。', 'You put your bag under the table.\nThe patch of sunlight joins up again.', '鞄をテーブルの下に置く。\n日なたが、またひとつにつながる。')),
    line('snake', 'curious', '还给它了。', 'You gave it back.', '返してあげた。'),
    line('you', 'normal', '刚才是我的包挡着。', 'My bag was in the way.', 'さっきは、私の鞄が邪魔していた。'),
  ],
  draft: [
    shot('close', line('scene', 'normal', '你把窗缝合拢一点。\n风声低了下去。', 'You close the window a little.\nThe sound of the draught grows quieter.', '窓の隙間を少し狭くする。\n風の音が小さくなる。')),
    line('snake', 'normal', '现在不用再往里挤了。', 'Now I need not tuck in any further.', 'これ以上、内側に寄らなくてすむ。'),
    line('you', 'normal', '留着这点地方吧。', 'Keep that little bit of room.', 'その分の場所は、空けておこう。'),
  ],
};

const railwayPassing = [
  shot('main', line('scene', 'away', '列车进了一段树荫。\n日光从座位上滑走。', 'The train enters a stretch of shade.\nSunlight slips off the seat.', '列車が木陰に入る。\n日差しが座席から滑り落ちる。')),
  line('you', 'normal', '一下子就暗了。', 'It went dark so quickly.', '急に暗くなった。'),
  line('snake', 'normal', '还没走远。\n这条路拐弯很多。', 'It has not gone far.\nThere are many bends on this route.', 'まだ遠くへは行っていない。\nこの道は、よく曲がる。'),
  line('scene', 'away', '树影一截一截掠过窗框。', 'Tree shadows pass across the window frame, one after another.', '木の影が、窓枠を次々と横切る。'),
  line('you', 'curious', '你常坐这班车？', 'Do you often take this train?', 'この列車には、よく乗るの？'),
  line('snake', 'normal', '认识几个会暖起来的地方。', 'I know a few places that warm up.', '温かくなる場所を、いくつか知っている。'),
  choice('scene', 'curious', '远处露出一块站牌。\n字还太小。', 'A station sign appears in the distance.\nThe letters are still too small.', '遠くに駅名の看板が見える。\nまだ、字が小さい。', [
    option('stop', '问它在哪一站下', 'Ask where it gets off', '降りる駅を聞く'),
    option('journey', '问它为什么选这班车', 'Ask why it chose this train', 'この列車を選んだ理由を聞く'),
  ]),
];

const railwaySecond = {
  stop: [
    line('you', 'curious', '你在哪一站下？', 'Which station are you getting off at?', 'どの駅で降りるの？'),
    line('snake', 'normal', '站台尽头有一面低墙。\n下午会晒到。', 'There is a low wall at the end of the platform.\nIt catches the afternoon sun.', 'ホームの端に、低い塀がある。\n午後になると日が当たる。'),
    line('you', 'normal', '站名呢？', 'And the name of the station?', '駅の名前は？'),
    line('snake', 'normal', '上次只顾着那面墙。', 'Last time, I only noticed the wall.', '前は、その塀ばかり見ていた。'),
  ],
  journey: [
    line('you', 'curious', '为什么选这班车？', 'Why did you choose this train?', 'どうして、この列車にしたの？'),
    line('snake', 'normal', '上次，另一班一直背着太阳。', 'Last time, the sun was on the other side for the whole journey.', '前の便では、ずっと反対側に日が当たっていた。'),
    line('you', 'normal', '你换了方向？', 'Did you change direction?', '行く向きを変えたの？'),
    line('snake', 'normal', '换了一个钟点。\n方向还是一样。', 'I changed the time.\nThe direction is the same.', '時間を変えた。\n向きは同じ。'),
  ],
};

const railwaySlowing = [
  shot('close', line('scene', 'normal', '车轮的声响慢下来。\n围领下面的布被压出一道浅痕。', 'The rhythm of the wheels slows.\nA shallow crease runs beneath the collar.', '車輪の刻む音が、ゆっくりになる。\n襟巻きの下に、浅いしわができている。')),
  line('you', 'curious', '要到了？', 'Are we nearly there?', 'もうすぐ着く？'),
  line('snake', 'normal', '这次停得比树影久。', 'This stop will last longer than the tree shadows.', '今度は、木の影より長く止まる。'),
  line('scene', 'normal', '你把手从窗边收回来。\n指尖有点凉。', 'You draw your hand back from the window.\nYour fingertips are a little cold.', '窓辺から手を戻す。\n指先が少し冷たい。'),
  line('snake', 'normal', '到站时，先看站台尽头。', 'When we stop, I will look at the end of the platform first.', '着いたら、まずホームの端を見る。'),
  choice('scene', 'away', '站台的棚顶伸过来。\n光停在了窗外。', 'The platform canopy reaches over the train.\nThe light stays outside.', 'ホームの屋根が列車の上にかかる。\n光は窓の外にとどまる。', [
    option('wake', '停稳后提醒它', 'Tell it when the train stops', '止まったら声をかける'),
    option('quiet', '先安静地坐一会', 'Sit quietly a little longer', 'もう少し静かに座る'),
  ]),
];

const railwayThird = {
  wake: [
    line('you', 'normal', '车停稳了，我叫你。', 'I will tell you when we have stopped.', '止まったら、声をかけるね。'),
    line('snake', 'normal', '轻一点。\n我就在旁边。', 'Quietly.\nI am right beside you.', '小さな声で。\nすぐ隣にいるから。'),
    line('scene', 'away', '你看着窗外的站牌。\n车厢还在轻轻晃。', 'You watch the station sign.\nThe carriage is still swaying gently.', '窓の外の駅名を見つめる。\n車内はまだ、かすかに揺れている。'),
  ],
  quiet: [
    line('you', 'normal', '先坐一会吧。', 'Let us sit for a moment.', 'もう少し、座っていよう。'),
    line('snake', 'normal', '好。\n等车厢不晃了。', 'All right.\nUntil the carriage stops swaying.', 'うん。\n揺れが収まるまで。'),
    line('scene', 'away', '你们没有再说话。\n轮子下面的声响一点点疏开。', 'Neither of you speaks.\nThe sounds beneath the wheels grow farther apart.', '二人とも、何も言わない。\n車輪の下の音が、少しずつ間遠くなる。'),
  ],
};

const railwayArrival = [
  shot('main', line('scene', 'away', '站牌在窗前停住。\n远处传来一声车门响。', 'The station sign stops beside the window.\nA carriage door sounds farther away.', '駅名の看板が、窓の前で止まる。\n離れたところで、ドアの音がする。')),
  line('you', 'normal', '到了。', 'We are here.', '着いた。'),
  line('snake', 'tongue', '这里有晒过的木头味。', 'There is a smell of sun-warmed wood here.', '日に温まった木の匂いがする。'),
];

const railwayEndings = {
  wake: [
    line('snake', 'normal', '把站名念给我听吧。\n下次连名字一起找。', 'Read me the name.\nNext time, I will look for that too.', '駅の名前を読んで。\n今度は、名前も一緒に探す。'),
    line('end', 'away', '你念过的站名还留在窗外。\n座垫上的光已经不见了。', 'The name you read aloud stays outside the window.\nThe sunlight has left the cushion.', '声に出した駅名が、まだ窓の外にある。\n座席の日なたは、もう消えている。'),
  ],
  sun: [
    line('snake', 'normal', '下一段，光会从这边回来。', 'On the next stretch, the light will come back on this side.', '次の区間では、こちらに光が戻ってくる。'),
    line('end', 'normal', '列车再动起来时，你的包还在桌下。\n座垫空着一小块。', 'When the train moves again, your bag is still under the table.\nA little patch of cushion remains clear.', '列車がまた動き出しても、鞄はテーブルの下にある。\n座席には、小さな空き場所が残っている。'),
  ],
  draft: [
    line('snake', 'normal', '开门的时候，再留一点风进来。', 'When the doors open, let a little air in again.', 'ドアが開いたら、また少し風を入れて。'),
    line('end', 'away', '门响过，车厢又静下来。\n窗边不再有那股细风。', 'The doors sound, and the carriage grows quiet again.\nThe thin draught beside the window has gone.', 'ドアの音がして、車内はまた静かになる。\n窓辺の細い風は、もう吹いていない。'),
  ],
};

export const railwayStory = {
  id: 'railway',
  number: '02',
  label: localize('车厢', 'Carriage', '列車'),
  title: localize('经过的光', 'Passing Light', '通り過ぎる光'),
  subtitle: localize('光正在座位上换地方。', 'The sunlight is changing seats.', '日差しが、席を移っている。'),
  start: localize('坐下', 'Take a seat', '座る'),
  loading: localize('窗外正亮起来', 'Light beyond the window', '窓の外が明るくなる'),
  scene: localize('日光下的旧式车厢，窗边是一条戴贝雷帽和浅色围领的玉米蛇', 'A sunlit carriage with a corn snake wearing a beret and pale collar by the window', '日差しの入る車内。窓辺には、ベレー帽と淡い色の襟巻きを着けたコーンスネークがいる'),
  speakers: {
    scene: localize('车窗边', 'BY THE WINDOW', '車窓'),
    end: localize('站台', 'THE PLATFORM', 'ホーム'),
  },

  opening: [
    shot('main', line('scene', 'normal', '一片日光落在座垫上。\n列车正沿着林边慢慢转弯。', 'A patch of sunlight lies on the cushion.\nThe train curves slowly along the edge of the trees.', '座席に、日なたがひとつ。\n列車は木立に沿って曲がっていく。')),
    line('scene', 'normal', '窗边盘着一条蛇。\n贝雷帽下面，是一圈浅色围领。', 'A snake is coiled by the window.\nBelow its beret is a pale collar.', '蛇が窓辺でとぐろを巻いている。\nベレー帽の下に、淡い色の襟巻き。'),
    line('you', 'curious', '这里空着吗？', 'Is this seat free?', 'ここは空いている？'),
    line('snake', 'normal', '空着。\n那道光不算行李。', 'Yes.\nThe sunlight does not count as luggage.', '空いている。\nその日差しは、荷物じゃない。'),
    line('scene', 'normal', '你把包放下。\n日光少了一小块。', 'You set down your bag.\nA little piece of sunlight disappears.', '鞄を置く。\n日なたが少し欠ける。'),
    line('you', 'curious', '你是列车员吗？', 'Are you the conductor?', '車掌さんなの？'),
    line('snake', 'normal', '不是。\n只有帽子像。', 'No.\nOnly the hat looks the part.', '違う。\n帽子だけ。'),
    line('you', 'normal', '差点把票递给你。', 'I almost handed you my ticket.', '切符を渡すところだった。'),
    line('snake', 'curious', '那还得有个口袋。', 'Then I would need a pocket too.', 'それなら、ポケットも要る。'),
    choice('scene', 'normal', '窗缝里有一股细风。\n你手背上的温度，和座垫上不一样。', 'A thin draught comes through the window.\nThe back of your hand feels cooler than the cushion.', '窓の隙間から、細い風が入る。\n手の甲は、座席より少し冷たい。', [
      option('sun', '挪开挡光的包', 'Move the bag out of the sunlight', '日を遮る鞄をよける'),
      option('draft', '把窗缝合拢一点', 'Close the window a little', '窓の隙間を少し狭くする'),
    ]),
  ],
  resolveChoice(value, decisions) {
    if (decisions.length === 1) return [...railwayFirst[value], ...railwayPassing];
    if (decisions.length === 2) return [...railwaySecond[value], ...railwaySlowing];
    if (decisions.length === 3) {
      const recollection = decisions[1] === 'stop'
        ? line('you', 'normal', '先看站台尽头。', 'First, the end of the platform.', 'まず、ホームの端だね。')
        : line('you', 'normal', '这个钟点，太阳在你这边。', 'At this hour, the sun is on your side.', 'この時間なら、こちらに日が当たる。');
      const ending = value === 'wake' ? railwayEndings.wake : railwayEndings[decisions[0]];
      return [...railwayThird[value], ...railwayArrival, recollection, ...ending];
    }
    throw new Error('The railway story has exactly three choices.');
  },
};

const redEyeFirst = {
  dim: [
    shot('close', line('scene', 'normal', '你把阅读灯调暗。\n帽尖的影子落回枕边。', 'You dim the reading light.\nThe shadow of the cap falls back beside the pillow.', '読書灯を暗くする。\n帽子の先の影が、枕元に戻る。')),
    line('snake', 'normal', '这下，窗里也安静了。', 'Now the window is quieter too.', 'これで、窓の中も静かになった。'),
    line('you', 'normal', '刚才全是灯的倒影。', 'It was full of reflected lights.', 'さっきは、灯りばかり映っていた。'),
  ],
  air: [
    shot('close', line('scene', 'normal', '你把风口转向空着的过道。\n风声仍在，方向变了。', 'You turn the air vent toward the empty aisle.\nThe sound stays; its direction changes.', '送風口を、誰もいない通路へ向ける。\n音はそのまま、向きだけが変わる。')),
    line('snake', 'normal', '这样就好。\n不用再往里收了。', 'That is better.\nI need not tuck in any further.', 'これでいい。\nこれ以上、内側に縮まなくてすむ。'),
    line('you', 'normal', '它吹在手背上也凉。', 'It feels cold on the back of my hand too.', '手の甲に当たっても、冷たい。'),
  ],
};

const redEyeQuiet = [
  shot('main', line('scene', 'away', '客舱安静了一会。\n杯盖轻轻碰过小桌，声音又远了。', 'The cabin is quiet for a while.\nA cup lid taps a tray table, then the sound recedes.', 'しばらく、機内が静かになる。\nカップの蓋がテーブルに触れ、その音も遠ざかる。')),
  line('you', 'curious', '你已经睡了吗？', 'Have you been asleep?', 'もう眠っていたの？'),
  line('snake', 'normal', '刚才睡过一点。', 'A little, just now.', 'さっき、少し。'),
  line('you', 'normal', '我没看出来。', 'I could not tell.', 'わからなかった。'),
  line('snake', 'normal', '帽子已经戴上了。', 'I did put the cap on.', '帽子は、かぶっておいた。'),
  line('scene', 'away', '你看了一眼窗外。\n黑暗里暂时没有可以辨认的东西。', 'You glance outside.\nThere is nothing to make out in the dark yet.', '窓の外を見る。\n暗闇には、まだ見分けられるものがない。'),
  choice('scene', 'normal', '机身的低响一直没有停。\n你们的声音也放轻了。', 'The low hum of the aircraft never stops.\nYour voices grow softer too.', '機体の低い響きは、ずっと続いている。\n二人の声も、小さくなる。', [
    option('sleep', '问它怎么知道睡过了', 'Ask how it knows it slept', '眠ったとわかる理由を聞く'),
    option('morning', '问它在等天亮吗', 'Ask if it is waiting for daylight', '夜明けを待っているのか聞く'),
  ]),
];

const redEyeSecond = {
  sleep: [
    line('you', 'curious', '你怎么知道自己睡过了？', 'How do you know you were asleep?', '眠っていたって、どうしてわかるの？'),
    line('snake', 'normal', '刚才那阵杯子的声音，少了一段。', 'There was a gap in that clatter of cups.', 'さっきのカップの音が、途中で抜けていた。'),
    line('you', 'normal', '也许是推车走远了。', 'Perhaps the trolley moved away.', 'ワゴンが遠ざかったのかもしれない。'),
    line('snake', 'normal', '也许。\n醒着的时候，也会漏掉一点。', 'Perhaps.\nI miss little things when I am awake too.', 'そうかもしれない。\n起きていても、少しは聞き逃す。'),
  ],
  morning: [
    line('you', 'curious', '你在等天亮？', 'Are you waiting for daylight?', '夜が明けるのを待っている？'),
    line('snake', 'normal', '想知道窗外先亮哪一边。', 'I want to see which part of the window brightens first.', '窓の外の、どちらから明るくなるか見たい。'),
    line('you', 'normal', '另一边会不会更早？', 'Might the other side brighten sooner?', '反対側のほうが早いかな？'),
    line('snake', 'normal', '已经坐下了。\n先看这一边。', 'I am sitting here now.\nI will look on this side first.', 'もう座ったから。\nまず、こちらを見る。'),
  ],
};

const redEyeSettling = [
  shot('close', line('scene', 'normal', '过了一阵，座垫不再显得那么凉。\n睡帽的尖端仍垂在同一个地方。', 'After a while, the cushion no longer feels so cold.\nThe tip of the cap still hangs in the same place.', 'しばらくすると、座席はそれほど冷たくなくなる。\n帽子の先は、同じ場所に垂れている。')),
  line('you', 'curious', '现在暖一点了？', 'A little warmer now?', '少し温かくなった？'),
  line('snake', 'normal', '不用一直找位置了。', 'I no longer have to keep finding a place.', 'もう、場所を探し続けなくていい。'),
  line('scene', 'normal', '你把手放在膝上。\n客舱里只剩几处小小的灯。', 'You rest your hands in your lap.\nOnly a few small lights remain in the cabin.', '膝に手を置く。\n機内には、小さな灯りがいくつか残っている。'),
  line('you', 'normal', '快亮的时候，要叫你吗？', 'Shall I tell you when it gets light?', '明るくなったら、声をかけようか？'),
  choice('scene', 'away', '窗沿外面，黑色薄了一点。\n还看不见地面。', 'Beyond the window rim, the darkness thins a little.\nThe ground is still out of sight.', '窓の縁の向こうで、闇が少し薄くなる。\n地面はまだ見えない。', [
    option('call', '亮起来时轻声提醒', 'Speak softly when daylight comes', '明るくなったら小さな声で知らせる'),
    option('rest', '让它再歇一会', 'Let it rest a little longer', 'もう少し休ませる'),
  ]),
];

const redEyeThird = {
  call: [
    line('you', 'normal', '等窗外亮了，我叫你。', 'I will tell you when it is light outside.', '窓の外が明るくなったら、声をかけるね。'),
    line('snake', 'normal', '说一声就好。', 'Just a word will do.', 'ひとことだけでいい。'),
    line('scene', 'away', '你看着窗沿。\n不再去看头顶的小灯。', 'You watch the window rim.\nYou stop looking at the little light overhead.', '窓の縁を見つめる。\n頭上の小さな灯りには、もう目を向けない。'),
  ],
  rest: [
    line('you', 'normal', '你再歇一会吧。', 'Rest a little longer.', 'もう少し休んでいて。'),
    line('snake', 'normal', '好。\n亮了也不用很着急。', 'All right.\nThere is no hurry when it gets light.', 'うん。\n明るくなっても、急がなくていい。'),
    line('scene', 'away', '你们又安静下来。\n枕头的缝线在暗处变得模糊。', 'You both grow quiet again.\nThe seam of the pillow fades into the dimness.', 'また、二人とも黙る。\n枕の縫い目が、暗がりにぼやける。'),
  ],
};

const redEyeMorning = [
  shot('main', line('scene', 'away', '窗外有了很淡的一层蓝。\n玻璃上的倒影慢慢退回客舱。', 'A faint layer of blue appears outside.\nThe reflections slowly retreat into the cabin.', '窓の外に、薄い青が現れる。\nガラスの映り込みが、ゆっくり機内へ戻っていく。')),
  line('scene', 'normal', '后排有人翻动纸张。', 'Someone turns a page in a row behind you.', '後ろの席で、誰かが紙をめくる。'),
  line('scene', 'normal', '面前的小桌边缘，一点点清楚起来。', 'The edge of the tray table slowly becomes distinct.', '目の前のテーブルの縁が、少しずつはっきりしてくる。'),
];

const redEyeEndings = {
  call: [
    line('you', 'normal', '窗外亮了。', 'It is light outside.', '窓の外が明るくなった。'),
    line('snake', 'normal', '嗯。\n这边先到早上。', 'Yes.\nMorning reaches this side first.', 'うん。\nこちらに、先に朝が来る。'),
    line('end', 'normal', '你们看着同一扇窗。\n睡帽的尖端还垂在暗处。', 'You look through the same window.\nThe tip of the sleeping cap still hangs in shadow.', '二人で、同じ窓を見る。\n帽子の先は、まだ暗がりに垂れている。'),
  ],
  dim: [
    line('snake', 'normal', '不用灯，也看得见了。', 'We can see without the light now.', 'もう、灯りがなくても見える。'),
    line('end', 'away', '你把手从开关旁收回来。\n窗边的蓝慢慢铺开。', 'You draw your hand away from the switch.\nThe blue beside the window slowly spreads.', 'スイッチのそばから手を戻す。\n窓辺の青が、ゆっくり広がる。'),
  ],
  air: [
    line('snake', 'normal', '风还在那边。', 'The air is still going that way.', '風は、まだあちらへ向かっている。'),
    line('end', 'normal', '过道里有人轻轻走过。\n枕边那一小片地方，仍旧没有风。', 'Someone passes quietly in the aisle.\nThe little place beside the pillow is still out of the draught.', '誰かが、通路を静かに通り過ぎる。\n枕元の小さな場所には、まだ風が当たらない。'),
  ],
};

export const redEyeStory = {
  id: 'red-eye',
  number: '03',
  label: localize('夜航', 'Night flight', '夜間飛行'),
  title: localize('还没亮的窗', 'Before the Window Brightens', 'まだ暗い窓'),
  subtitle: localize('这一排还留着一盏灯。', 'One light is still on in this row.', 'この列には、まだ灯りがひとつ。'),
  start: localize('坐下', 'Take a seat', '座る'),
  loading: localize('客舱正在安静下来', 'The cabin is growing quiet', '機内が静かになっていく'),
  scene: localize('夜航客舱的窗边座位，一条球蟒戴着睡帽和旅行枕', 'A window seat on a night flight, with a ball python wearing a sleeping cap and travel pillow', '夜の機内の窓辺。ナイトキャップとネックピローを着けたボールパイソンがいる'),
  speakers: {
    scene: localize('机舱里', 'IN THE CABIN', '機内'),
    end: localize('清晨', 'MORNING', '朝'),
  },

  opening: [
    shot('main', line('scene', 'normal', '头顶的灯一排排暗下去。\n窗里还留着几盏倒影。', 'The overhead lights dim, row by row.\nA few reflections remain in the window.', '頭上の灯りが、列ごとに暗くなる。\n窓にはまだ、いくつか映っている。')),
    line('scene', 'normal', '邻座的蛇戴着睡帽。\n旅行枕只围住了很短的一段。', 'The snake beside you wears a sleeping cap.\nIts travel pillow surrounds only a short part of it.', '隣の蛇は、ナイトキャップをかぶっている。\nネックピローが囲むのは、ほんの短い一部分。'),
    line('you', 'curious', '这里可以坐吗？', 'May I sit here?', 'ここに座ってもいい？'),
    line('snake', 'normal', '可以。\n行李架上也还有地方。', 'Yes.\nThere is room in the overhead locker too.', 'いいよ。\n上の棚にも、まだ場所がある。'),
    line('scene', 'normal', '你坐下，扣好安全带。\n座垫还带着一点凉意。', 'You sit down and fasten your seat belt.\nThe cushion is still a little cool.', '座って、シートベルトを締める。\n座席はまだ、少しひんやりしている。'),
    line('you', 'curious', '枕头够用吗？', 'Is the pillow big enough?', 'その枕で足りるの？'),
    line('snake', 'curious', '这一段够用。', 'For this part.', 'ここには足りる。'),
    line('you', 'normal', '剩下的呢？', 'And the rest?', '残りは？'),
    line('snake', 'normal', '其余的已经坐好了。', 'The rest has found a seat.', '残りは、もう座っている。'),
    choice('scene', 'normal', '阅读灯还亮着。\n细细的风从头顶落下来。', 'The reading light is still on.\nA thin stream of air falls from overhead.', '読書灯は、まだついている。\n頭上から、細い風が下りてくる。', [
      option('dim', '把阅读灯调暗', 'Dim the reading light', '読書灯を暗くする'),
      option('air', '把风口转开一点', 'Turn the air vent away', '送風口の向きをずらす'),
    ]),
  ],
  resolveChoice(value, decisions) {
    if (decisions.length === 1) return [...redEyeFirst[value], ...redEyeQuiet];
    if (decisions.length === 2) return [...redEyeSecond[value], ...redEyeSettling];
    if (decisions.length === 3) {
      const recollection = decisions[1] === 'sleep'
        ? line('scene', 'normal', '这一回，你听见了那一声杯盖。\n声音没有断。', 'This time, you hear the tap of a cup lid.\nThere is no gap in the sound.', '今度は、カップの蓋の音が聞こえた。\n音は、途中で途切れなかった。')
        : line('scene', 'normal', '先亮起来的是窗沿。\n还不是下面的地面。', 'The window rim brightens first.\nNot the ground below, not yet.', '先に明るくなったのは、窓の縁。\n下の地面は、まだ見えない。');
      const ending = value === 'call' ? redEyeEndings.call : redEyeEndings[decisions[0]];
      return [...redEyeThird[value], ...redEyeMorning, recollection, ...ending];
    }
    throw new Error('The night-flight story has exactly three choices.');
  },
};
