/**
 * Fix inactive style-card gray-out (consistent B/W look).
 * Active: 4 replicas + Card/person/02 变身机甲 only.
 *
 * Approach (reliable in Figma):
 * 1) COLOR-blend gray overlay on CoverWrap → true desaturate
 * 2) Soft NORMAL gray wash → flatten contrast
 * 3) Mute brand-green accents to gray
 * 4) Compact white-on-charcoal「未启用」badge
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';
import { SHIP_TEMPLATE_IDS } from '../hub-taxonomy.mjs';

const RPC = 'http://127.0.0.1:3055/rpc';

const CARD_TO_ID = {
  'Card/person/01 变身棉花娃娃': 'tpl_18_yarn_doll',
  'Card/person/02 变身机甲': 'tpl_23_person_mecha',
  'Card/person/03 变身bjd学院风证件照': 'tpl_20_bjd_school_id',
  'Card/person/04 变身bjd高定爱豆': 'tpl_19_bjd_idol',
  'Card/person/05 变身乐高角色': 'tpl_08_pixel',
  'Card/person/06 变身自拍盲盒': 'tpl_04_selfie_blindbox',
  'Card/person/07 变身打工人盲盒': 'tpl_05_office_blindbox',
  'Card/person/08 变身RPG角色': 'tpl_02_rpg',
  'Card/person/09 变身咖啡店打卡': 'tpl_03_cafe',
  'Card/person/10 变身立体全家福': 'tpl_15_family',
  'Card/person/11 变身婚礼微雕塑': 'tpl_17_wedding',
  'Card/pet/01 粘土宠物': 'tpl_12_clay_dog',
  'Card/pet/02 羊毛毡宠物': 'tpl_13_felt_cat',
  'Card/toy/01 Q版机甲': 'tpl_01_mecha',
  'Card/toy/02 微缩载具': 'tpl_07_vehicle',
  'Card/toy/03 数字国潮摆件': 'tpl_09_guochao',
  'Card/toy/04 桌面盆栽': 'tpl_14_plant',
};

const GREEN = { r: 0.43137255, g: 0.78039217, b: 0.23137255 };
const MUTED = { r: 0.55, g: 0.55, b: 0.55 };
const INK = { r: 0.35, g: 0.35, b: 0.35 };
const WHITE = { r: 1, g: 1, b: 1 };

async function rpc(toolName, args = {}) {
  const requestId = randomUUID();
  const body = encode({ requestId, toolName, args });
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'content-type': 'application/msgpack', host: '127.0.0.1:3055' },
    body,
  });
  const decoded = decode(Buffer.from(await res.arrayBuffer()));
  if (decoded.kind === 'err') throw new Error(`${toolName}: ${decoded.message}`);
  return decoded.result;
}

function isInactiveOverlay(name) {
  const n = String(name || '');
  return (
    n.startsWith('Dim/未启用') ||
    n === 'Badge/未启用' ||
    n.startsWith('Wash/未启用') ||
    n.startsWith('Gray/未启用')
  );
}

async function wipeOverlays(parentId) {
  const node = (await rpc('get_node', { nodeId: parentId })).node;
  const kill = (node.children || []).filter((c) => isInactiveOverlay(c.name)).map((c) => c.id);
  if (kill.length) await rpc('delete_nodes', { nodeIds: kill });
}

async function muteGreens(rootId) {
  const node = (await rpc('get_node', { nodeId: rootId })).node;
  const stack = [node];
  while (stack.length) {
    const cur = stack.pop();
    for (const c of cur.children || []) {
      stack.push(c);
      if (c.type !== 'TEXT') continue;
      const fills = c.fills || [];
      const solid = fills.find((f) => f.type === 'SOLID' && f.visible !== false);
      if (!solid?.color) continue;
      const { r, g, b } = solid.color;
      // brand green-ish → muted gray
      const isGreen =
        g > 0.55 && g > r + 0.15 && g > b + 0.15 && Math.abs(g - GREEN.g) < 0.25;
      if (isGreen) {
        await rpc('set_fills', {
          nodeId: c.id,
          fills: [{ type: 'SOLID', color: MUTED }],
        });
      }
    }
  }
}

async function restoreGreens(rootId) {
  const node = (await rpc('get_node', { nodeId: rootId })).node;
  const stack = [node];
  while (stack.length) {
    const cur = stack.pop();
    for (const c of cur.children || []) {
      stack.push(c);
      if (c.type !== 'TEXT') continue;
      const name = String(c.name || '');
      const chars = String(c.characters || '');
      // Meta index like "02" or Badge「变身」
      if (name === '变身' || chars === '变身' || /^\d{2}$/.test(chars) || /^\d{2}$/.test(name)) {
        await rpc('set_fills', {
          nodeId: c.id,
          fills: [{ type: 'SOLID', color: GREEN }],
        });
      }
    }
  }
}

async function addGrayLayers(coverId, w, h) {
  // 1) COLOR blend = true desaturate (hue stripped)
  const gray = await rpc('create_frame', {
    name: 'Gray/未启用',
    parentId: coverId,
    width: w,
    height: h,
  });
  await rpc('set_fills', {
    nodeId: gray.nodeId,
    fills: [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }],
  });
  await rpc('set_blend_mode', { nodeId: gray.nodeId, blendMode: 'COLOR' });
  await rpc('set_opacity', { nodeId: gray.nodeId, opacity: 1 });
  await rpc('resize_nodes', { nodeIds: [gray.nodeId], width: w, height: h });
  await rpc('set_position', { nodeId: gray.nodeId, x: 0, y: 0 });

  // 2) Soft wash so it reads as disabled, not just B/W photo
  const wash = await rpc('create_frame', {
    name: 'Wash/未启用',
    parentId: coverId,
    width: w,
    height: h,
  });
  await rpc('set_fills', {
    nodeId: wash.nodeId,
    fills: [{ type: 'SOLID', color: { r: 0.92, g: 0.92, b: 0.93 } }],
  });
  await rpc('set_opacity', { nodeId: wash.nodeId, opacity: 0.28 });
  await rpc('resize_nodes', { nodeIds: [wash.nodeId], width: w, height: h });
  await rpc('set_position', { nodeId: wash.nodeId, x: 0, y: 0 });

  return { grayId: gray.nodeId, washId: wash.nodeId };
}

async function addOffBadge(coverId) {
  const badge = await rpc('create_frame', { name: 'Badge/未启用', parentId: coverId });
  await rpc('set_fills', {
    nodeId: badge.nodeId,
    fills: [{ type: 'SOLID', color: INK }],
  });
  await rpc('set_corner_radius', { nodeId: badge.nodeId, radius: 8 });
  await rpc('set_auto_layout', {
    nodeId: badge.nodeId,
    layoutMode: 'HORIZONTAL',
    paddingLeft: 8,
    paddingRight: 8,
    paddingTop: 3,
    paddingBottom: 3,
    counterAxisAlignItems: 'CENTER',
    primaryAxisAlignItems: 'CENTER',
  });
  const t = await rpc('create_text', {
    parentId: badge.nodeId,
    characters: '未启用',
    fontSize: 10,
  });
  await rpc('set_text_properties', {
    nodeId: t.nodeId,
    fontName: { family: 'Microsoft YaHei', style: 'Bold' },
    fontSize: 10,
    textAutoResize: 'WIDTH_AND_HEIGHT',
  });
  await rpc('set_fills', {
    nodeId: t.nodeId,
    fills: [{ type: 'SOLID', color: WHITE }],
  });
  await rpc('set_layout_props', {
    nodeId: badge.nodeId,
    layoutSizingHorizontal: 'HUG',
    layoutSizingVertical: 'HUG',
  });
  // Force compact size if hug misbehaves
  const b = (await rpc('get_node', { nodeId: badge.nodeId })).node;
  if ((b.height || 0) > 28 || (b.width || 0) > 80) {
    await rpc('resize_nodes', { nodeIds: [badge.nodeId], width: 46, height: 20 });
  }
  await rpc('set_position', { nodeId: badge.nodeId, x: 8, y: 8 });
  // Keep badge on top
  const cover = (await rpc('get_node', { nodeId: coverId })).node;
  const top = (cover.children || []).length - 1;
  await rpc('reorder_nodes', { nodeIds: [badge.nodeId], index: Math.max(0, top) });
  return badge.nodeId;
}

async function clearCard(card) {
  await rpc('set_opacity', { nodeId: card.id, opacity: 1 });
  await wipeOverlays(card.id);
  const node = (await rpc('get_node', { nodeId: card.id })).node;
  const cover = (node.children || []).find((c) => String(c.name || '').startsWith('CoverWrap'));
  if (cover) await wipeOverlays(cover.id);
}

async function dimCard(card) {
  await clearCard(card);
  const node = (await rpc('get_node', { nodeId: card.id })).node;
  const cover = (node.children || []).find((c) => String(c.name || '').startsWith('CoverWrap'));
  if (!cover) return { name: card.name, ok: false, reason: 'no CoverWrap' };

  const coverNode = (await rpc('get_node', { nodeId: cover.id })).node;
  const w = Math.round(coverNode.width || 181);
  const h = Math.round(coverNode.height || 200);

  await addGrayLayers(cover.id, w, h);
  await addOffBadge(cover.id);
  await muteGreens(card.id);
  // Whole card slightly faded (text + chrome) — cover already B/W
  await rpc('set_opacity', { nodeId: card.id, opacity: 0.78 });

  return { name: card.name, ok: true, w, h };
}

async function main() {
  const found = (await rpc('search_nodes', { name: 'Card/', type: 'FRAME' })).nodes || [];
  const cards = found.filter((n) => String(n.name || '').startsWith('Card/'));
  const dimmed = [];
  const kept = [];
  const failed = [];

  for (const card of cards) {
    const tid = CARD_TO_ID[card.name];
    const ship = tid ? SHIP_TEMPLATE_IDS.has(tid) : false;
    if (ship) {
      await clearCard(card);
      await restoreGreens(card.id);
      kept.push(card.name);
      continue;
    }
    const r = await dimCard(card);
    if (r.ok) dimmed.push(r.name);
    else failed.push(r);
  }

  console.log(
    JSON.stringify(
      {
        found: cards.length,
        kept: [...new Set(kept)],
        dimmedCount: dimmed.length,
        dimmedSample: [...new Set(dimmed)].slice(0, 8),
        failed,
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
