import { StreetViewScene } from '../types/game';
import { MAP_NODES } from './routesAndNpcs';

const MINE_SCENES: StreetViewScene[] = [
  // 1. 八斗子清代官煤
  {
    id: 'sv_badouzi_approach',
    title: '八斗子・清代官煤遺址入口（清國井＆石碑）',
    addressLabel: '基隆市中正區調和街 236 號旁｜清代官煤紀念碑與清國井',
    coords: [25.1375, 121.7972],
    imageUrl: './scenes/badouzi_qingguo.jpg',
    atmosphere: 'coastal',
    initialYaw: 55,
    description: '海風夾著細雨吹過調和街山壁，左側路旁立著一座飽經海鹽風化的清代官煤石碑，正前方紅磚砌成的圓形「清國井」古井遺構清晰可見。',
    hotspots: [
      {
        id: 'hs_badouzi_stele',
        label: '風化的清代官煤石碑（點此 UV 顯影銘文）',
        xPercent: 16,
        yPercent: 64,
        kind: 'mission',
        requiredTool: 'uv_camera',
        missionStepId: 'step_badouzi_1',
      },
      {
        id: 'hs_badouzi_info',
        label: '紅磚護牆與清國井外廓',
        xPercent: 52,
        yPercent: 34,
        kind: 'inspect',
        inspectText: '這些長滿青苔的紅磚見證了 1876 年全臺第一座現代化機械煤礦的開鑿，當時蒸氣鍋爐的煙柱曾直衝八斗子海空。',
      },
    ],
    navArrows: [
      { label: '靠近清國井風坑口（步驟 2 測沼氣）', direction: 'forward', targetSceneId: 'sv_badouzi_well' },
      { label: '返回調和街口街景', direction: 'back', targetSceneId: 'sv_road_badouzi' },
    ],
  },
  {
    id: 'sv_badouzi_well',
    title: '八斗子・清國井直井通風口',
    addressLabel: '基隆市中正區｜清代官煤主風坑遺跡',
    coords: [25.1373, 121.7975],
    imageUrl: './scenes/badouzi_qingguo.jpg',
    atmosphere: 'rainy',
    initialYaw: 180,
    description: '圓形石磚構築的清國井通風口深不可測，微微傳出地底冷冽潮濕的氣流，須確認安全氣體濃度。',
    hotspots: [
      {
        id: 'hs_badouzi_vent',
        label: '清國井深邃通風直井（點此偵測沼氣）',
        xPercent: 52,
        yPercent: 53,
        kind: 'mission',
        requiredTool: 'gas_detector',
        missionStepId: 'step_badouzi_2',
      },
    ],
    navArrows: [
      { label: '退回官煤石碑入口（步驟 1 掃碑文）', direction: 'back', targetSceneId: 'sv_badouzi_approach' },
    ],
  },

  // 2. 大竿林炭礦／木山煤礦
  {
    id: 'sv_daganlin_tunnel',
    title: '中山區・大竿林輕便鐵道紅磚隧道',
    addressLabel: '基隆市中山區大竿林｜日治金山線輕鐵隧道遺跡',
    coords: [25.1465, 121.7250],
    imageUrl: './scenes/daganlin_tunnel.jpg',
    atmosphere: 'misty',
    initialYaw: 260,
    description: '高大拱形紅磚隧道被榕樹氣根與山蘇覆蓋，地上仍見生鏽狹軌。記得代天宮坤伯的提醒——別把輕鐵隧道當成礦坑！',
    hotspots: [
      {
        id: 'hs_daganlin_bearing',
        label: '西北山凹隱藏小徑（大興／木山坑方位）',
        xPercent: 80,
        yPercent: 52,
        kind: 'mission',
        requiredTool: 'compass',
        targetBearing: 315,
        missionStepId: 'step_daganlin_1',
      },
      {
        id: 'hs_daganlin_rail_note',
        label: '生鏽輕便鐵道窄軌',
        xPercent: 48,
        yPercent: 72,
        kind: 'inspect',
        inspectText: '基隆輕鐵株式會社鋪設的金山線軌道，直到 1936 年基金公路開通後才功成身退。',
      },
    ],
    navArrows: [
      { label: '依山徑深入木山／大興煤礦坑道', direction: 'forward', targetSceneId: 'sv_daganlin_adit' },
      { label: '返回大竿林代天宮街景', direction: 'back', targetSceneId: 'sv_road_daganlin' },
    ],
  },
  {
    id: 'sv_daganlin_adit',
    title: '內木山・木山煤礦（三丸一坑／大興坑）內部',
    addressLabel: '基隆市中山區內木山｜台肥木山煤礦與大興坑遺址',
    coords: [25.1469, 121.7244],
    imageUrl: './scenes/shenao_ronglong.jpg',
    atmosphere: 'dark_tunnel',
    isDark: true,
    initialYaw: 315,
    description: '踏入潮濕漆黑的木山煤礦巷道，空氣中帶著淡淡煤屑味，需要頭燈照亮岩壁才能辨識台肥時期的坑道編號與木山層煤脈。',
    hotspots: [
      {
        id: 'hs_daganlin_mark',
        label: '岩壁「台肥・三丸一坑」編號刻記',
        xPercent: 34,
        yPercent: 44,
        kind: 'mission',
        requiredTool: 'headlamp',
        requiresLight: true,
        missionStepId: 'step_daganlin_2',
      },
      {
        id: 'hs_daganlin_coal',
        label: '閃亮烏黑的木山層煉焦煤脈',
        xPercent: 68,
        yPercent: 58,
        kind: 'mission',
        requiredTool: 'geology_hammer',
        requiresLight: true,
        missionStepId: 'step_daganlin_3',
      },
    ],
    navArrows: [
      { label: '走出坑道返回大竿林隧道口', direction: 'back', targetSceneId: 'sv_daganlin_tunnel' },
    ],
  },

  // 3. 大武崙宏益煤礦（大武崙六坑）
  {
    id: 'sv_dawulun_valley',
    title: '大武崙・武訓山谷溪畔古石橋',
    addressLabel: '基隆市安樂區中崙里武訓街山谷｜大武崙六坑前緣',
    coords: [25.1482, 121.7018],
    imageUrl: './scenes/dawulun_hongyi.jpg',
    atmosphere: 'rainy',
    initialYaw: 140,
    description: '細雨灑在青苔石橋與溪水上，對岸隱約可見紅磚砌成的捲揚機房廢墟與深邃山谷坑口。',
    hotspots: [
      {
        id: 'hs_dawulun_bridge',
        label: '半塌的溪谷運煤古石橋',
        xPercent: 44,
        yPercent: 66,
        kind: 'mission',
        requiredTool: 'grappling_kit',
        missionStepId: 'step_dawulun_1',
      },
    ],
    navArrows: [
      { label: '跨越石橋前往紅磚捲揚機房', direction: 'forward', targetSceneId: 'sv_dawulun_ruin' },
      { label: '返回武訓街口街景', direction: 'back', targetSceneId: 'sv_road_dawulun' },
    ],
  },
  {
    id: 'sv_dawulun_ruin',
    title: '大武崙・宏益煤礦紅磚捲揚機房與坑口',
    addressLabel: '基隆市安樂區｜宏益煤礦（益基／大武崙六坑）遺址',
    coords: [25.1486, 121.7011],
    imageUrl: './scenes/dawulun_hongyi.jpg',
    atmosphere: 'sunset_ruin',
    initialYaw: 205,
    description: '無頂紅磚捲揚機房佇立在山嵐中，基座鋼栓斑駁，右側山壁即是 1963 年收坑的大武崙六坑口與煤層露頭。',
    hotspots: [
      {
        id: 'hs_dawulun_hoist',
        label: '紅磚捲揚機房褪色銅銘牌',
        xPercent: 26,
        yPercent: 52,
        kind: 'mission',
        requiredTool: 'uv_camera',
        missionStepId: 'step_dawulun_2',
      },
      {
        id: 'hs_dawulun_seam',
        label: '大武崙六坑旁木山層岩壁',
        xPercent: 72,
        yPercent: 56,
        kind: 'mission',
        requiredTool: 'geology_hammer',
        missionStepId: 'step_dawulun_3',
      },
    ],
    navArrows: [
      { label: '退回溪谷石橋側', direction: 'back', targetSceneId: 'sv_dawulun_valley' },
    ],
  },

  // 4. 獅球嶺志定煤礦
  {
    id: 'sv_shiqiuling_trail',
    title: '仁愛區・獅球嶺東側古坑步道',
    addressLabel: '基隆市仁愛區獅球嶺｜志定煤礦（同仁炭坑）外圍',
    coords: [25.1215, 121.7370],
    imageUrl: './scenes/shiqiuling_zhiding.jpg',
    atmosphere: 'misty',
    initialYaw: 165,
    description: '濕潤的青石階在竹林與芒草間蜿蜒，往右山壁可見狹窄的舊坑口，晨運的添財伯正站在轉角微笑。',
    hotspots: [
      {
        id: 'hs_shiqiuling_npc',
        label: '獅球嶺晨運阿公 添財伯',
        xPercent: 24,
        yPercent: 58,
        kind: 'npc',
        npcId: 'npc_shiqiuling_grandpa',
      },
      {
        id: 'hs_shiqiuling_boundary',
        label: '竹林隱蔽的「五煤行・同仁炭坑」石界碑',
        xPercent: 42,
        yPercent: 48,
        kind: 'mission',
        requiredTool: 'compass',
        targetBearing: 110,
        missionStepId: 'step_shiqiuling_1',
      },
    ],
    navArrows: [
      { label: '彎腰進入清代狸掘法窄坑道', direction: 'forward', targetSceneId: 'sv_shiqiuling_adit' },
      { label: '返回南榮路鐵道口', direction: 'back', targetSceneId: 'sv_road_renai' },
    ],
  },
  {
    id: 'sv_shiqiuling_adit',
    title: '獅球嶺・志定煤礦清代狸掘古坑道',
    addressLabel: '基隆市仁愛區｜同仁炭坑狹窄坑道內部',
    coords: [25.1212, 121.7367],
    imageUrl: './scenes/shenao_ronglong.jpg',
    atmosphere: 'dark_tunnel',
    isDark: true,
    initialYaw: 90,
    description: '低矮曲折的古坑道伸手不見五指，岩壁仍留有百年前人工一鎬一鑿的歷史痕跡。',
    hotspots: [
      {
        id: 'hs_shiqiuling_carving',
        label: '砂岩頂板手工鑿痕與相思木坑架',
        xPercent: 58,
        yPercent: 46,
        kind: 'mission',
        requiredTool: 'headlamp',
        requiresLight: true,
        missionStepId: 'step_shiqiuling_2',
      },
    ],
    navArrows: [
      { label: '退出坑道回到獅球嶺步道', direction: 'back', targetSceneId: 'sv_shiqiuling_trail' },
    ],
  },

  // 5. 紅淡山三坑煤礦
  {
    id: 'sv_sankeng_alley',
    title: '仁愛區・三坑龍安街炭埕舊軌巷',
    addressLabel: '基隆市仁愛區龍安街｜石硬港炭埕與木村組輕便軌',
    coords: [25.1202, 121.7458],
    imageUrl: './scenes/sankeng_hongdan.jpg',
    atmosphere: 'rainy',
    initialYaw: 185,
    description: '老巷緊依青苔石砌駁坎，路邊竟藏著生鏽的窄軌與運煤台車殘輪——整個社區就建在昔日堆煤的炭埕之上。',
    hotspots: [
      {
        id: 'hs_sankeng_rail',
        label: '木村組輕便鐵軌與生鏽台車殘輪',
        xPercent: 38,
        yPercent: 68,
        kind: 'mission',
        requiredTool: 'uv_camera',
        missionStepId: 'step_sankeng_1',
      },
    ],
    navArrows: [
      { label: '沿巷尾走往紅淡山腳三坑舊口', direction: 'forward', targetSceneId: 'sv_sankeng_portal' },
      { label: '返回龍安街炭埕巷口', direction: 'back', targetSceneId: 'sv_road_sankeng' },
    ],
  },
  {
    id: 'sv_sankeng_portal',
    title: '紅淡山腳・三坑煤礦舊坑口露頭',
    addressLabel: '基隆市仁愛區｜三坑煤礦石底層露頭壁面',
    coords: [25.1197, 121.7463],
    imageUrl: './scenes/sankeng_hongdan.jpg',
    atmosphere: 'misty',
    initialYaw: 235,
    description: '山壁凹處可見昔日三坑礦口外圍駁坎，岩縫間清晰露出烏黑的石底層含煤岩脈。',
    hotspots: [
      {
        id: 'hs_sankeng_outcrop',
        label: '紅淡山腳石底層黑煤露頭',
        xPercent: 64,
        yPercent: 52,
        kind: 'mission',
        requiredTool: 'geology_hammer',
        missionStepId: 'step_sankeng_2',
      },
    ],
    navArrows: [
      { label: '退回龍安街炭埕巷', direction: 'back', targetSceneId: 'sv_sankeng_alley' },
    ],
  },

  // 6. 月眉山大和坑
  {
    id: 'sv_yuemei_shrine',
    title: '信義區・月眉山馬頭觀音靈場參道',
    addressLabel: '基隆市信義區月眉山｜日治礦工馬頭觀音靈場',
    coords: [25.1288, 121.7662],
    imageUrl: './scenes/yuemei_dahe.jpg',
    atmosphere: 'misty',
    initialYaw: 195,
    description: '古老的日式石燈籠與馬頭觀音石碑佇立於幽靜林間，昔日礦工每次下大和坑前都會在此雙手合十祈求平安。',
    hotspots: [
      {
        id: 'hs_yuemei_lantern',
        label: '石燈籠旁通往大和坑主口的秘徑',
        xPercent: 32,
        yPercent: 48,
        kind: 'mission',
        requiredTool: 'compass',
        targetBearing: 65,
        missionStepId: 'step_yuemei_1',
      },
    ],
    navArrows: [
      { label: '前往月眉山大和坑石拱坑道', direction: 'forward', targetSceneId: 'sv_yuemei_tunnel' },
      { label: '返回月眉路登山口', direction: 'back', targetSceneId: 'sv_road_yuemei' },
    ],
  },
  {
    id: 'sv_yuemei_tunnel',
    title: '信義區・月眉山大和坑深層斜坑',
    addressLabel: '基隆市信義區｜田寮港煤田・大和坑遺跡',
    coords: [25.1285, 121.7669],
    imageUrl: './scenes/yuemei_dahe.jpg',
    atmosphere: 'dark_tunnel',
    isDark: true,
    initialYaw: 65,
    description: '高聳石砌拱門內滴水聲迴盪，深斜坑氣流微弱，黑暗岩龕裡似乎藏著老礦工留下的印記。',
    hotspots: [
      {
        id: 'hs_yuemei_gas',
        label: '斜坑口潮濕低窪氣體檢測點',
        xPercent: 52,
        yPercent: 64,
        kind: 'mission',
        requiredTool: 'gas_detector',
        missionStepId: 'step_yuemei_2',
      },
      {
        id: 'hs_yuemei_talisman',
        label: '岩壁凹龕中的礦工祈福符印',
        xPercent: 76,
        yPercent: 44,
        kind: 'mission',
        requiredTool: 'headlamp',
        requiresLight: true,
        missionStepId: 'step_yuemei_3',
      },
    ],
    navArrows: [
      { label: '退回馬頭觀音靈場參道', direction: 'back', targetSceneId: 'sv_yuemei_shrine' },
    ],
  },

  // 7. 深澳坑榮隆煤礦
  {
    id: 'sv_shenao_portal',
    title: '深澳坑・榮隆煤礦主斜坑口',
    addressLabel: '基隆市信義區深澳坑｜榮隆煤礦（1978 收坑）入口',
    coords: [25.1285, 121.7875],
    imageUrl: './scenes/shenao_ronglong.jpg',
    atmosphere: 'rainy',
    initialYaw: 170,
    description: '古老相思木支架發出細微聲響，前方鐵軌直指榮隆煤礦深處——傳聞百年清代古炭柱就在更深層的巷道交會口。',
    hotspots: [
      {
        id: 'hs_shenao_props',
        label: '受壓傾斜的老舊相思木坑架',
        xPercent: 30,
        yPercent: 46,
        kind: 'mission',
        requiredTool: 'grappling_kit',
        missionStepId: 'step_shenao_1',
      },
    ],
    navArrows: [
      { label: '深入地底交會巷道尋找清代炭柱', direction: 'forward', targetSceneId: 'sv_shenao_deep' },
      { label: '返回深澳坑老雜貨店', direction: 'back', targetSceneId: 'sv_road_shenao' },
    ],
  },
  {
    id: 'sv_shenao_deep',
    title: '深澳坑・地底百年清代採炭柱交會室',
    addressLabel: '基隆市信義區｜榮隆煤礦深層清代官礦交會點',
    coords: [25.1281, 121.7882],
    imageUrl: './scenes/shenao_ronglong.jpg',
    atmosphere: 'dark_tunnel',
    isDark: true,
    initialYaw: 200,
    description: '漆黑深處空氣冰涼，頭燈微光外隱約矗立著一根百年前人工開鑿保留的巨大黑煤支撐柱。',
    hotspots: [
      {
        id: 'hs_shenao_pillar',
        label: '矗立黑暗中的巨大清代採炭柱',
        xPercent: 56,
        yPercent: 50,
        kind: 'mission',
        requiredTool: 'headlamp',
        requiresLight: true,
        missionStepId: 'step_shenao_2',
      },
      {
        id: 'hs_shenao_etching',
        label: '炭柱表面的百年前清代工班刻紋',
        xPercent: 64,
        yPercent: 58,
        kind: 'mission',
        requiredTool: 'uv_camera',
        missionStepId: 'step_shenao_3',
      },
    ],
    navArrows: [
      { label: '退回榮隆煤礦主斜坑口', direction: 'back', targetSceneId: 'sv_shenao_portal' },
    ],
  },

  // 8. 暖暖荖寮坑
  {
    id: 'sv_laoliaokeng_trail',
    title: '暖暖・荖寮坑礦業生態園區木棧道',
    addressLabel: '基隆市暖暖區東勢坑｜荖寮坑古道與山坡排煙道',
    coords: [25.0755, 121.7510],
    imageUrl: './scenes/laoliaokeng_boiler.jpg',
    atmosphere: 'misty',
    initialYaw: 225,
    description: '暖暖東勢坑山霧瀰漫，碎石木棧道旁滿是大菁與桫欏蕨類，必須依靠羅盤在濃霧中鎖定山坡上的長條排煙道。',
    hotspots: [
      {
        id: 'hs_laoliaokeng_flue',
        label: '山坡霧氣中的磚造長條排煙道',
        xPercent: 46,
        yPercent: 38,
        kind: 'mission',
        requiredTool: 'compass',
        targetBearing: 155,
        missionStepId: 'step_laoliaokeng_1',
      },
    ],
    navArrows: [
      { label: '沿木棧道前往鍋爐間與石厝遺址', direction: 'forward', targetSceneId: 'sv_laoliaokeng_boiler' },
      { label: '返回東勢溪古道口', direction: 'back', targetSceneId: 'sv_road_dongshi' },
    ],
  },
  {
    id: 'sv_laoliaokeng_boiler',
    title: '暖暖・荖寮坑鍋爐間與礦工石厝遺址',
    addressLabel: '基隆市暖暖區｜百年礦場辦公廳、鍋爐間與石厝群',
    coords: [25.0748, 121.7516],
    imageUrl: './scenes/laoliaokeng_boiler.jpg',
    atmosphere: 'rainy',
    initialYaw: 155,
    description: '石砌鍋爐間與礦場辦公廳殘牆在細雨中顯得古樸沉靜，溪畔仍存礦工家族昔日居住的石厝遺址。',
    hotspots: [
      {
        id: 'hs_laoliaokeng_coal',
        label: '鍋爐間旁遺留的百年高熱值煤塊',
        xPercent: 34,
        yPercent: 64,
        kind: 'mission',
        requiredTool: 'geology_hammer',
        missionStepId: 'step_laoliaokeng_2',
      },
      {
        id: 'hs_laoliaokeng_house',
        label: '溪畔礦工石厝與古大菁藍染池跡',
        xPercent: 74,
        yPercent: 52,
        kind: 'mission',
        requiredTool: 'uv_camera',
        missionStepId: 'step_laoliaokeng_3',
      },
    ],
    navArrows: [
      { label: '退回荖寮坑木棧道岔口', direction: 'back', targetSceneId: 'sv_laoliaokeng_trail' },
    ],
  },

  // 9. 七堵瑪陵坑（瑪西焦炭窯＆福海斷橋）
  {
    id: 'sv_maling_kiln',
    title: '七堵・瑪陵坑瑪西焦炭窯群',
    addressLabel: '基隆市七堵區瑪西里｜瑪西百年蜂巢式焦炭窯',
    coords: [25.1268, 121.6852],
    imageUrl: './scenes/maling_coke_kiln.jpg',
    atmosphere: 'misty',
    initialYaw: 160,
    description: '一座座圓拱磚石砌成的焦炭窯依山而立，彷彿還能嗅到昔日 24 小時悶燒煉焦的熱氣與炭香。',
    hotspots: [
      {
        id: 'hs_maling_vent',
        label: '焦炭窯頂部排氣孔與窯門',
        xPercent: 32,
        yPercent: 50,
        kind: 'mission',
        requiredTool: 'gas_detector',
        missionStepId: 'step_maling_1',
      },
      {
        id: 'hs_maling_coke',
        label: '窯前生煤與銀灰熟焦炭樣本堆',
        xPercent: 48,
        yPercent: 68,
        kind: 'mission',
        requiredTool: 'geology_hammer',
        missionStepId: 'step_maling_2',
      },
    ],
    navArrows: [
      { label: '轉往瑪陵坑溪福海輕鐵斷橋', direction: 'right', targetSceneId: 'sv_maling_bridge' },
      { label: '返回瑪陵坑溪畔驛站', direction: 'back', targetSceneId: 'sv_road_maling' },
    ],
  },
  {
    id: 'sv_maling_bridge',
    title: '七堵・福海輕便鐵道斷橋與運煤台車',
    addressLabel: '基隆市七堵區瑪陵坑溪｜福海運煤橋歷史遺構',
    coords: [25.1274, 121.6845],
    imageUrl: './scenes/maling_coke_kiln.jpg',
    atmosphere: 'sunset_ruin',
    initialYaw: 230,
    description: '橫跨清澈溪流的運煤鐵道斷橋上，仍停放著一輛斑駁的鐵製運煤台車，凝結了阿班嶺黃金年代的記憶。',
    hotspots: [
      {
        id: 'hs_maling_cart',
        label: '斷橋中段的歷史鐵製運煤台車',
        xPercent: 72,
        yPercent: 48,
        kind: 'mission',
        requiredTool: 'grappling_kit',
        missionStepId: 'step_maling_3',
      },
    ],
    navArrows: [
      { label: '退回瑪西焦炭窯群', direction: 'back', targetSceneId: 'sv_maling_kiln' },
    ],
  },

  // 10. 七堵友蚋鹿寮坑與福基煤礦遺跡
  {
    id: 'sv_yourui_bridge',
    title: '七堵・友蚋興化古橋與鹿寮坑輕便站區',
    addressLabel: '基隆市七堵區友蚋生態園區｜興化古橋與運煤鐵道口',
    coords: [25.1112, 121.6695],
    imageUrl: './scenes/yourui_fugi.jpg',
    atmosphere: 'misty',
    initialYaw: 180,
    description: '古樸的石拱興化橋橫跨友蚋溪，前方彎曲深邃的紅磚運煤隧道彷彿時光門戶，通往七堵末代大礦福基煤礦的最終秘錄。',
    hotspots: [
      {
        id: 'hs_yourui_station',
        label: '林蔭後的鹿寮坑輕便車站舊基座',
        xPercent: 74,
        yPercent: 52,
        kind: 'mission',
        requiredTool: 'compass',
        targetBearing: 245,
        missionStepId: 'step_yourui_1',
      },
    ],
    navArrows: [
      { label: '步入鹿寮坑彎曲運煤隧道深處', direction: 'forward', targetSceneId: 'sv_yourui_tunnel' },
      { label: '返回友蚋復興橋口', direction: 'back', targetSceneId: 'sv_road_yourui' },
    ],
  },
  {
    id: 'sv_yourui_tunnel',
    title: '七堵・鹿寮坑運煤隧道與 1988 福基封坑碑',
    addressLabel: '基隆市七堵區｜福基煤礦終章紀念隧道深處',
    coords: [25.1118, 121.6686],
    imageUrl: './scenes/shenao_ronglong.jpg',
    atmosphere: 'dark_tunnel',
    isDark: true,
    initialYaw: 245,
    description: '隧道彎曲伸入黑暗山腹，盡頭立著 1988 年福基煤礦封坑紀念石版，傳說唯有集齊各工具之力才能喚醒《基隆黑金總圖》。',
    hotspots: [
      {
        id: 'hs_yourui_code',
        label: '拱頂福基三班制礦工輪班暗號',
        xPercent: 28,
        yPercent: 40,
        kind: 'mission',
        requiredTool: 'headlamp',
        requiresLight: true,
        missionStepId: 'step_yourui_2',
      },
      {
        id: 'hs_yourui_gas',
        label: '隧道盡頭深井氣體偵測點',
        xPercent: 50,
        yPercent: 64,
        kind: 'mission',
        requiredTool: 'gas_detector',
        missionStepId: 'step_yourui_3',
      },
      {
        id: 'hs_yourui_mastermap',
        label: '1988 福基封坑碑：《基隆黑金總圖》印記',
        xPercent: 74,
        yPercent: 48,
        kind: 'mission',
        requiredTool: 'uv_camera',
        missionStepId: 'step_yourui_4',
      },
    ],
    navArrows: [
      { label: '走出隧道回到興化古橋', direction: 'back', targetSceneId: 'sv_yourui_bridge' },
    ],
  },
];

export const NODE_LANDMARK_PHOTOS: Record<string, string> = {
  node_hq: './scenes/landmarks/keelung_station.jpg',
  node_road_zhongzheng: './scenes/landmarks/zhengbin_port.jpg',
  node_road_badouzi: './scenes/landmarks/badouzi_coast.jpg',
  node_road_zhongshan: './scenes/landmarks/keelung_harbor_west.jpg',
  node_road_daganlin: './scenes/landmarks/daganlin_road.jpg',
  node_road_anle: './scenes/landmarks/dawulun_road.jpg',
  node_road_dawulun: './scenes/landmarks/dawulun_road.jpg',
  node_road_renai: './scenes/landmarks/renai_shiqiuling.jpg',
  node_road_sankeng: './scenes/landmarks/sankeng_station.jpg',
  node_road_xinyi: './scenes/landmarks/tianliao_river.jpg',
  node_road_yuemei: './scenes/landmarks/yuemei_road.jpg',
  node_road_shenao: './scenes/landmarks/shenao_road.jpg',
  node_road_nuannuan: './scenes/landmarks/nuannuan_street.jpg',
  node_road_dongshi: './scenes/laoliaokeng_boiler.jpg',
  node_road_qidu: './scenes/landmarks/qidu_old_station.jpg',
  node_road_maling: './scenes/keelung_mountain_trail.jpg',
  node_road_yourui: './scenes/landmarks/yourui_creek.jpg',
};

// Generate accurate Keelung Street View scenes for HQ and every road node using real Keelung landmark photos!
const ROAD_SCENES: StreetViewScene[] = MAP_NODES.filter((n) => n.type !== 'mine').map((node, index) => {
  const isMountain =
    node.district === '暖暖區' ||
    node.district === '七堵區' ||
    node.id.includes('yuemei') ||
    node.id.includes('dawulun') ||
    node.id.includes('daganlin');

  const navArrows = node.connectedTo.slice(0, 3).map((targetId, idx) => {
    const target = MAP_NODES.find((m) => m.id === targetId);
    const directions: Array<'forward' | 'left' | 'right' | 'back'> = ['forward', 'right', 'left'];
    return {
      label: `前往 ${target ? target.name : targetId}`,
      direction: directions[idx % directions.length],
      targetSceneId: target ? target.streetViewSceneId : 'sv_road_hq',
    };
  });

  const npcHotspots = node.npcIds.map((npcId, i) => ({
    id: `hs_npc_${npcId}`,
    label: '在地人（點擊打聽礦坑提示）',
    xPercent: 40 + i * 22,
    yPercent: 58,
    kind: 'npc' as const,
    npcId,
  }));

  const landmarkPhoto =
    NODE_LANDMARK_PHOTOS[node.id] ||
    (isMountain ? './scenes/keelung_mountain_trail.jpg' : './scenes/keelung_road_harbor.jpg');

  return {
    id: node.streetViewSceneId,
    title: node.name,
    addressLabel: `基隆市${node.district}｜${node.name} 街景實況`,
    coords: node.coords,
    imageUrl: landmarkPhoto,
    atmosphere: isMountain ? 'misty' : index % 2 === 0 ? 'coastal' : 'rainy',
    initialYaw: (index * 47) % 360,
    description: node.description,
    hotspots: npcHotspots,
    navArrows,
  };
});

export const STREET_VIEW_SCENES: StreetViewScene[] = [...MINE_SCENES, ...ROAD_SCENES];

export const STREET_VIEW_MAP: Record<string, StreetViewScene> = STREET_VIEW_SCENES.reduce(
  (acc, scene) => {
    acc[scene.id] = scene;
    return acc;
  },
  {} as Record<string, StreetViewScene>
);
