/**
 * Restyle homepage 「示例作品」 to match the three hub cards:
 * one studio mosaic, mint info bar, Bold title, green 「看看」 pill.
 * Keeps Hub/examples + CTA/Hub/examples ids so Prototype reactions stay.
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RPC = 'http://127.0.0.1:3055/rpc';
const PIN_SESSION = process.env.FIGWRIGHT_SESSION_ID || null;
const MOSAIC = join(ROOT, 'covers-v2', 'presets', 'examples-mosaic.png');

const CARD_H = 198;
const INFO_H = 58;
const MEDIA_H = CARD_H - INFO_H;
const CARD_W = 358;
const STUDIO = { r: 0.968, g: 0.968, b: 0.965 };
const MINT = { r: 0.97, g: 0.985, b: 0.96 };
const GREEN = { r: 110 / 255, g: 199 / 255, b: 59 / 255 };
const WHITE = { r: 1, g: 1, b: 1 };
const MUTED = { r: 0.55, g: 0.56, b: 0.6 };
const INK = { r: 0.12, g: 0.12, b: 0.14 };

async function rpc(toolName, args = {}) {
  const requestId = randomUUID();
  const body = encode({
    requestId,
    toolName,
    args,
    ...(PIN_SESSION ? { sessionId: PIN_SESSION } : {}),
  });
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'content-type': 'application/msgpack', host: '127.0.0.1:3055' },
    body,
  });
  const decoded = decode(Buffer.from(await res.arrayBuffer()));
  if (decoded.kind === 'err') throw new Error(`${toolName}: ${decoded.message}`);
  return decoded.result;
}

function findChild(node, pred) {
  return (node.children || []).find(pred) || null;
}

async function restyleCard(cardId) {
  const card = (await rpc('get_node', { nodeId: cardId })).node;
  const wrap = findChild(card, (c) => String(c.name || '').startsWith('CoverWrap/Hub/examples'));
  const info = findChild(card, (c) => c.name === 'HubInfo');
  if (!wrap || !info) throw new Error(`missing wrap/info on ${cardId}`);

  await rpc('set_corner_radius', { nodeId: cardId, radius: 18 });
  await rpc('set_effects', {
    nodeId: cardId,
    effects: [{
      type: 'DROP_SHADOW',
      visible: true,
      radius: 16,
      color: { r: 0, g: 0, b: 0, a: 0.05 },
      offset: { x: 0, y: 4 },
      spread: 0,
    }],
  });
  await rpc('resize_nodes', { nodeIds: [cardId], width: CARD_W, height: CARD_H });

  const cells = (wrap.children || []).filter((c) => String(c.name || '').startsWith('Cover/Hub/examples'));
  if (cells.length) {
    await rpc('delete_nodes', { nodeIds: cells.map((c) => c.id) });
  }
  await rpc('set_auto_layout', { nodeId: wrap.id, layoutMode: 'NONE' });
  await rpc('set_fills', { nodeId: wrap.id, fills: [{ type: 'SOLID', color: STUDIO }] });
  await rpc('set_layout_props', {
    nodeId: wrap.id,
    layoutSizingHorizontal: 'FILL',
    layoutSizingVertical: 'FIXED',
  });
  await rpc('resize_nodes', { nodeIds: [wrap.id], width: CARD_W, height: MEDIA_H });

  const bleed = 2;
  const iw = CARD_W + bleed * 2;
  const ih = MEDIA_H + bleed;
  const img = await rpc('import_image', {
    data: readFileSync(MOSAIC).toString('base64'),
    name: 'Cover/Hub/examples',
    parentId: wrap.id,
    width: iw,
    height: ih,
    scaleMode: 'FILL',
    x: -bleed,
    y: -bleed,
  });
  await rpc('resize_nodes', { nodeIds: [img.nodeId], width: iw, height: ih });
  await rpc('set_position', { nodeId: img.nodeId, x: -bleed, y: -bleed });

  await rpc('set_fills', { nodeId: info.id, fills: [{ type: 'SOLID', color: MINT }] });
  await rpc('set_auto_layout', {
    nodeId: info.id,
    layoutMode: 'HORIZONTAL',
    paddingLeft: 14,
    paddingRight: 12,
    paddingTop: 10,
    paddingBottom: 10,
    itemSpacing: 10,
    primaryAxisAlignItems: 'SPACE_BETWEEN',
    counterAxisAlignItems: 'CENTER',
  });
  await rpc('set_layout_props', {
    nodeId: info.id,
    layoutSizingHorizontal: 'FILL',
    layoutSizingVertical: 'FIXED',
  });
  await rpc('resize_nodes', { nodeIds: [info.id], width: CARD_W, height: INFO_H });

  const infoNode = (await rpc('get_node', { nodeId: info.id })).node;
  const textWrap = findChild(infoNode, (c) => c.name === 'HubText');
  const cta = findChild(infoNode, (c) => String(c.name || '').startsWith('CTA/Hub/examples'));
  const texts = (textWrap?.children || []).filter((c) => c.type === 'TEXT');
  if (texts[0]) {
    await rpc('set_text', { nodeId: texts[0].id, characters: '舱内样片' });
    await rpc('set_text_properties', {
      nodeId: texts[0].id,
      fontName: { family: 'Microsoft YaHei', style: 'Bold' },
      fontSize: 16,
      letterSpacing: { unit: 'PERCENT', value: 0 },
    });
    await rpc('set_fills', { nodeId: texts[0].id, fills: [{ type: 'SOLID', color: INK }] });
  }
  if (texts[1]) {
    await rpc('set_text', { nodeId: texts[1].id, characters: '点开看真实效果' });
    await rpc('set_text_properties', {
      nodeId: texts[1].id,
      fontName: { family: 'Microsoft YaHei', style: 'Regular' },
      fontSize: 11,
      letterSpacing: { unit: 'PERCENT', value: 0 },
    });
    await rpc('set_fills', { nodeId: texts[1].id, fills: [{ type: 'SOLID', color: MUTED }] });
  }

  if (cta) {
    await rpc('set_fills', { nodeId: cta.id, fills: [{ type: 'SOLID', color: GREEN }] });
    await rpc('set_strokes', { nodeId: cta.id, strokes: [] });
    await rpc('set_corner_radius', { nodeId: cta.id, radius: 15 });
    await rpc('set_auto_layout', {
      nodeId: cta.id,
      layoutMode: 'HORIZONTAL',
      paddingLeft: 12,
      paddingRight: 12,
      paddingTop: 0,
      paddingBottom: 0,
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
    });
    await rpc('set_layout_props', {
      nodeId: cta.id,
      layoutSizingHorizontal: 'HUG',
      layoutSizingVertical: 'FIXED',
    });
    await rpc('resize_nodes', { nodeIds: [cta.id], width: 84, height: 30 });
    const ctaNode = (await rpc('get_node', { nodeId: cta.id })).node;
    const label = (ctaNode.children || []).find((c) => c.type === 'TEXT');
    if (label) {
      await rpc('set_text', { nodeId: label.id, characters: '看看' });
      await rpc('set_text_properties', {
        nodeId: label.id,
        fontName: { family: 'Microsoft YaHei', style: 'Bold' },
        fontSize: 12,
        letterSpacing: { unit: 'PERCENT', value: 0 },
      });
      await rpc('set_fills', { nodeId: label.id, fills: [{ type: 'SOLID', color: WHITE }] });
    }
  }

  await rpc('resize_nodes', { nodeIds: [cardId], width: CARD_W, height: CARD_H });
}

async function growHome(name) {
  const hit = ((await rpc('search_nodes', { name, type: 'FRAME' })).nodes || []).find(
    (n) => n.name === name,
  );
  if (!hit) return null;
  const node = (await rpc('get_node', { nodeId: hit.id })).node;
  const header = findChild(node, (c) => c.name === 'Header');
  const body = findChild(node, (c) => c.name === 'Body' || c.name === 'Home Body');
  const nextH = Math.max(
    Math.round(hit.height || 0),
    Math.round((header?.height || 0) + (body?.height || 0)),
  );
  if (nextH !== hit.height) {
    await rpc('resize_nodes', { nodeIds: [hit.id], width: 390, height: nextH });
  }
  return { id: hit.id, name, from: hit.height, to: nextH };
}

async function main() {
  const home = ((await rpc('search_nodes', { name: '01 首页·入口', type: 'FRAME' })).nodes || [])
    .find((n) => String(n.name || '').startsWith('01 首页'));
  if (!home) throw new Error('Figwright is not on DIY Prototype — pin FIGWRIGHT_SESSION_ID');

  const cards = ((await rpc('search_nodes', { name: 'Hub/examples 示例作品', type: 'FRAME' })).nodes || [])
    .filter((n) => n.name === 'Hub/examples 示例作品');
  if (!cards.length) throw new Error('no Hub/examples cards');

  for (const card of cards) await restyleCard(card.id);

  const homes = [];
  for (const name of ['01 首页·入口（全高）', 'HomeScrollContent']) {
    homes.push(await growHome(name));
  }

  console.log(JSON.stringify({
    cards: cards.map((c) => c.id),
    homes,
    mosaic: MOSAIC,
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
