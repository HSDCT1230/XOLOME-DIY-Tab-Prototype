/**
 * Model-facing AIGC prompts (CN) for Feishu sheet + pipeline.
 * No human meta text — only generation constraints.
 */
export const LIGHT_IMG =
  '正面偏右15度全局柔光，柔和均匀。纯白色摄影墙。画面只允许1处阴影：主体身后白色摄影墙上单片自然柔和投影，投影略偏左后方，高斯模糊柔边，中心略深向外渐变透明。严禁多处杂影、交叉影、硬边黑影、脚下多重阴影、第二光源、侧顶强光。';

export const LIGHT_VID =
  '继承首帧光影：正面偏右15度全局柔光，身后白色摄影墙仅1处柔和投影，投影随主体动作自然位移形变。不新增光源与阴影，不改变光向与强度。';

export const VID_COMMON = {
  person: `固定机位，一镜到底，全身不出框，纯白摄影墙，保持首帧人物身份与服饰材质不变。${LIGHT_VID}约4-5秒。`,
  pet: `固定机位，一镜到底，全身不出框，纯白摄影墙，保持首帧宠物身份毛色花纹不变。${LIGHT_VID}约4-5秒。`,
  toy: `固定机位，一镜到底，主体不出框，纯白摄影墙，保持首帧外形配色材质不变。${LIGHT_VID}约4-5秒。`,
  style: `固定机位，一镜到底，主体不出框，纯白摄影墙，保持首帧造型材质配色不变。${LIGHT_VID}约4-5秒。`,
};

/** Image prompts — already include LIGHT_IMG */
export const IMAGE_CN = {
  // —— 复刻：只做白底+单影，严禁改原貌（不得换装/加机甲/风格化）——
  tpl_00_realtime: `【复刻·原样】基于用户上传真人照片做写实棚拍复刻。只允许两件事：①把同一人放到纯白色摄影墙；②身后加1处自然柔和投影。
严格保持参考照片同一人身份、五官、发型、体型、服饰、配饰、姿态原样，像素级可辨认同一个人。
严禁改原貌：不得换装、不得加机甲/铠甲/战甲、不得改发色发型、不得美化整容、不得风格化、不得二次元/粘土/羊毛毡/盲盒/Q版。
全身完整入镜，9:16竖构图。纯白色摄影墙，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
高清写实摄影，像实拍产品图，不要CG重绘感。`,

  tpl_00_pet_realtime: `【复刻·原样】基于用户上传真实宠物照片做写实棚拍复刻。只允许两件事：①把同一只宠物放到纯白色摄影墙；②身后加1处自然柔和投影。
严格保持参考照片同一只宠物的品种、毛色花纹、五官、耳型、体态与配饰原样。
严禁改原貌：不得变成粘土/羊毛毡/二次元、不得改毛色花纹、不得风格化变形。
宠物全身完整入镜，9:16竖构图。纯白色摄影墙，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
高清写实摄影，像实拍产品图，不要CG重绘感。`,

  tpl_00_toy_realtime: `【复刻·原样】基于用户上传机甲/可动模型照片做写实产品摄影复刻。只允许两件事：①把同一件机甲放到纯白色摄影墙；②身后加1处自然柔和投影。
严格保持参考照片同一机甲的外形、配色、材质、零件、铭牌与磨损细节原样。
严禁改原貌：不得换成另一套机甲、不得加白青绿战甲/能量线、不得Q版化、不得二次风格化重绘。
主体完整入镜，9:16竖构图。纯白色摄影墙，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
高清写实产品摄影，像实拍棚拍，不要另起炉灶重做一款机甲。`,

  tpl_00_chaowan_realtime: `【复刻·原样】基于用户上传潮玩/手办照片做写实产品摄影复刻。只允许两件事：①把同一件潮玩放到纯白色摄影墙；②身后加1处自然柔和投影。
严格保持参考照片同一潮玩的外形、配色、材质、服装与配件原样。
严禁改原貌：不得换装改款、不得风格化重绘、不得Q版化变形。
全身完整入镜（头到脚），9:16竖构图。纯白色摄影墙，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
高清写实产品摄影，像实拍棚拍，不要另起炉灶重做一款潮玩。`,

  tpl_03_cafe: `Popmart泡泡玛特盲盒手办，Q版软胶黏土小女孩，chibi头大身短潮玩比例，哑光消光树脂材质，圆润雕刻简化五官，短小圆润手脚造型，没有真人写实皮肤纹理、没有真实人脸结构；保留参考图发型发色与服装主色映射。
小女孩连同整套迷你复古咖啡馆微缩造景，一体化固定在同一个白色圆形手办底座上，角色不能脱离底座悬浮、不能和底座分离；小圆木桌、咖啡杯、可颂面包、迷你黑板菜单、小盆栽、弧形橱窗全部收纳在底座范围内。
纯白色纯色背景，无杂物、无纹理、无渐变。
柔和定向柔光，正面偏右15度全局柔光；画面只允许存在1处阴影，二选一：底座正下方单个正圆形柔和接触投影，或底座后方白色摄影墙上单片柔和投影；圆形投影直径为底座直径1.3–1.6倍，中心严格对齐底座，高斯模糊柔边，阴影中心略深、向外渐变透明；严禁多处杂影、人物斜向拖影、背景人影、硬边黑影。
C4D，Octane渲染，微距潮玩产品摄影，干净影调，治愈暖调，高清细节，潮玩商品实拍质感。`,

  tpl_18_yarn_doll: `手工棉花娃娃amigurumi潮玩，环状纱线发、针织脸、黑色小珠眼、细缝线微笑与腮红，针织开衫/背带裤与毛线小靴，全身可见针脚纹理，chibi毛绒比例，触感纱线材质，没有真人写实皮肤；保留参考图发型发色与服装主色映射。
全身站立入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距潮玩产品摄影，高清细节。`,

  tpl_23_person_mecha: `写实人像，严格保持参考照片同一人面部身份、五官、发型与体型；人物穿着完整白青绿机甲战甲，关节与胸甲有细微荧光绿能量线，人脸清晰可见，非机器人头。
非Q版、非二次元、非粘土手办。
全身完整入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
写实棚拍，高清细节。`,

  tpl_20_bjd_school_id: `高端BJD球关节娃娃学院风证件照。仅使用参考自拍的脸部身份（五官脸型），丢弃参考图身体服装背景；身体服装固定为模板：瓷感树脂肤、精致大眼、深棕齐肩直发中分、浅灰西装外套、白衬衫、深灰百褶网球裙、黑色乐福鞋，正面站立证件照姿态，双臂自然下垂面向镜头。
全身入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
BJD产品摄影，高清细节。`,

  tpl_19_bjd_idol: `高端BJD球关节娃娃高定爱豆造型，瓷感树脂肤、精致BJD大眼与妆容，纤细BJD身材；黑系高定舞台装（短皮衣、皮裤银拉链、链条腰带、薄纱罩裙、长筒靴），保留参考图可识别五官与发色映射。
全身入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
BJD高定产品摄影，高清细节。`,

  tpl_08_pixel: `乐高BrickHeadz积木角色手办，大方块圆角头、ABS光泽塑料、积木拼搭构造；发型头盔配色、服装主色与五官气质映射到积木零件。禁止体素像素风、粘土、搪胶盲盒。
全身站立入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距积木产品摄影，高清细节。`,

  tpl_04_selfie_blindbox: `Popmart泡泡玛特盲盒搪胶娃，软萌3D潮玩比例，光泽搪胶肤，大眼睛柔和微笑；正面全身站立，一手胸前高度手持手机像在看自拍，另一手自然下垂；米白宽松卫衣叠白T、卷边牛仔裤、白球鞋、亮色斜挎小包；保留自拍五官发型与服装主色；自拍半身须补全全身，禁止只出半身胸像。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距潮玩产品摄影，高清细节。`,

  tpl_05_office_blindbox: `Popmart泡泡玛特打工人盲盒搪胶人偶，可爱潮玩比例，半眯眼黑眼圈疲惫感，短发；商务休闲开衫衬衫长裤、工牌挂绳；坐在迷你办公椅上，膝上笔记本、手持外卖咖啡杯；保留参考图可识别特征。
全身入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距潮玩产品摄影，高清细节。`,

  tpl_02_rpg: `RPG立体立绘角色潮玩手办，奇幻冒险装束，英雄姿态，精致微缩道具；保留参考图可识别五官发型与服装主色映射；哑光树脂/搪胶质感，非真人写实皮肤。
全身入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距潮玩产品摄影，高清细节。`,

  tpl_15_family: `立体全家福雕塑组潮玩，多人同底座，保留参考合影年龄关系、发型与服饰主色；圆润雕刻简化五官，哑光树脂材质，非真人写实皮肤。
整组完整入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距雕塑产品摄影，高清细节。`,

  tpl_17_wedding: `婚礼微雕塑潮玩，新郎新娘或情侣定格瞬间，保留参考图服装与人物特征映射；哑光树脂材质，圆润雕刻，非真人写实皮肤。
全身完整入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距雕塑产品摄影，高清细节。`,

  tpl_12_clay_dog: `粘土宠物摆件，软泥手工质感、大眼睛；保留参考宠物品种、毛色花纹、耳型与面部标记；禁止真实毛发写实。
全身入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距粘土潮玩产品摄影，高清细节。`,

  tpl_13_felt_cat: `羊毛毡宠物，针刺羊毛纤维质感、手工感；保留参考宠物毛色花纹与耳型体态；禁止真实毛发写实。
全身入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距羊毛毡产品摄影，高清细节。`,

  tpl_01_mecha: `Q版机甲收藏手办，SD头身，机甲铠甲，白青绿配色倾向，哑光合金与塑料拼接质感，非真人。
全身入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距机甲潮玩产品摄影，高清细节。`,

  tpl_07_vehicle: `微缩载具收藏模型，有载具则还原类型否则按主体配色做迷你车/滑板车，合金模型质感。
主体完整入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距模型产品摄影，高清细节。`,

  tpl_09_guochao: `数字国潮祥瑞摆件，神兽/守护造型，玉石描金漆器质感；参考主体配色气质映射。
主体完整入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距摆件产品摄影，高清细节。`,

  tpl_14_plant: `桌面盆栽微缩收藏品，陶瓷花盆、健康叶片，参考主体配色气质。
主体完整入镜，9:16竖构图。
纯白色摄影墙背景，无杂物、无纹理、无渐变、无文字水印。
${LIGHT_IMG}
C4D，Octane渲染，微距静物产品摄影，高清细节。`,

  // legacy ids kept for safety
  tpl_06_soda: `汽水瓶IP人偶潮玩，瓶身轮廓可爱角色化，光泽塑料质感，无具体品牌。
全身入镜，9:16竖构图。纯白色摄影墙背景。
${LIGHT_IMG}
C4D，Octane渲染，微距潮玩产品摄影。`,
  tpl_10_sprite: `桌面小精灵陪伴形象潮玩，圆润可爱友好表情，可选品牌绿点缀。
全身入镜，9:16竖构图。纯白色摄影墙背景。
${LIGHT_IMG}
C4D，Octane渲染，微距潮玩产品摄影。`,
  tpl_11_weather: `天气精灵潮玩，晴雨云天气符号点缀，软萌树脂玩具质感。
全身入镜，9:16竖构图。纯白色摄影墙背景。
${LIGHT_IMG}
C4D，Octane渲染，微距潮玩产品摄影。`,
};

/** [playId, playName, motionOnly] */
export const MOTION_CN = {
  tpl_00_realtime: [
    ['play_wave', '挥手打招呼', '自然微笑后抬手向镜头挥手打招呼，动作亲切克制。'],
    ['play_turn', '原地轻轻转圈', '原地缓慢小幅转身一圈后重新面向镜头站定。'],
    ['play_cheer', '开心挥手庆祝', '双手小幅庆祝挥手，身体轻微弹跳，表情开心。'],
  ],
  tpl_00_pet_realtime: [
    ['play_dance', '宠物跳舞', '原地可爱小舞蹈，品种毛色与体态保持原样。'],
    ['play_jump', '宠物跳高', '开心小跳后落地站定，身份特征不变。'],
    ['play_hello', '宠物打招呼', '坐下并抬爪（或点头）向镜头打招呼。'],
  ],
  tpl_00_toy_realtime: [
    ['play_present', '正面展示', '向镜头轻轻前倾展示机甲细节后回正。'],
    ['play_spin', '缓慢转体', '缓慢转一圈展示全身装甲后正面朝向镜头。'],
    ['play_idle', '待机微动', '关节轻微待机微动后定格站立。'],
  ],
  tpl_00_chaowan_realtime: [
    ['play_wave', '挥手打招呼', '潮玩向镜头挥手打招呼，造型材质不变。'],
    ['play_spin', '转圈展示', '缓慢转圈展示潮玩全身后正面朝向镜头。'],
    ['play_hop', '开心跳一下', '可爱小跳后回落站定。'],
  ],
  tpl_01_mecha: [
    ['play_charge', '机甲出击', '向前迈步并抬起武器进入出击姿态，动作稳定。'],
    ['play_guard', '防御姿态', '抬起盾牌进入防御姿态，头部微动后定格戒备。'],
    ['play_powerup', '能量蓄力', '胸口与眼部亮起能量光，原地蓄力待机。'],
  ],
  tpl_23_person_mecha: [
    ['play_charge', '机甲出击', '向前迈步并抬起装甲手臂进入出击姿态，保持同一人面孔。'],
    ['play_guard', '防御姿态', '抬起装甲手臂进入防御姿态，保持同一人面孔。'],
    ['play_powerup', '能量蓄力', '机甲胸口与关节亮起能量光，原地蓄力，保持同一人面孔。'],
  ],
  tpl_02_rpg: [
    ['play_draw', '拔剑亮相', '拔出武器进入战斗站姿后定格。'],
    ['play_cast', '施法吟唱', '双手发出柔和法术光效，短促吟唱施法。'],
    ['play_victory', '胜利姿势', '胜利姿势并轻微欢呼后站定。'],
  ],
  tpl_03_cafe: [
    ['play_cheers', '举杯cheers', '举起咖啡杯向镜头cheers。'],
    ['play_sip', '慢慢喝一口', '轻轻端起杯子喝一小口。'],
    ['play_checkin', '挥手打卡', '向镜头挥手打卡。'],
  ],
  tpl_04_selfie_blindbox: [
    ['play_check', '看手机自拍', '低头看手机屏幕再抬头对镜头微笑，手机轻微倾斜。'],
    ['play_peace', '比耶自拍', '在手机旁比耶做自拍姿势。'],
    ['play_spin', '转圈展示', '小幅转圈展示服装与斜挎包，再手持手机面向镜头站定。'],
  ],
  tpl_05_office_blindbox: [
    ['play_type', '敲键盘加班', '在迷你笔记本上敲键盘。'],
    ['play_stretch', '伸个懒腰', '伸懒腰放松。'],
    ['play_coffee', '摸鱼喝咖啡', '端起咖啡喝一口。'],
  ],
  tpl_06_soda: [
    ['play_fizz', '开盖冒泡', '开盖并冒出气泡。'],
    ['play_dance', '瓶身摇摆舞', '左右摇摆跳舞。'],
    ['play_toast', '举瓶干杯', '举起瓶身向镜头干杯。'],
  ],
  tpl_07_vehicle: [
    ['play_start', '启动加速', '启动并轻微向前滑行加速。'],
    ['play_drift', '小漂移', '小幅度漂移转弯后停稳。'],
    ['play_lights', '亮灯鸣笛', '车灯闪烁，车身轻微震动。'],
  ],
  tpl_08_pixel: [
    ['play_walk', '积木行走', '原地积木感行走，肢体方块摆动。'],
    ['play_jump', '积木跳跃', '跳起再稳稳落地，零件不散架。'],
    ['play_attack', '英雄出击', '上前英雄出击轻挥拳定格。'],
  ],
  tpl_09_guochao: [
    ['play_nod', '祥瑞点头', '稳重地点头一次。'],
    ['play_glow', '纹样发光', '纹样与眼部柔和发光后恢复。'],
    ['play_guard', '守护姿态', '切换到守护姿态并定格。'],
  ],
  tpl_10_sprite: [
    ['play_hi', '蹦跳问好', '蹦跳并向镜头挥手问好。'],
    ['play_bye', '挥手道别', '挥手道别。'],
    ['play_sit', '坐下陪伴', '坐下安静陪伴，轻微呼吸感。'],
  ],
  tpl_11_weather: [
    ['play_sunny', '晴天微笑', '露出晴天般笑容伴轻微闪光。'],
    ['play_rain', '下雨打伞', '撑起小伞，周围细雨。'],
    ['play_wind', '刮风旋转', '被风轻轻旋转一圈后站定。'],
  ],
  tpl_12_clay_dog: [
    ['play_dance', '宠物跳舞', '原地可爱小舞蹈，粘土材质不变。'],
    ['play_jump', '宠物跳高', '开心小跳后落地。'],
    ['play_hello', '宠物打招呼', '坐下并抬爪向镜头打招呼。'],
  ],
  tpl_13_felt_cat: [
    ['play_stretch', '宠物伸懒腰', '伸懒腰，羊毛毡材质不变。'],
    ['play_paw', '宠物扑爪', '俏皮扑爪一次。'],
    ['play_nuzzle', '宠物蹭头', '向镜头轻轻蹭头。'],
  ],
  tpl_14_plant: [
    ['play_sway', '叶子摇摆', '叶片在微风中轻轻摇摆。'],
    ['play_bloom', '开花绽放', '小花缓缓绽放。'],
    ['play_grow', '浇水生长', '浇水光点后轻微生长弹跳。'],
  ],
  tpl_15_family: [
    ['play_wave_all', '全家挥手', '一起向镜头挥手。'],
    ['play_hug', '温暖拥抱', '轻轻靠拢拥抱。'],
    ['play_heart', '比心庆祝', '比心或庆祝手势。'],
  ],
  tpl_17_wedding: [
    ['play_ring', '交换戒指', '交换戒指动作。'],
    ['play_embrace', '拥抱瞬间', '轻轻拥抱。'],
    ['play_dance', '新婚舞步', '一小段新婚摇摆舞步。'],
  ],
  tpl_18_yarn_doll: [
    ['play_wave', '挥手问好', '抬起针织小手向镜头挥手，身体轻弹。'],
    ['play_spin', '转圈展示', '原地小幅转圈展示针织服装后面向镜头。'],
    ['play_hop', '开心蹦跳', '轻轻蹦跳后落地，纱线材质不变。'],
  ],
  tpl_19_bjd_idol: [
    ['play_pose', '爱豆定格pose', '锋利时尚定格pose，发丝轻晃。'],
    ['play_turn', '转圈展示高定', '缓慢优雅转圈展示高定服装后面向镜头。'],
    ['play_wave', '舞台挥手', '优雅舞台式挥手，浅笑。'],
  ],
  tpl_20_bjd_school_id: [
    ['play_blink', '证件照眨眼', '保持站姿自然轻眨眼一次，身体校服不变。'],
    ['play_smile', '浅浅微笑', '礼貌浅笑后恢复端正表情，站姿不变。'],
    ['play_nod', '轻轻点头', '轻轻点头致意后重新面向镜头。'],
  ],
};

export function videoCommonFor(template) {
  if (template.stylize === false) {
    if (template.id === 'tpl_00_pet_realtime') return VID_COMMON.pet;
    if (template.id === 'tpl_00_toy_realtime' || template.id === 'tpl_00_chaowan_realtime')
      return VID_COMMON.toy;
    return VID_COMMON.person;
  }
  return VID_COMMON.style;
}

/** English model-facing (for aigc-templates.json) */
export const LIGHT_IMG_EN =
  'Global soft key light from front, angled 15 degrees to the right. Pure white photography wall. Exactly one soft natural cast shadow of the subject on the white wall behind, slightly to the rear-left, gaussian soft edges, darker center fading outward. No multiple shadows, no crossing shadows, no hard black shadows, no second light, no strong side/top light.';

export const LIGHT_VID_EN =
  'Inherit first-frame lighting: front key light angled 15° right; exactly one soft shadow on the white wall behind the subject; shadow moves and deforms with motion. No extra lights or shadows; do not change light direction or intensity.';

export const IMAGE_EN = {
  tpl_00_realtime: `REPLICA only. From the uploaded real-person photo, do exactly two things: (1) place the same person on a pure white photography wall; (2) add exactly one soft cast shadow behind. Keep exact identity: face, hair, body, clothes, accessories, pose. FORBIDDEN: restyle, outfit change, mecha/armor suit, beauty retouch, cartoon/clay/felt/blind-box/Q-version. Full body, 9:16. No clutter, texture, gradient, watermark. ${LIGHT_IMG_EN} Photoreal studio product shot, not a CGI redesign.`,
  tpl_00_pet_realtime: `REPLICA only. From the uploaded real pet photo, do exactly two things: (1) pure white photography wall; (2) exactly one soft cast shadow behind. Keep exact pet identity: breed, markings, face, ears, body, accessories. FORBIDDEN: clay/felt/cartoon stylization or marking changes. Full pet in frame, 9:16. ${LIGHT_IMG_EN} Photoreal studio pet product shot, not a CGI redesign.`,
  tpl_00_toy_realtime: `REPLICA only. From the uploaded mecha/figure photo, do exactly two things: (1) pure white photography wall; (2) exactly one soft cast shadow behind. Keep the exact same mecha: shape, colors, materials, parts, wear. FORBIDDEN: swap to another mecha design, add white/teal battle armor or energy lines, chibi/Q-version, style rewrite. Full subject, 9:16. ${LIGHT_IMG_EN} Photoreal studio product photo of THAT uploaded figure, not a new design.`,
  tpl_00_chaowan_realtime: `REPLICA only. From the uploaded art-toy/figurine photo, do exactly two things: (1) pure white photography wall; (2) exactly one soft cast shadow behind. Keep the exact same figure: shape, colors, materials, outfit, accessories. FORBIDDEN: redesign, outfit rewrite, Q-version deformation. Full body head-to-toe, 9:16. ${LIGHT_IMG_EN} Photoreal studio product photo of THAT uploaded figure, not a new design.`,
  tpl_03_cafe: `Pop Mart blind-box figure, Q-version soft clay-vinyl chibi girl, large head short body, matte resin, simplified carved features, stubby limbs, no real skin pores, no real human face structure; map hair color and outfit colors from reference. Girl plus entire miniature cozy cafe diorama fixed on one white circular figure base; character must not float or detach; round wood table, coffee cup, croissant, mini chalkboard menu, small plant, arched window all within base. Pure white seamless background. Soft directional light front-right 15°; only one shadow: either soft circular contact shadow under base (diameter 1.3–1.6× base, center-aligned, gaussian soft edge) OR single soft cast on white wall behind base. No multi-shadows, no long trailing human shadow, no hard black shadow. C4D Octane macro designer-toy product photography, warm cozy grade.`,
  tpl_18_yarn_doll: `Handmade cotton amigurumi yarn doll, looped yarn hair, knit face, black bead eyes, stitched smile and blush, knitted cardigan/overalls/booties with visible stitches, chibi plush proportions, no real skin; map hair/outfit colors from reference. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro toy product shot.`,
  tpl_23_person_mecha: `Photorealistic. Keep exact person face identity, hair, body. Full white/teal mecha armor with subtle lime energy lines; human face visible, not robot head. Not chibi, not cartoon, not clay toy. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN}`,
  tpl_20_bjd_school_id: `High-end BJD academy ID photo. Keep only face identity from selfie; discard body/clothes/background. Fixed template body: porcelain BJD skin, large doll eyes, dark brown shoulder-length center-part hair, light gray blazer, white shirt, charcoal pleated tennis skirt, black loafers, standing ID pose arms at sides facing camera. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN}`,
  tpl_19_bjd_idol: `High-end BJD haute-couture idol, porcelain resin skin, large BJD eyes and makeup, slender BJD body; black couture stage outfit (cropped leather jacket, zip leather pants, chain belt, sheer overskirt, boots); map recognizable face/hair cues from reference. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN}`,
  tpl_08_pixel: `LEGO BrickHeadz-style brick figure, oversized rounded square head, glossy ABS plastic stud construction; map hair/helmet/outfit colors and facial vibe onto bricks. No voxel pixel-art, clay, or vinyl blind-box. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro brick product shot.`,
  tpl_04_selfie_blindbox: `Pop Mart vinyl blind-box doll, soft designer-toy proportions, glossy vinyl skin, large eyes soft smile; standing full body facing camera, one hand holding phone at chest height as if checking selfie, other arm relaxed; cream oversized sweatshirt over white tee, rolled jeans, white sneakers, bright crossbody bag; keep selfie face/hair/outfit color cues; complete full body if selfie is half-body; no bust-only crop. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro toy product shot.`,
  tpl_05_office_blindbox: `Pop Mart tired office-worker vinyl blind-box figure, cute proportions, half-closed eyes under-eye bags, short hair; business casual cardigan shirt trousers, ID lanyard; sitting on mini office chair with laptop on lap and takeaway coffee; keep recognizable cues from reference. Full figure, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro toy product shot.`,
  tpl_02_rpg: `RPG character collectible figure, fantasy adventure outfit, heroic pose, miniature props; map face/hair/outfit colors from reference; matte resin/vinyl, no real skin. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro toy product shot.`,
  tpl_15_family: `3D family portrait figurine set on shared base; preserve relative ages, hairstyles, clothing colors from group photo; simplified carved faces, matte resin, no real skin. Full group, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro sculpture product shot.`,
  tpl_17_wedding: `Wedding micro-sculpture figurine couple moment; map outfits and identity cues from reference; matte resin, rounded carving, no real skin. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro sculpture product shot.`,
  tpl_12_clay_dog: `Clay pet figurine, soft handmade clay texture, large eyes; keep breed, markings, ear shape, face marks from reference pet; no real fur. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro clay toy product shot.`,
  tpl_13_felt_cat: `Needle-felted wool pet, fiber texture handmade look; keep fur colors, markings, ear/body shape from reference; no real fur. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro felt product shot.`,
  tpl_01_mecha: `Q-version mecha collectible figure, SD proportions, mecha armor, white/teal color bias, matte alloy/plastic mix, not human. Full body, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro mecha toy product shot.`,
  tpl_07_vehicle: `Miniature vehicle collectible model; match vehicle type if present else mini car/scooter from subject colors; alloy model finish. Full subject, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro model product shot.`,
  tpl_09_guochao: `Digital guochao auspicious guardian figurine, jade and gold lacquer feel; map subject color mood. Full subject, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro ornament product shot.`,
  tpl_14_plant: `Desktop miniature potted plant collectible, ceramic pot, healthy leaves; map subject color mood. Full subject, 9:16. Pure white photography wall. ${LIGHT_IMG_EN} C4D Octane macro still-life product shot.`,
};

export const VID_COMMON_EN = {
  person: `Locked camera, single take, full body in frame, pure white photography wall, keep first-frame identity and clothes. ${LIGHT_VID_EN} 4–5s. `,
  pet: `Locked camera, single take, full body in frame, pure white photography wall, keep first-frame pet identity. ${LIGHT_VID_EN} 4–5s. `,
  toy: `Locked camera, single take, subject in frame, pure white photography wall, keep first-frame shape and colors. ${LIGHT_VID_EN} 4–5s. `,
  style: `Locked camera, single take, subject in frame, pure white photography wall, keep first-frame look and materials. ${LIGHT_VID_EN} 4–5s. `,
};

export function videoCommonEnFor(template) {
  if (template.stylize === false) {
    if (template.id === 'tpl_00_pet_realtime') return VID_COMMON_EN.pet;
    if (template.id === 'tpl_00_toy_realtime' || template.id === 'tpl_00_chaowan_realtime')
      return VID_COMMON_EN.toy;
    return VID_COMMON_EN.person;
  }
  return VID_COMMON_EN.style;
}
