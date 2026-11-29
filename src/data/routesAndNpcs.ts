import { Clue, MapRoadNode, NpcCharacter } from '../types/game';

export const CLUES: Clue[] = [
  // 1. 八斗子清國井
  {
    id: 'clue_badouzi_1',
    mineId: 'mine_badouzi',
    sourceNpcName: '海科館文史志工 小晴',
    title: '1876 年官煤洋技師與 UV 碑文',
    content: '八斗子清代官煤由沈葆禎於光緒二年聘英國技師「翟薩（David Tyzack）」開鑿。現場石碑經海風侵蝕模糊，建議帶「UV 勘察相機」掃描字跡！',
    recommendedTool: 'uv_camera',
  },
  {
    id: 'clue_badouzi_2',
    mineId: 'mine_badouzi',
    sourceNpcName: '調和街早餐店 美鳳姨',
    title: '清國井直井通風口警訊',
    content: '調和街旁的「清國井」以前是深達數十公尺的通風直井，井口濕氣重，靠近檢驗務必開啟「安全沼氣偵測儀」確認氣流安全。',
    recommendedTool: 'gas_detector',
  },
  // 2. 大竿林炭礦 / 木山煤礦
  {
    id: 'clue_daganlin_1',
    mineId: 'mine_daganlin',
    sourceNpcName: '代天宮前老住戶 坤伯',
    title: '別把輕鐵隧道當礦坑！方位 315°',
    content: '那座紅磚拱門「大竿林隧道」其實是日治往金山的輕便鐵道！面對隧道往西北方「315°」用「測繪羅盤」找小徑，才通往真正的大興／木山煤礦坑口。',
    recommendedTool: 'compass',
    bearingHint: 315,
  },
  {
    id: 'clue_daganlin_2',
    mineId: 'mine_daganlin',
    sourceNpcName: '台肥退休老技師 阿榮',
    title: '三丸一坑與木山層煉焦煤',
    content: '戰後台肥收購吉川家舊礦的三丸一坑稱「木山煤礦」，坑內極暗要帶「防爆礦工頭燈」，再用「地質鎚」敲採閃亮黏結的木山層煉焦煤！',
    recommendedTool: 'headlamp',
  },
  // 3. 大武崙宏益煤礦
  {
    id: 'clue_dawulun_1',
    mineId: 'mine_dawulun',
    sourceNpcName: '大武崙登山山友 志豪',
    title: '武訓街溪谷崩橋需索具',
    content: '往「大武崙六坑（宏益煤礦）」要跨過溪谷殘破石橋，雨天很滑，沒帶「鋼索鉤爪與木楔組」可過不去紅磚捲揚機房！',
    recommendedTool: 'grappling_kit',
  },
  {
    id: 'clue_dawulun_2',
    mineId: 'mine_dawulun',
    sourceNpcName: '中崙里柑仔店 阿珠姐',
    title: '益基轉宏益的紅磚捲揚機基座',
    content: '大武崙這坑日治叫益基煤礦、戰後改宏益煤礦，民國52年收坑。紅磚機房牆角有褪色銘牌，拿「UV 勘察相機」和「地質鎚」去考證準沒錯！',
    recommendedTool: 'uv_camera',
  },
  // 4. 獅球嶺志定煤礦
  {
    id: 'clue_shiqiuling_1',
    mineId: 'mine_shiqiuling',
    sourceNpcName: '獅球嶺晨運阿公 添財伯',
    title: '五煤行石界方位 110°',
    content: '竹林裡藏著日治初期「基隆五煤行」林榮欽他們立的同仁炭坑界碑！在石階轉角拿出「測繪羅盤」對準東南東「110°」就能發現。',
    recommendedTool: 'compass',
    bearingHint: 110,
  },
  {
    id: 'clue_shiqiuling_2',
    mineId: 'mine_shiqiuling',
    sourceNpcName: '劉銘傳隧道導覽員 筱涵',
    title: '清代「狸掘法」狹窄坑道',
    content: '獅球嶺山腹最早是順著露頭彎曲挖掘的清代「狸掘法」古坑，洞內漆黑狹長，一定要開「防爆礦工頭燈」觀察岩壁手鑿痕跡。',
    recommendedTool: 'headlamp',
  },
  // 5. 紅淡山三坑煤礦
  {
    id: 'clue_sankeng_1',
    mineId: 'mine_sankeng',
    sourceNpcName: '龍安街麵攤老闆 旺叔',
    title: '炭埕老屋與木村組輕便軌',
    content: '三坑龍安街以前整條都是堆煤的「炭埕」和木村組運煤輕便鐵軌！駁坎旁還埋著舊軌跟台車輪，用「UV 勘察相機」拍能看到枕木舊印記。',
    recommendedTool: 'uv_camera',
  },
  {
    id: 'clue_sankeng_2',
    mineId: 'mine_sankeng',
    sourceNpcName: '紅淡山早起會 阿蘭姨',
    title: '石硬港山腳石底層煤露頭',
    content: '過了龍安街上坡就是三坑舊坑口，岩壁看得到石底層黑亮煤脈，記得帶「地質鎚」敲一點岩樣紀錄！',
    recommendedTool: 'geology_hammer',
  },
  // 6. 月眉山大和坑
  {
    id: 'clue_yuemei_1',
    mineId: 'mine_yuemei',
    sourceNpcName: '月眉山靈場廟公 福伯',
    title: '馬頭觀音石燈籠指引 65°',
    content: '早期礦工祈求運煤馬匹跟人平安，在此立了日式馬頭觀音靈場。站在石燈籠旁把「測繪羅盤」轉向東北東「65°」，就能看見大和坑口！',
    recommendedTool: 'compass',
    bearingHint: 65,
  },
  {
    id: 'clue_yuemei_2',
    mineId: 'mine_yuemei',
    sourceNpcName: '基隆文史學者 林老師',
    title: '大和坑斜坑沼氣與平安符印',
    content: '月眉山大和坑產量曾居全台前茅，斜坑極深易積氣體。先用「安全沼氣偵測儀」確認安全，再開「防爆礦工頭燈」尋找岩龕裡的礦工祈福符印。',
    recommendedTool: 'gas_detector',
  },
  // 7. 深澳坑榮隆煤礦
  {
    id: 'clue_shenao_1',
    mineId: 'mine_shenao',
    sourceNpcName: '深澳坑老雜貨店 簡阿伯',
    title: '腐朽相思木架與清代古炭柱',
    content: '榮隆煤礦民國67年收坑，老一輩說坑裡竟挖通百年前清代官礦留下的「清代採炭柱」！巷口相思木架快撐不住了，務必帶「鋼索木楔組」先加固。',
    recommendedTool: 'grappling_kit',
  },
  {
    id: 'clue_shenao_2',
    mineId: 'mine_shenao',
    sourceNpcName: '瑞芳交界地質研究生 建銘',
    title: '地底黑暗中的清代工班刻紋',
    content: '補強支撐進到深處後，需用「防爆礦工頭燈」鎖定清代炭柱位置，再拿「UV 勘察相機」顯影百年前礦工在煤柱留下的鑿記。',
    recommendedTool: 'uv_camera',
  },
  // 8. 暖暖荖寮坑
  {
    id: 'clue_laoliaokeng_1',
    mineId: 'mine_laoliaokeng',
    sourceNpcName: '暖暖老街茶行 秀英阿嬤',
    title: '迷霧排煙道方位 155°',
    content: '東勢坑荖寮坑以前先種大菁藍染、後開煤礦，霧大的時候很不好找！沿木棧道走到岔口，用「測繪羅盤」對準南南東「155°」就能鎖定山坡上的長排煙道。',
    recommendedTool: 'compass',
    bearingHint: 155,
  },
  {
    id: 'clue_laoliaokeng_2',
    mineId: 'mine_laoliaokeng',
    sourceNpcName: '東勢溪生態解說員 阿哲',
    title: '鍋爐間古煤與礦工石厝',
    content: '找到排煙道後再往內就是辦公廳與鍋爐間遺址，帶「地質鎚」敲採鍋爐旁的百年煤塊，別忘了用「UV 勘察相機」記錄溪畔石厝！',
    recommendedTool: 'geology_hammer',
  },
  // 9. 七堵瑪陵坑
  {
    id: 'clue_maling_1',
    mineId: 'mine_maling',
    sourceNpcName: '瑪陵溪畔老礦工 陳伯',
    title: '24 小時悶燒焦炭的秘訣',
    content: '我們瑪西焦炭窯要把生煤裝進磚窯高溫隔絕空氣悶燒整整「24 小時」，才能煉出敲起來叮噹響的銀灰焦炭！檢查窯口前先用「安全沼氣偵測儀」，再用「地質鎚」辨質。',
    recommendedTool: 'gas_detector',
  },
  {
    id: 'clue_maling_2',
    mineId: 'mine_maling',
    sourceNpcName: '瑪西工坊返鄉青年 凱文',
    title: '福海輕鐵斷橋上的運煤台車',
    content: '阿班嶺繁華退去後，跨越瑪陵坑溪的「福海輕便鐵道斷橋」還留著運煤台車！橋面已斷裂，想上去勘察記得裝備「鋼索鉤爪與木楔組」。',
    recommendedTool: 'grappling_kit',
  },
  // 10. 七堵友蚋＆福基煤礦
  {
    id: 'clue_yourui_1',
    mineId: 'mine_yourui',
    sourceNpcName: '七堵老車站退休站務員 國強叔',
    title: '末代大礦「福基煤礦」與車站方位 245°',
    content: '七堵的「福基煤礦」（原名復基煤礦）全盛時超過兩千人、24小時不打烊，一直開到1988年才封坑！在興化古橋旁用「測繪羅盤」對西南西「245°」先找鹿寮坑輕便車站遺址。',
    recommendedTool: 'compass',
    bearingHint: 245,
  },
  {
    id: 'clue_yourui_2',
    mineId: 'mine_yourui',
    sourceNpcName: '友蚋生態園區巡守員 阿明哥',
    title: '友蚋運煤隧道與失落的黑金總圖',
    content: '穿過鹿寮坑運煤隧道必須開「防爆礦工頭燈」並帶「安全沼氣偵測儀」，隧道盡頭的 1988 封坑石碑據說藏著《基隆黑金總圖》，要用「UV 勘察相機」才能顯影！',
    recommendedTool: 'headlamp',
  },
];

export const CLUE_MAP: Record<string, Clue> = CLUES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, Clue>
);

export const NPCS: NpcCharacter[] = [
  {
    id: 'npc_hq_curator',
    name: '基隆礦業策展人 顏主任',
    role: '基隆驛探險總部指導員',
    avatarEmoji: '🧑‍🏫',
    accentColor: '#D97706',
    locationNodeId: 'node_hq',
    relatedMineId: 'mine_badouzi',
    greeting: '歡迎來到基隆驛黑金總部！基隆七大行政區遍佈百年煤脈，從清代八斗子官煤、中山大竿林、安樂大武崙到七堵福基，共有十座傳奇礦坑等你踏查！',
    dialogues: [
      {
        id: 'd_hq_1',
        prompt: '基隆煤礦史最早從哪裡開始？',
        reply: '早在荷西時期基隆就有採煤紀錄，而光緒二年（1876年）在「八斗子」開鑿的清國井更是全臺第一座現代化官煤！建議你先沿中正路去八斗子，或先就近探訪仁愛區的獅球嶺與三坑。',
      },
      {
        id: 'd_hq_2',
        prompt: '探險工具應該怎麼選擇？',
        reply: '你的腰帶一次可帶 3 件主力工具（也能在裝備箱開啟全 6 格自由模式）。每次出發前多問問路上的在地人，他們會告訴你哪裡漆黑要頭燈、哪裡斷橋要鋼索、哪裡要羅盤對角度！',
      },
    ],
    afterMineCompleteLine: '太出色了！你正在拼湊出最完整的基隆黑金歷史版圖，繼續前進下一個行政區吧！',
  },
  // Route: Badouzi
  {
    id: 'npc_zhongzheng_volunteer',
    name: '海科館文史志工 小晴',
    role: '正濱漁港文史導覽員',
    avatarEmoji: '👩‍🔬',
    accentColor: '#0EA5E9',
    locationNodeId: 'node_road_zhongzheng',
    relatedMineId: 'mine_badouzi',
    greeting: '嗨！正準備往八斗子方向找清代官煤嗎？我手上有 1876 年光緒官煤的踏查筆記喔！',
    dialogues: [
      {
        id: 'd_zz_1',
        prompt: '清代官煤是誰主持開採的？需要什麼工具？',
        reply: '是欽差大臣沈葆禎聘請英國技師「翟薩（David Tyzack）」來台開挖的！現場石碑風化嚴重，記得帶上【UV 勘察相機】，用紫外光濾鏡就能清楚拍出當年銘文！',
        unlockClueId: 'clue_badouzi_1',
      },
    ],
    afterMineCompleteLine: '你成功還原了光緒二年的官煤密檔！八斗子這段近代工業起點終於被完整紀錄了。',
  },
  {
    id: 'npc_badouzi_auntie',
    name: '調和街早餐店 美鳳姨',
    role: '八斗子在地四十年的老闆娘',
    avatarEmoji: '👩‍🍳',
    accentColor: '#F59E0B',
    locationNodeId: 'node_road_badouzi',
    relatedMineId: 'mine_badouzi',
    greeting: '少年仔，來碗熱豆漿配蛋餅再上山啦！調和街236號旁就是以前我們叫「清國井」的風坑喔！',
    dialogues: [
      {
        id: 'd_bdz_1',
        prompt: '清國井靠近會不會有危險？',
        reply: '那個通風直井深得很，以前北火電廠還會抽坑道水來用呢！井口底下悶濕可能有沼氣，千萬要帶【安全沼氣偵測儀】先量測氣流安全再紀錄喔！',
        unlockClueId: 'clue_badouzi_2',
      },
      {
        id: 'd_bdz_2',
        prompt: '聽說清代官煤是英國技師開鑿的，請問他是誰？',
        reply: '對對對！光緒二年欽差大臣沈葆禎請來的英國礦師叫「翟薩（David Tyzack）」啦！海科館文史志工小晴（就在西邊的「中正路・正濱漁港驛站」）常帶遊客講這段故事，記得帶【UV 勘察相機】去照那塊風化石碑喔！',
        unlockClueId: 'clue_badouzi_1',
      },
    ],
    afterMineCompleteLine: '厲害喔！清國井都勘查完了，往南走調和街山路還能直通深澳坑榮隆煤礦呢！',
  },
  // Route: Zhongshan / Daganlin
  {
    id: 'npc_zhongshan_retiree',
    name: '台肥退休老技師 阿榮',
    role: '中山區木山煤礦見證者',
    avatarEmoji: '👷',
    accentColor: '#F97316',
    locationNodeId: 'node_road_zhongshan',
    relatedMineId: 'mine_daganlin',
    greeting: '要去中山區大竿林跟內木山嗎？年輕時我在台肥收購的「木山煤礦」三丸一坑待過好多年呢！',
    dialogues: [
      {
        id: 'd_zs_1',
        prompt: '大竿林與木山煤礦有什麼特別之處？',
        reply: '那裡挖的是全台頂尖的「木山層」煉焦煤，以前專門供給台肥基隆廠製氮肥跟電石！大興／木山坑裡面烏漆嘛黑，一定要帶【防爆礦工頭燈】找三丸一坑壁號，再用【地質鎚】敲塊烏亮煤樣！',
        unlockClueId: 'clue_daganlin_2',
      },
    ],
    afterMineCompleteLine: '看到那塊閃亮的木山層煉焦煤，好像又回到吉川炭礦跟台肥煤場最熱鬧的年代！',
  },
  {
    id: 'npc_daganlin_elder',
    name: '代天宮前老住戶 坤伯',
    role: '大竿林在地耆老',
    avatarEmoji: '👴',
    accentColor: '#EAB308',
    locationNodeId: 'node_road_daganlin',
    relatedMineId: 'mine_daganlin',
    greeting: '嘿！很多外地人一看到前面的紅磚拱洞就喊「找到礦坑啦」，其實大家都搞錯囉！',
    dialogues: [
      {
        id: 'd_dgl_1',
        prompt: '那個紅磚大竿林隧道不是礦坑嗎？',
        reply: '哈哈！那座大竿林隧道是日治「基隆往金山（金包里）」的輕便鐵路運煤隧道啦！站在磚洞前拿出【測繪羅盤】對準西北方「315°」，順著那條山凹小徑進去才是真正的大興／木山煤礦坑口！',
        unlockClueId: 'clue_daganlin_1',
      },
    ],
    afterMineCompleteLine: '內行喔！沒被輕便鐵路隧道騙倒，還找到了吉川家留下來的大竿林老坑！',
  },
  // Route: Anle / Dawulun
  {
    id: 'npc_anle_hiker',
    name: '大武崙登山山友 志豪',
    role: '基隆西稜古道探勘隊',
    avatarEmoji: '🥾',
    accentColor: '#10B981',
    locationNodeId: 'node_road_anle',
    relatedMineId: 'mine_dawulun',
    greeting: '裝備看起來很專業！你是專程來找安樂區大武崙山谷裡的「大武崙六坑」吧？',
    dialogues: [
      {
        id: 'd_al_1',
        prompt: '往大武崙宏益煤礦的路況如何？',
        reply: '從武訓街後方切進溪谷後，有一座百年運煤石橋已經半坍塌，溪石又長滿青苔。建議你務必帶上【鋼索鉤爪與木楔組】，才能安全跨越溪谷到達紅磚捲揚機房遺址！',
        unlockClueId: 'clue_dawulun_1',
      },
    ],
    afterMineCompleteLine: '大武崙六坑的紅磚機房真的很震撼吧！安樂區的礦業記憶又多保留了一頁。',
  },
  {
    id: 'npc_dawulun_shop',
    name: '中崙里柑仔店 阿珠姐',
    role: '武訓街老雜貨店老闆',
    avatarEmoji: '👩‍🦳',
    accentColor: '#EC4899',
    locationNodeId: 'node_road_dawulun',
    relatedMineId: 'mine_dawulun',
    greeting: '進來躲躲雨啦！基隆一天落三回毛毛雨，我阿公以前就在武訓街後面的「宏益煤礦」當捲揚機手。',
    dialogues: [
      {
        id: 'd_dwl_1',
        prompt: '宏益煤礦以前也叫益基煤礦嗎？',
        reply: '對呀！日治時期叫益基煤礦（大武崙六坑），戰後改組為宏益煤礦，民國52年收坑。紅磚機房基座還有被青苔蓋住的舊銘牌，帶【UV 勘察相機】跟【地質鎚】去，一定能挖出當年故事！',
        unlockClueId: 'clue_dawulun_2',
      },
    ],
    afterMineCompleteLine: '謝謝你把我阿公工作過的大武崙六坑記錄下來，這張銅牌拓片太珍貴了！',
  },
  // Route: Ren'ai / Shiqiuling & Sankeng
  {
    id: 'npc_renai_guide',
    name: '劉銘傳隧道導覽員 筱涵',
    role: '仁愛區文史解說員',
    avatarEmoji: '🎓',
    accentColor: '#6366F1',
    locationNodeId: 'node_road_renai',
    relatedMineId: 'mine_shiqiuling',
    greeting: '南榮路這一帶臥虎藏龍，左轉上獅球嶺有清代「志定煤礦」，右轉進龍安街就是「三坑煤礦」喔！',
    dialogues: [
      {
        id: 'd_ra_1',
        prompt: '獅球嶺的志定煤礦有什麼歷史背景？',
        reply: '清末礦工順著露頭彎曲挖掘，叫做「狸掘法」！日治初期由基隆五大本土煤商「五煤行」的林榮欽等人接手稱同仁炭坑。坑道很窄又黑，一定要帶【防爆礦工頭燈】喔！',
        unlockClueId: 'clue_shiqiuling_2',
      },
    ],
    afterMineCompleteLine: '獅球嶺不只有清代鐵路，地下也有滿滿的黑金歷史呢！',
  },
  {
    id: 'npc_shiqiuling_grandpa',
    name: '獅球嶺晨運阿公 添財伯',
    role: '每天爬獅球嶺的在地長輩',
    avatarEmoji: '🧓',
    accentColor: '#14B8A6',
    locationNodeId: 'node_mine_shiqiuling',
    relatedMineId: 'mine_shiqiuling',
    greeting: '早安啊！你在找五煤行留下的同仁炭坑石界碑嗎？它藏在竹林後頭呢！',
    dialogues: [
      {
        id: 'd_sql_1',
        prompt: '請問石界碑大概在哪個方位？',
        reply: '站在石階旁拿出你的【測繪羅盤】，往東南東「110°」看過去，撥開姑婆芋跟竹叢就能鎖定那塊百年界碑啦！',
        unlockClueId: 'clue_shiqiuling_1',
      },
    ],
    afterMineCompleteLine: '眼睛真利！五煤行界碑跟狸掘古坑都給你摸透了！',
  },
  {
    id: 'npc_sankeng_noodle',
    name: '龍安街麵攤老闆 旺叔',
    role: '三坑乾麵老字號',
    avatarEmoji: '🍜',
    accentColor: '#EF4444',
    locationNodeId: 'node_road_sankeng',
    relatedMineId: 'mine_sankeng',
    greeting: '來碗三坑乾麵配餛飩湯嗎？你知道咱們「三坑」這地名怎麼來的嗎？',
    dialogues: [
      {
        id: 'd_sk_1',
        prompt: '三坑真的因為三個礦坑得名嗎？',
        reply: '沒錯！大正7年木村組在紅淡山腳開礦，這整條龍安街都是運煤輕便鐵軌，大家房子就蓋在堆煤場「炭埕」上！巷尾駁坎還留著台車殘輪，用【UV 勘察相機】拍能顯影枕木刻印！',
        unlockClueId: 'clue_sankeng_1',
      },
      {
        id: 'd_sk_2',
        prompt: '上紅淡山腳的坑口還要準備什麼？',
        reply: '紅淡山早起會的阿蘭姨說那裡看得到石底層露頭，順手帶把【地質鎚】去敲塊樣本吧！',
        unlockClueId: 'clue_sankeng_2',
      },
    ],
    afterMineCompleteLine: '吃飽也探險完了！記得跟大家說三坑以前是黑金重鎮喔！',
  },
  // Route: Xinyi / Yuemei & Shen'ao
  {
    id: 'npc_xinyi_scholar',
    name: '基隆文史學者 林老師',
    role: '田寮港煤田研究者',
    avatarEmoji: '📚',
    accentColor: '#8B5CF6',
    locationNodeId: 'node_road_xinyi',
    relatedMineId: 'mine_yuemei',
    greeting: '田寮河畔以前可是運煤大動脈！1905年田寮港煤礦就裝上蒸氣鍋爐，往月眉山上去還有產量驚人的大和坑！',
    dialogues: [
      {
        id: 'd_xy_1',
        prompt: '進入月眉山大和坑需要注意什麼？',
        reply: '大和坑斜坑很深、濕熱易聚沼氣，千萬要先拿【安全沼氣偵測儀】檢查！確認安全後再用【防爆礦工頭燈】照亮岩壁凹龕，裡面藏著昔日礦工的祈福符印。',
        unlockClueId: 'clue_yuemei_2',
      },
    ],
    afterMineCompleteLine: '月眉山大和坑與馬頭觀音的紀錄太珍貴了，田寮港煤業拼圖大功告成！',
  },
  {
    id: 'npc_yuemei_keeper',
    name: '月眉山靈場廟公 福伯',
    role: '馬頭觀音靈場守護者',
    avatarEmoji: '🙏',
    accentColor: '#F59E0B',
    locationNodeId: 'node_road_yuemei',
    relatedMineId: 'mine_yuemei',
    greeting: '阿彌陀佛，進礦坑前先跟馬頭觀音拜拜吧！以前礦工跟拖煤車的馬兒都靠觀音保佑出入平安。',
    dialogues: [
      {
        id: 'd_ym_1',
        prompt: '請問大和坑主口往哪裡走？',
        reply: '在靈場石燈籠前打開【測繪羅盤】，對準東北東「65°」的霧氣方向，那座石砌拱門就是大和坑口了！',
        unlockClueId: 'clue_yuemei_1',
      },
    ],
    afterMineCompleteLine: '觀音保佑你出入平安！順著山路往東就是深澳坑榮隆煤礦囉。',
  },
  {
    id: 'npc_shenao_store',
    name: '深澳坑老雜貨店 簡阿伯',
    role: '榮隆煤礦老工班親屬',
    avatarEmoji: '🧔',
    accentColor: '#D97706',
    locationNodeId: 'node_road_shenao',
    relatedMineId: 'mine_shenao',
    greeting: '很少有年輕人專程跑深澳坑探查榮隆煤礦啦！民國67年收坑前，這裡發生過一件轟動文史界的大事！',
    dialogues: [
      {
        id: 'd_sa_1',
        prompt: '榮隆煤礦裡發生過什麼傳奇故事？',
        reply: '我們往深處挖煤時，居然意外打通了百年前清代官礦留下來的「清代採炭柱」！現在主巷的相思木架都快腐朽了，進去前一定得用【鋼索鉤爪與木楔組】先把坑架撐穩！',
        unlockClueId: 'clue_shenao_1',
      },
      {
        id: 'd_sa_2',
        prompt: '撐穩坑架後，要怎麼找到清代炭柱的證據？',
        reply: '上星期有位地質研究生說，深層巷道伸手不見五指，要開【防爆礦工頭燈】找到炭柱，再用【UV 勘察相機】才能拍出清代礦工留在炭柱上的工班刻紋！',
        unlockClueId: 'clue_shenao_2',
      },
    ],
    afterMineCompleteLine: '天啊，你真的拍到了清代炭柱的鑿記！跨越百年的礦工終於透過你的鏡頭對話了！',
  },
  // Route: Nuannuan / Laoliaokeng
  {
    id: 'npc_nuannuan_tea',
    name: '暖暖老街茶行 秀英阿嬤',
    role: '暖暖百年茶行傳人',
    avatarEmoji: '🍵',
    accentColor: '#22C55E',
    locationNodeId: 'node_road_nuannuan',
    relatedMineId: 'mine_laoliaokeng',
    greeting: '進來喝杯暖暖壺穴清茶吧！暖暖以前不只產茶和大菁藍染，往東勢坑進去整座山都是荖寮坑煤礦聚落喔！',
    dialogues: [
      {
        id: 'd_nn_1',
        prompt: '荖寮坑裡最難找的遺址是什麼？',
        reply: '是順著山坡蓋上去的紅磚「長條排煙道」！東勢坑常起大霧，走到木棧道岔路時，把【測繪羅盤】對準南南東「155°」就能鎖定排煙道的位置啦！',
        unlockClueId: 'clue_laoliaokeng_1',
      },
    ],
    afterMineCompleteLine: '暖暖山林的百年記憶都收進你的手札囉，往西過八堵就能去七堵瑪陵跟友蚋！',
  },
  {
    id: 'npc_dongshi_guide',
    name: '東勢溪生態解說員 阿哲',
    role: '荖寮坑園區自然導覽員',
    avatarEmoji: '🌿',
    accentColor: '#16A34A',
    locationNodeId: 'node_road_dongshi',
    relatedMineId: 'mine_laoliaokeng',
    greeting: '細雨中的荖寮坑古道最有韻味了！前面就是昔日礦場辦公廳、鍋爐間跟石厝遺址。',
    dialogues: [
      {
        id: 'd_ds_1',
        prompt: '鍋爐間跟石厝需要帶哪些勘察裝備？',
        reply: '鍋爐間旁還留著當年燒蒸氣用的優質煤塊，用【地質鎚】敲採樣本，再用【UV 勘察相機】把溪邊的礦工石厝跟大菁藍染池跡記錄下來吧！',
        unlockClueId: 'clue_laoliaokeng_2',
      },
    ],
    afterMineCompleteLine: '大菁、茶香與黑金煤脈，你把暖暖三寶的故事都串聯起來了！',
  },
  // Route: Qidu / Maling & Yourui
  {
    id: 'npc_qidu_station',
    name: '七堵老車站退休站務員 國強叔',
    role: '見證運煤專列的鐵道老兵',
    avatarEmoji: '🚂',
    accentColor: '#3B82F6',
    locationNodeId: 'node_road_qidu',
    relatedMineId: 'mine_yourui',
    greeting: '七堵以前可是基隆煤炭轉運心臟！瑪陵坑、友蚋、長興三大礦區每天都有一車車黑金運到這座木造老車站。',
    dialogues: [
      {
        id: 'd_qd_1',
        prompt: '七堵最有名的末代大型煤礦是哪一座？',
        reply: '非「福基煤礦」（原名復基煤礦）莫屬！全盛時名列全臺前五大，兩千多名礦工 24 小時三班輪轉，一直撐到 1988 年才封場！去友蚋興化古橋後，拿【測繪羅盤】對西南西「245°」先找鹿寮坑輕便車站遺址！',
        unlockClueId: 'clue_yourui_1',
      },
    ],
    afterMineCompleteLine: '聽見火車汽笛了嗎？七堵的黑金榮景永遠不會被遺忘！',
  },
  {
    id: 'npc_maling_miner',
    name: '瑪陵溪畔老礦工 陳伯',
    role: '瑪陵坑日德煤礦與焦炭窯師傅',
    avatarEmoji: '⛏️',
    accentColor: '#EA580C',
    locationNodeId: 'node_road_maling',
    relatedMineId: 'mine_maling',
    greeting: '想看真正的「瑪西焦炭窯」跟阿班嶺往事嗎？咱們瑪陵坑當年的繁華可是不輸九份的喔！',
    dialogues: [
      {
        id: 'd_ml_1',
        prompt: '生煤怎麼在瑪西焦炭窯變成焦炭的？',
        reply: '這可是真功夫！生煤裝滿磚窯封口悶燒，高溫隔絕空氣整整燒上「24 小時」，揮發物排光就成銀灰焦炭！你靠近窯口前先用【安全沼氣偵測儀】測通氣，再用【地質鎚】敲敲看那清脆金屬聲！',
        unlockClueId: 'clue_maling_1',
      },
      {
        id: 'd_ml_2',
        prompt: '前面跨溪的福海斷橋上那台運煤車能靠近看嗎？',
        reply: '瑪西工坊的年輕人凱文剛提醒我，福海輕便鐵道斷橋橋面有缺口，記得帶【鋼索鉤爪與木楔組】勾穩鋼樑再上去勘查！',
        unlockClueId: 'clue_maling_2',
      },
    ],
    afterMineCompleteLine: '叮噹脆響！這焦炭品質一級棒，福海斷橋也順利拍回來啦！',
  },
  {
    id: 'npc_yourui_ranger',
    name: '友蚋生態園區巡守員 阿明哥',
    role: '鹿寮坑運煤隧道守護者',
    avatarEmoji: '🔦',
    accentColor: '#06B6D4',
    locationNodeId: 'node_road_yourui',
    relatedMineId: 'mine_yourui',
    greeting: '歡迎來到友蚋秘境！過了興化古橋就是彎曲漆黑的鹿寮坑運煤隧道，傳說裡面藏著基隆煤礦的終極秘密！',
    dialogues: [
      {
        id: 'd_yr_1',
        prompt: '運煤隧道深處藏著什麼？需要哪些工具？',
        reply: '隧道裡完全沒光又潮濕，務必備齊【防爆礦工頭燈】找輪班暗號、【安全沼氣偵測儀】確保安全，最後在盡頭 1988 年福基封坑石碑前用【UV 勘察相機】顯影失落的《基隆黑金總圖》！',
        unlockClueId: 'clue_yourui_2',
      },
    ],
    afterMineCompleteLine: '恭喜你解開《基隆黑金總圖》！友蚋溪的清風會為你見證這場偉大探險！',
  },
];

export const NPC_MAP: Record<string, NpcCharacter> = NPCS.reduce(
  (acc, npc) => {
    acc[npc.id] = npc;
    return acc;
  },
  {} as Record<string, NpcCharacter>
);

export const MAP_NODES: MapRoadNode[] = [
  // HQ (positioned directly on Zhongyi Rd / Keelung Station plaza street so outdoor Street View locks onto the road!)
  {
    id: 'node_hq',
    name: '基隆火車站・黑金交易站',
    district: '仁愛區',
    type: 'hq',
    coords: [25.1315, 121.7397],
    npcIds: ['npc_hq_curator'],
    streetViewSceneId: 'sv_road_hq',
    connectedTo: ['node_road_zhongzheng', 'node_road_zhongshan', 'node_road_renai', 'node_road_xinyi'],
    description: '基隆火車站港西街前的探險總部與「黑金煤礦交易站」：可將各礦坑挖到的煤炭兌換成現金旅費（搭公車、計程車），亦可整補工具與出發前往基隆七大行政區。',
  },
  // 中正・八斗子線
  {
    id: 'node_road_zhongzheng',
    name: '中正路・正濱漁港驛站',
    district: '中正區',
    type: 'road',
    coords: [25.1512, 121.7632],
    npcIds: ['npc_zhongzheng_volunteer'],
    streetViewSceneId: 'sv_road_zhongzheng',
    connectedTo: ['node_hq', 'node_road_badouzi'],
    description: '沿基隆港東岸通往八斗子的濱海公路，遠眺和平島與早期八尺門採煤水域。',
  },
  {
    id: 'node_road_badouzi',
    name: '八斗子・調和街口',
    district: '中正區',
    type: 'road',
    coords: [25.1415, 121.7918],
    npcIds: ['npc_badouzi_auntie'],
    streetViewSceneId: 'sv_road_badouzi',
    connectedTo: ['node_road_zhongzheng', 'node_mine_badouzi', 'node_road_shenao'],
    description: '昔日北火電廠與八斗子礦工生活圈交會處，轉進山側即達清代官煤遺址。',
  },
  {
    id: 'node_mine_badouzi',
    name: '八斗子・清代官煤（清國井）',
    district: '中正區',
    type: 'mine',
    mineId: 'mine_badouzi',
    coords: [25.1375, 121.7972],
    npcIds: [],
    streetViewSceneId: 'sv_badouzi_approach',
    connectedTo: ['node_road_badouzi'],
    description: '1876 年全臺第一座現代化官辦煤礦遺址，基隆市登錄歷史建築。',
  },
  // 中山・大竿林線
  {
    id: 'node_road_zhongshan',
    name: '中山區・中華路港口岔道',
    district: '中山區',
    type: 'road',
    coords: [25.1408, 121.7378],
    npcIds: ['npc_zhongshan_retiree'],
    streetViewSceneId: 'sv_road_zhongshan',
    connectedTo: ['node_hq', 'node_road_daganlin', 'node_road_anle'],
    description: '西岸碼頭與台肥舊廠外圍道路，當年大竿林與木山煤礦由此運煤下港。',
  },
  {
    id: 'node_road_daganlin',
    name: '大竿林・代天宮牌樓口',
    district: '中山區',
    type: 'road',
    coords: [25.1452, 121.7305],
    npcIds: ['npc_daganlin_elder'],
    streetViewSceneId: 'sv_road_daganlin',
    connectedTo: ['node_road_zhongshan', 'node_mine_daganlin', 'node_road_anle'],
    description: '大竿林礦工聚落信仰中心，往前即是金山線輕鐵大竿林隧道與內木山煤田。',
  },
  {
    id: 'node_mine_daganlin',
    name: '大竿林炭礦／木山煤礦（大興坑）',
    district: '中山區',
    type: 'mine',
    mineId: 'mine_daganlin',
    coords: [25.1465, 121.7250],
    npcIds: [],
    streetViewSceneId: 'sv_daganlin_tunnel',
    connectedTo: ['node_road_daganlin'],
    description: '吉川炭礦、台肥木山煤礦與大興煤礦交織的百年木山層煉焦煤重鎮。',
  },
  // 安樂・大武崙線
  {
    id: 'node_road_anle',
    name: '安樂區・基金一路交會口',
    district: '安樂區',
    type: 'road',
    coords: [25.1422, 121.7160],
    npcIds: ['npc_anle_hiker'],
    streetViewSceneId: 'sv_road_anle',
    connectedTo: ['node_road_zhongshan', 'node_road_daganlin', 'node_road_dawulun', 'node_road_maling'],
    description: '1936 年取代輕便鐵路的基金公路要道，西往大武崙礦區、南接瑪陵山道。',
  },
  {
    id: 'node_road_dawulun',
    name: '大武崙・武訓街中崙里口',
    district: '安樂區',
    type: 'road',
    coords: [25.1462, 121.7082],
    npcIds: ['npc_dawulun_shop'],
    streetViewSceneId: 'sv_road_dawulun',
    connectedTo: ['node_road_anle', 'node_mine_dawulun'],
    description: '大武崙山谷聚落入口，老居民仍記得昔日捲揚機隆隆運轉的聲響。',
  },
  {
    id: 'node_mine_dawulun',
    name: '大武崙・宏益煤礦（大武崙六坑）',
    district: '安樂區',
    type: 'mine',
    mineId: 'mine_dawulun',
    coords: [25.1482, 121.7018],
    npcIds: [],
    streetViewSceneId: 'sv_dawulun_valley',
    connectedTo: ['node_road_dawulun'],
    description: '隱身安樂區武訓山谷的大武崙六坑，留存紅磚捲揚機房與古石橋遺址。',
  },
  // 仁愛・獅球嶺與三坑線
  {
    id: 'node_road_renai',
    name: '仁愛區・南榮路鐵道口',
    district: '仁愛區',
    type: 'road',
    coords: [25.1258, 121.7398],
    npcIds: ['npc_renai_guide'],
    streetViewSceneId: 'sv_road_renai',
    connectedTo: ['node_hq', 'node_mine_shiqiuling', 'node_road_sankeng', 'node_road_nuannuan'],
    description: '縱貫鐵路出基隆港南行的交通孔道，左右山腹皆為百年煤坑密集區。',
  },
  {
    id: 'node_mine_shiqiuling',
    name: '獅球嶺・志定煤礦（同仁炭坑）',
    district: '仁愛區',
    type: 'mine',
    mineId: 'mine_shiqiuling',
    coords: [25.1215, 121.7370],
    npcIds: ['npc_shiqiuling_grandpa'],
    streetViewSceneId: 'sv_shiqiuling_trail',
    connectedTo: ['node_road_renai'],
    description: '清代狸掘古坑與日治五煤行同仁炭坑遺址，緊鄰劉銘傳鐵路隧道。',
  },
  {
    id: 'node_road_sankeng',
    name: '三坑・龍安街炭埕巷口',
    district: '仁愛區',
    type: 'road',
    coords: [25.1225, 121.7432],
    npcIds: ['npc_sankeng_noodle'],
    streetViewSceneId: 'sv_road_sankeng',
    connectedTo: ['node_road_renai', 'node_mine_sankeng'],
    description: '昔日堆煤炭埕與運煤輕便鐵道化身的熱鬧老巷弄。',
  },
  {
    id: 'node_mine_sankeng',
    name: '紅淡山・三坑煤礦（石硬港炭埕）',
    district: '仁愛區',
    type: 'mine',
    mineId: 'mine_sankeng',
    coords: [25.1202, 121.7458],
    npcIds: [],
    streetViewSceneId: 'sv_sankeng_alley',
    connectedTo: ['node_road_sankeng'],
    description: '大正年間木村組開採的石硬港三坑煤礦，紅淡山腳仍見煤層露頭。',
  },
  // 信義・月眉山與深澳坑線
  {
    id: 'node_road_xinyi',
    name: '信義區・田寮河旺牛橋',
    district: '信義區',
    type: 'road',
    coords: [25.1296, 121.7518],
    npcIds: ['npc_xinyi_scholar'],
    streetViewSceneId: 'sv_road_xinyi',
    connectedTo: ['node_hq', 'node_road_yuemei'],
    description: '昔日田寮港煤田煤炭順河運往港口的百年水陸要衝。',
  },
  {
    id: 'node_road_yuemei',
    name: '月眉路・靈場登山口',
    district: '信義區',
    type: 'road',
    coords: [25.1290, 121.7610],
    npcIds: ['npc_yuemei_keeper'],
    streetViewSceneId: 'sv_road_yuemei',
    connectedTo: ['node_road_xinyi', 'node_mine_yuemei', 'node_road_shenao'],
    description: '上行可抵月眉山大和坑與日式馬頭觀音靈場，向東續往深澳坑。',
  },
  {
    id: 'node_mine_yuemei',
    name: '信義・月眉山大和坑遺址',
    district: '信義區',
    type: 'mine',
    mineId: 'mine_yuemei',
    coords: [25.1288, 121.7662],
    npcIds: [],
    streetViewSceneId: 'sv_yuemei_shrine',
    connectedTo: ['node_road_yuemei'],
    description: '日治高產煤礦大和坑與獨特的礦工馬頭觀音信仰聖地。',
  },
  {
    id: 'node_road_shenao',
    name: '深澳坑路・簡家老雜貨店',
    district: '信義區',
    type: 'road',
    coords: [25.1295, 121.7785],
    npcIds: ['npc_shenao_store'],
    streetViewSceneId: 'sv_road_shenao',
    connectedTo: ['node_road_yuemei', 'node_mine_shenao', 'node_road_badouzi'],
    description: '深澳煤帶礦工聚落據點，南接瑞芳、北通八斗子調和街。',
  },
  {
    id: 'node_mine_shenao',
    name: '深澳坑・榮隆煤礦（清代炭柱秘境）',
    district: '信義區',
    type: 'mine',
    mineId: 'mine_shenao',
    coords: [25.1285, 121.7875],
    npcIds: [],
    streetViewSceneId: 'sv_shenao_portal',
    connectedTo: ['node_road_shenao'],
    description: '深層坑道曾意外貫通百年清代官礦古採炭柱的傳奇礦場。',
  },
  // 暖暖・荖寮坑線
  {
    id: 'node_road_nuannuan',
    name: '暖暖老街・八堵橋頭',
    district: '暖暖區',
    type: 'road',
    coords: [25.1025, 121.7375],
    npcIds: ['npc_nuannuan_tea'],
    streetViewSceneId: 'sv_road_nuannuan',
    connectedTo: ['node_road_renai', 'node_road_dongshi', 'node_road_qidu'],
    description: '基隆河畔百年茶業與運煤重鎮，南入東勢坑、西通七堵老車站。',
  },
  {
    id: 'node_road_dongshi',
    name: '暖暖・東勢溪古道口',
    district: '暖暖區',
    type: 'road',
    coords: [25.0875, 121.7455],
    npcIds: ['npc_dongshi_guide'],
    streetViewSceneId: 'sv_road_dongshi',
    connectedTo: ['node_road_nuannuan', 'node_mine_laoliaokeng'],
    description: '溪水清澈、山嵐繚繞的暖暖山谷入口，往南直通荖寮坑園區。',
  },
  {
    id: 'node_mine_laoliaokeng',
    name: '暖暖・荖寮坑礦業生態園區',
    district: '暖暖區',
    type: 'mine',
    mineId: 'mine_laoliaokeng',
    coords: [25.0755, 121.7510],
    npcIds: [],
    streetViewSceneId: 'sv_laoliaokeng_trail',
    connectedTo: ['node_road_dongshi'],
    description: '保留辦公廳、鍋爐間、山坡排煙道與礦工石厝的百年礦業聚落。',
  },
  // 七堵・瑪陵與友蚋線
  {
    id: 'node_road_qidu',
    name: '七堵舊火車站・木造驛前',
    district: '七堵區',
    type: 'road',
    coords: [25.0955, 121.7145],
    npcIds: ['npc_qidu_station'],
    streetViewSceneId: 'sv_road_qidu',
    connectedTo: ['node_road_nuannuan', 'node_road_maling', 'node_road_yourui'],
    description: '百年木造七堵舊站，昔日瑪陵坑、友蚋與福基煤礦的運煤轉運樞紐。',
  },
  {
    id: 'node_road_maling',
    name: '七堵・瑪陵坑溪畔驛站',
    district: '七堵區',
    type: 'road',
    coords: [25.1145, 121.6960],
    npcIds: ['npc_maling_miner'],
    streetViewSceneId: 'sv_road_maling',
    connectedTo: ['node_road_qidu', 'node_mine_maling', 'node_road_anle'],
    description: '通往瑪西焦炭窯、福海斷橋與昔日繁華阿班嶺的翠綠溪谷公路。',
  },
  {
    id: 'node_mine_maling',
    name: '七堵・瑪陵坑（瑪西焦炭窯＆福海斷橋）',
    district: '七堵區',
    type: 'mine',
    mineId: 'mine_maling',
    coords: [25.1268, 121.6852],
    npcIds: [],
    streetViewSceneId: 'sv_maling_kiln',
    connectedTo: ['node_road_maling'],
    description: '24 小時高溫悶燒焦炭窯與跨越瑪陵坑溪的運煤輕便鐵道斷橋遺址。',
  },
  {
    id: 'node_road_yourui',
    name: '七堵・友蚋復興橋口',
    district: '七堵區',
    type: 'road',
    coords: [25.1045, 121.6820],
    npcIds: ['npc_yourui_ranger'],
    streetViewSceneId: 'sv_road_yourui',
    connectedTo: ['node_road_qidu', 'node_mine_yourui'],
    description: '友蚋生態園區前哨，空氣清冽，由此深入鹿寮坑與福基煤礦歷史廊道。',
  },
  {
    id: 'node_mine_yourui',
    name: '七堵・友蚋鹿寮坑與福基煤礦遺跡',
    district: '七堵區',
    type: 'mine',
    mineId: 'mine_yourui',
    coords: [25.1112, 121.6695],
    npcIds: [],
    streetViewSceneId: 'sv_yourui_bridge',
    connectedTo: ['node_road_yourui'],
    description: '興化古橋、運煤隧道與 1988 年末代大礦福基煤礦的終章聖地。',
  },
];

export const MAP_NODE_MAP: Record<string, MapRoadNode> = MAP_NODES.reduce(
  (acc, node) => {
    acc[node.id] = node;
    return acc;
  },
  {} as Record<string, MapRoadNode>
);

/** BFS shortest path between any two map nodes for Google Maps style route navigation */
export function findShortestPath(startId: string, endId: string): string[] {
  if (startId === endId) return [startId];
  const queue: string[][] = [[startId]];
  const visited = new Set<string>([startId]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    const node = MAP_NODE_MAP[current];
    if (!node) continue;
    for (const nextId of node.connectedTo) {
      if (nextId === endId) {
        return [...path, nextId];
      }
      if (!visited.has(nextId)) {
        visited.add(nextId);
        queue.push([...path, nextId]);
      }
    }
  }
  return [startId, endId];
}
