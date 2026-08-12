/**
 * DIY v2 IA：
 * 一级：三大类入口（真人/宠物/玩具）
 * 二级：首位突出「复刻」（玩具可多复刻：机甲 + 潮玩）+ 变身风格瀑布流
 * 三级：上传制作
 */

/** @typedef {{ n: string, name: string, displayName?: string, file: string, id: string, h: number, stylize: boolean, ship?: boolean, inputNote?: string, fit?: 'cover' | 'contain', guide?: string, replicaBlurb?: string, slug?: string }} HubTemplate */

/** 本期上线：四类复刻 + 真人变身机甲；其余瀑布流卡片灰显保留。 */
export const SHIP_TEMPLATE_IDS = new Set([
  'tpl_00_realtime',
  'tpl_00_pet_realtime',
  'tpl_00_toy_realtime',
  'tpl_00_chaowan_realtime',
  'tpl_23_person_mecha',
]);

export function isShipTemplate(t) {
  return SHIP_TEMPLATE_IDS.has(t.id ?? t);
}

/** @type {{ id: string, name: string, tag: string, blurb: string, replicaBlurb: string, cover: string, cta: string, templates: HubTemplate[] }[]} */
export const HUBS = [
  {
    id: 'person',
    name: '真人全息动态',
    tag: '真人',
    blurb: '复刻原貌，或一键变身',
    replicaBlurb: '一键将真人缩小成动态的3D立体版，瞬间进入全息舱',
    cover: 'hub-banner-person.png',
    cta: '玩一下',
    templates: [
      {
        n: '00',
        name: '真人复刻',
        displayName: '原比例全息动态',
        file: 'diy-realtime-person-clean.png',
        id: 'tpl_00_realtime',
        slug: 'realtime',
        h: 228,
        stylize: false,
        ship: true,
        guide: 'guide-person.png',
        inputNote: '真人清晰照片；无风格化，白底单影复刻',
      },
      { n: '01', name: '变身棉花娃娃', file: 'tpl-20-yarn-doll.png', id: 'tpl_18_yarn_doll', h: 236, stylize: true, ship: false },
      {
        n: '02',
        name: '变身机甲',
        file: 'tpl-23-person-mecha.png',
        id: 'tpl_23_person_mecha',
        h: 252,
        stylize: true,
        ship: true,
        inputNote: '真人照片；写实机甲战甲穿在真人身上，保留五官身份',
      },
      {
        n: '03',
        name: '变身bjd学院风证件照',
        file: 'tpl-22-bjd-school-id.png',
        id: 'tpl_20_bjd_school_id',
        h: 252,
        stylize: true,
        ship: false,
      },
      {
        n: '04',
        name: '变身bjd高定爱豆',
        file: 'tpl-21-bjd-idol.png',
        id: 'tpl_19_bjd_idol',
        h: 252,
        stylize: true,
        ship: false,
      },
      { n: '05', name: '变身乐高角色', file: 'tpl-10-pixel.png', id: 'tpl_08_pixel', h: 256, stylize: true, ship: false },
      { n: '06', name: '变身自拍盲盒', file: 'tpl-05-blindbox.png', id: 'tpl_04_selfie_blindbox', h: 256, stylize: true, ship: false },
      { n: '07', name: '变身打工人盲盒', file: 'tpl-16-office.png', id: 'tpl_05_office_blindbox', h: 256, stylize: true, ship: false },
      { n: '08', name: '变身RPG角色', file: 'tpl-11-rpg.png', id: 'tpl_02_rpg', h: 256, stylize: true, ship: false },
      { n: '09', name: '变身咖啡店打卡', file: 'tpl-19-cafe.png', id: 'tpl_03_cafe', h: 244, stylize: true, ship: false },
      { n: '10', name: '变身立体全家福', file: 'tpl-01-family.png', id: 'tpl_15_family', h: 236, stylize: true, ship: false },
      { n: '11', name: '变身婚礼微雕塑', file: 'tpl-13-wedding.png', id: 'tpl_17_wedding', h: 236, stylize: true, ship: false },
    ],
  },
  {
    id: 'pet',
    name: '宠物全息动态',
    tag: '宠物',
    blurb: '萌宠复刻与风格变身',
    replicaBlurb: '一键将宠物缩小成动态的3D立体版，瞬间进入全息舱',
    cover: 'hub-banner-pet.png',
    cta: '玩一下',
    templates: [
      {
        n: '00',
        name: '宠物复刻',
        displayName: '宠物全息动态',
        file: 'diy-realtime-pet-clean.png',
        id: 'tpl_00_pet_realtime',
        slug: 'realtime',
        h: 228,
        stylize: false,
        ship: true,
        guide: 'guide-pet.png',
        inputNote: '真实宠物照片；无风格化，白底单影复刻',
      },
      { n: '01', name: '粘土宠物', file: 'tpl-03-clay-dog.png', id: 'tpl_12_clay_dog', h: 248, stylize: true, fit: 'cover', ship: false },
      { n: '02', name: '羊毛毡宠物', file: 'tpl-04-felt-cat.png', id: 'tpl_13_felt_cat', h: 248, stylize: true, fit: 'cover', ship: false },
    ],
  },
  {
    id: 'toy',
    name: '玩具全息动态',
    tag: '玩具',
    blurb: '物件动态，一键全息',
    replicaBlurb: '一键将玩具缩小成动态的3D立体版，瞬间进入全息舱',
    cover: 'hub-banner-toy.png',
    cta: '玩一下',
    templates: [
      {
        n: '00',
        name: '机甲复刻',
        displayName: '机甲全息动态',
        file: 'diy-realtime-toy-clean.png',
        id: 'tpl_00_toy_realtime',
        slug: 'mecha',
        h: 228,
        stylize: false,
        ship: true,
        guide: 'guide-toy.png',
        replicaBlurb: '一键将机甲缩小成动态的3D立体版，瞬间进入全息舱',
        inputNote: '机甲/可动模型清晰照片；无风格化，白底单影复刻',
      },
      {
        n: '00b',
        name: '潮玩复刻',
        displayName: '潮玩全息动态',
        file: 'diy-realtime-chaowan-clean.png',
        id: 'tpl_00_chaowan_realtime',
        slug: 'chaowan',
        h: 228,
        stylize: false,
        ship: true,
        guide: 'guide-chaowan.png',
        replicaBlurb: '一键将潮玩缩小成动态的3D立体版，瞬间进入全息舱',
        inputNote: '潮玩/手办清晰照片；无风格化，白底单影复刻',
      },
      {
        n: '01',
        name: 'Q版机甲',
        file: 'tpl-17-mecha.png',
        id: 'tpl_01_mecha',
        h: 256,
        stylize: true,
        ship: false,
        fit: 'contain',
        inputNote: '玩具/角色照；Q版机甲收藏手办风',
      },
      {
        n: '02',
        name: '微缩载具',
        file: 'tpl-12-vehicle-full.png',
        id: 'tpl_07_vehicle',
        h: 148,
        stylize: true,
        ship: false,
        fit: 'contain',
        inputNote: '载具/物件照；微缩模型全貌展示',
      },
      {
        n: '03',
        name: '数字国潮摆件',
        file: 'tpl-06-guochao.png',
        id: 'tpl_09_guochao',
        h: 236,
        stylize: true,
        ship: false,
        fit: 'contain',
      },
      {
        n: '04',
        name: '桌面盆栽',
        file: 'tpl-09-season.png',
        id: 'tpl_14_plant',
        h: 212,
        stylize: true,
        ship: false,
        fit: 'contain',
      },
    ],
  },
];

export function allTemplates() {
  return HUBS.flatMap((h) => h.templates.map((t) => ({ ...t, hub: h.id, hubName: h.name, cat: h.tag })));
}

export function replicaOf(hub) {
  return hub.templates.find((t) => t.stylize === false) || hub.templates[0];
}

/** All 复刻 entries (toy hub has mecha + chaowan). */
export function replicasOf(hub) {
  const list = hub.templates.filter((t) => t.stylize === false);
  return list.length ? list : [hub.templates[0]];
}

export function stylizeOf(hub) {
  return hub.templates.filter((t) => t.stylize !== false);
}
