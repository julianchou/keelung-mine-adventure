export interface NpcSceneMeta {
  npcId: string;
  sceneTitle: string;
  ambientCaption: string;
  photoUrl: string;
  fallbackPhotoUrl: string;
}

export const NPC_SCENES: Record<string, NpcSceneMeta> = {
  npc_hq_curator: {
    npcId: 'npc_hq_curator',
    sceneTitle: '基隆火車站・黑金礦業文史館',
    ambientCaption: '火車進站的廣播聲伴隨展館內的老煤礦照片與百年地圖香氣…',
    photoUrl: './npcs/npc_hq_curator.jpg',
    fallbackPhotoUrl: './scenes/landmarks/keelung_station.jpg',
  },
  npc_zhongzheng_volunteer: {
    npcId: 'npc_zhongzheng_volunteer',
    sceneTitle: '正濱漁港・濱海文史導覽站',
    ambientCaption: '海風拂過彩色漁港屋舍，小晴正整理著 1876 年八斗子官煤導覽手冊…',
    photoUrl: './npcs/npc_zhongzheng_volunteer.jpg',
    fallbackPhotoUrl: './scenes/landmarks/zhengbin_port.jpg',
  },
  npc_badouzi_auntie: {
    npcId: 'npc_badouzi_auntie',
    sceneTitle: '八斗子調和街・美鳳姨傳統早餐店',
    ambientCaption: '煎台傳來蛋餅與蔥抓餅的滋滋聲，熱騰騰的豆漿香氣充滿整間小店…',
    photoUrl: './npcs/npc_badouzi_auntie.jpg',
    fallbackPhotoUrl: './scenes/landmarks/badouzi_coast.jpg',
  },
  npc_zhongshan_retiree: {
    npcId: 'npc_zhongshan_retiree',
    sceneTitle: '中山區中華路・台肥舊廠外圍涼亭',
    ambientCaption: '遠方基隆港西岸起重機緩緩轉動，阿榮伯望著內木山方向回憶往昔…',
    photoUrl: './npcs/npc_zhongshan_retiree.jpg',
    fallbackPhotoUrl: './scenes/landmarks/keelung_harbor_west.jpg',
  },
  npc_daganlin_elder: {
    npcId: 'npc_daganlin_elder',
    sceneTitle: '大竿林・代天宮紅柱牌樓前',
    ambientCaption: '淡淡線香飄過細雨中的廟埕，坤伯笑著指向山腰上的紅磚輕鐵隧道…',
    photoUrl: './npcs/npc_daganlin_elder.jpg',
    fallbackPhotoUrl: './scenes/daganlin_tunnel.jpg',
  },
  npc_anle_hiker: {
    npcId: 'npc_anle_hiker',
    sceneTitle: '安樂區基金一路・西稜古道口',
    ambientCaption: '山風吹過芒草與蕨類，身穿機能雨衣的志豪剛從大武崙山谷踏查回來…',
    photoUrl: './npcs/npc_anle_hiker.jpg',
    fallbackPhotoUrl: './scenes/dawulun_hongyi.jpg',
  },
  npc_dawulun_shop: {
    npcId: 'npc_dawulun_shop',
    sceneTitle: '大武崙武訓街・中崙里古早味柑仔店',
    ambientCaption: '木製糖果罐與懷舊汽水瓶整齊排列，阿珠姐在屋簷下熱情招呼你躲雨…',
    photoUrl: './npcs/npc_dawulun_shop.jpg',
    fallbackPhotoUrl: './scenes/dawulun_hongyi.jpg',
  },
  npc_renai_guide: {
    npcId: 'npc_renai_guide',
    sceneTitle: '仁愛區南榮路・劉銘傳鐵道解說站',
    ambientCaption: '火車轟隆穿過隧道的餘音迴盪山谷，筱涵拿著獅球嶺歷史圖冊向你揮手…',
    photoUrl: './npcs/npc_renai_guide.jpg',
    fallbackPhotoUrl: './scenes/landmarks/renai_shiqiuling.jpg',
  },
  npc_shiqiuling_grandpa: {
    npcId: 'npc_shiqiuling_grandpa',
    sceneTitle: '獅球嶺東側・晨霧竹林青石階',
    ambientCaption: '山嵐在竹葉間流動，每天晨運的添財伯正站在轉角歇腳喝茶…',
    photoUrl: './npcs/npc_shiqiuling_grandpa.jpg',
    fallbackPhotoUrl: './scenes/shiqiuling_zhiding.jpg',
  },
  npc_sankeng_noodle: {
    npcId: 'npc_sankeng_noodle',
    sceneTitle: '三坑龍安街・炭埕老巷旺叔乾麵攤',
    ambientCaption: '大骨高湯白煙嫋嫋，牆上掛著昔日木村組運煤輕便鐵道的老黑白照片…',
    photoUrl: './npcs/npc_sankeng_noodle.jpg',
    fallbackPhotoUrl: './scenes/landmarks/sankeng_station.jpg',
  },
  npc_xinyi_scholar: {
    npcId: 'npc_xinyi_scholar',
    sceneTitle: '信義區田寮河畔・旺牛橋文史走廊',
    ambientCaption: '雨滴輕敲田寮河水面，林老師正翻閱 1905 年田寮港蒸氣採煤史料…',
    photoUrl: './npcs/npc_xinyi_scholar.jpg',
    fallbackPhotoUrl: './scenes/landmarks/tianliao_river.jpg',
  },
  npc_yuemei_keeper: {
    npcId: 'npc_yuemei_keeper',
    sceneTitle: '月眉山・日式馬頭觀音靈場參道',
    ambientCaption: '古老石燈籠旁松柏蒼翠，福伯雙手合十訴說著昔日礦工與馬匹的信仰…',
    photoUrl: './npcs/npc_yuemei_keeper.jpg',
    fallbackPhotoUrl: './scenes/landmarks/yuemei_road.jpg',
  },
  npc_shenao_store: {
    npcId: 'npc_shenao_store',
    sceneTitle: '深澳坑路・簡家老雜貨店騎樓',
    ambientCaption: '騎樓下擺著兩張老藤椅，簡阿伯娓娓道來榮隆煤礦挖通清代炭柱的傳奇…',
    photoUrl: './npcs/npc_shenao_store.jpg',
    fallbackPhotoUrl: './scenes/landmarks/shenao_road.jpg',
  },
  npc_nuannuan_tea: {
    npcId: 'npc_nuannuan_tea',
    sceneTitle: '暖暖老街・百年壺穴清茶行',
    ambientCaption: '茶壺熱氣伴隨烏龍茶香飄散木造茶行，秀英阿嬤親手斟上一杯熱茶…',
    photoUrl: './npcs/npc_nuannuan_tea.jpg',
    fallbackPhotoUrl: './scenes/landmarks/nuannuan_street.jpg',
  },
  npc_dongshi_guide: {
    npcId: 'npc_dongshi_guide',
    sceneTitle: '暖暖東勢溪・荖寮坑古道木棧口',
    ambientCaption: '潺潺溪水與鳥鳴在山谷迴響，生態解說員阿哲指著山嵐中的古道方向…',
    photoUrl: './npcs/npc_dongshi_guide.jpg',
    fallbackPhotoUrl: './scenes/laoliaokeng_boiler.jpg',
  },
  npc_qidu_station: {
    npcId: 'npc_qidu_station',
    sceneTitle: '七堵舊火車站・百年木造月台前',
    ambientCaption: '檜木車站屋簷滴落基隆雨珠，退休站務員國強叔深情望著舊運煤鐵道…',
    photoUrl: './npcs/npc_qidu_station.jpg',
    fallbackPhotoUrl: './scenes/landmarks/qidu_old_station.jpg',
  },
  npc_maling_miner: {
    npcId: 'npc_maling_miner',
    sceneTitle: '七堵瑪陵坑・瑪陵溪畔老礦工涼棚',
    ambientCaption: '翠綠溪谷雲霧繚繞，老礦工陳伯敲著手中銀灰焦炭發出清脆叮噹聲…',
    photoUrl: './npcs/npc_maling_miner.jpg',
    fallbackPhotoUrl: './scenes/maling_coke_kiln.jpg',
  },
  npc_yourui_ranger: {
    npcId: 'npc_yourui_ranger',
    sceneTitle: '七堵友蚋・興化古橋生態巡守站',
    ambientCaption: '友蚋溪水清澈見底，巡守員阿明哥掛著礦工頭燈站在紅磚運煤隧道前…',
    photoUrl: './npcs/npc_yourui_ranger.jpg',
    fallbackPhotoUrl: './scenes/yourui_fugi.jpg',
  },
};
