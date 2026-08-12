/**
 * Patch L2 replica left covers: flush FILL (2:3 asset fills slot — no inset / no photo edge).
 * Assets are pre-baked contain-full-subject; FILL on matching aspect shows full subject large.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';
import { HUBS, replicasOf } from '../hub-taxonomy.mjs';

const RPC = 'http://127.0.0.1:3055/rpc';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COVER = join(ROOT, 'covers-v2');
const COVER_W = 120;
const COVER_H = 192;
const BLEED = 1; // tiny overscan so rounded corners don't show a hard photo edge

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

function b64(file) {
  return readFileSync(join(COVER, file)).toString('base64');
}

async function fillCoverFlush(wrapId, file, name) {
  await rpc('resize_nodes', { nodeIds: [wrapId], width: COVER_W, height: COVER_H });
  await rpc('set_fills', {
    nodeId: wrapId,
    fills: [{ type: 'SOLID', color: { r: 0.988, g: 0.988, b: 0.988 } }],
  });
  await rpc('set_layout_props', {
    nodeId: wrapId,
    layoutSizingHorizontal: 'FIXED',
    layoutSizingVertical: 'FIXED',
    clipsContent: true,
  });
  await rpc('set_corner_radius', {
    nodeId: wrapId,
    // 圆角交给父卡片 clipsContent，避免左上/左下露出卡片底色「图边」
    topLeftRadius: 0,
    topRightRadius: 0,
    bottomRightRadius: 0,
    bottomLeftRadius: 0,
  });

  const node = (await rpc('get_node', { nodeId: wrapId })).node;
  const old = (node.children || [])
    .filter((c) => {
      const n = c.name || '';
      return n.startsWith('Cover/Replica') || n.startsWith('Cover/');
    })
    .map((c) => c.id);
  if (old.length) await rpc('delete_nodes', { nodeIds: old });

  const iw = COVER_W + BLEED * 2;
  const ih = COVER_H + BLEED * 2;
  const x = -BLEED;
  const y = -BLEED;

  const img = await rpc('import_image', {
    name: `${name}/flush`,
    data: b64(file),
    parentId: wrapId,
    width: iw,
    height: ih,
    scaleMode: 'FILL',
    x,
    y,
  });
  await rpc('resize_nodes', { nodeIds: [img.nodeId], width: iw, height: ih });
  await rpc('set_position', { nodeId: img.nodeId, x, y });

  const after = (await rpc('get_node', { nodeId: wrapId })).node;
  const badge = (after.children || []).find((c) => (c.name || '').startsWith('Badge'));
  if (badge) {
    await rpc('set_position', { nodeId: badge.id, x: 8, y: 8 });
    await rpc('reorder_nodes', {
      nodeIds: [badge.id],
      index: (after.children || []).length - 1,
    });
  }
  return img.nodeId;
}

async function flushCard(cardId) {
  await rpc('set_strokes', {
    nodeId: cardId,
    strokes: [{ type: 'SOLID', color: { r: 0.43, g: 0.78, b: 0.23 }, opacity: 0.6 }],
    strokeWeight: 1.5,
    strokeAlign: 'OUTSIDE',
  });
  await rpc('set_auto_layout', {
    nodeId: cardId,
    layoutMode: 'HORIZONTAL',
    paddingLeft: 0,
    paddingRight: 14,
    paddingTop: 0,
    paddingBottom: 0,
    itemSpacing: 14,
    counterAxisAlignItems: 'CENTER',
    strokesIncludedInLayout: false,
  });
  await rpc('set_layout_props', { nodeId: cardId, clipsContent: true });
  const card = (await rpc('get_node', { nodeId: cardId })).node;
  const info = (card.children || []).find((c) => (c.name || '') === 'ReplicaInfo');
  if (info) {
    await rpc('set_auto_layout', {
      nodeId: info.id,
      layoutMode: 'VERTICAL',
      itemSpacing: 8,
      paddingTop: 14,
      paddingBottom: 14,
      paddingRight: 0,
      paddingLeft: 0,
    });
  }
}

async function main() {
  const fileByKey = {};
  for (const hub of HUBS) {
    for (const r of replicasOf(hub)) {
      const slug = r.slug || 'realtime';
      fileByKey[`${hub.id}/${slug}`] = r.file;
    }
  }

  const wraps = (await rpc('search_nodes', { name: 'CoverWrap/Replica/', type: 'FRAME' })).nodes || [];
  let n = 0;
  for (const w of wraps) {
    const m = (w.name || '').match(/^CoverWrap\/Replica\/([^/]+)\/([^/\s]+)/);
    if (!m) continue;
    const key = `${m[1]}/${m[2]}`;
    const file = fileByKey[key];
    if (!file) {
      console.log('skip', w.name);
      continue;
    }
    const parentId = (await rpc('get_node', { nodeId: w.id })).node?.parentId;
    if (parentId) await flushCard(parentId);
    await fillCoverFlush(w.id, file, `Cover/Replica/${key}`);
    console.log('flush', w.name, '←', file);
    n++;
  }
  console.log(JSON.stringify({ ok: true, n, mode: 'fill-flush' }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
