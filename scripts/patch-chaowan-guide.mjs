/**
 * Align 03d 潮玩拍摄示意图 with 03a/b/c:
 * GuideWrap 200×240, GuideImg 165×220 contain/fill-slot (same as person/pet/mecha).
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';

const RPC = 'http://127.0.0.1:3055/rpc';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'covers-v2', 'guide-chaowan.png');

/** Match GuideWrap/person|pet|mecha on 03a/b/c */
const WRAP_W = 200;
const WRAP_H = 240;
const IMG_W = 165;
const IMG_H = 220;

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

async function main() {
  const wraps = (await rpc('search_nodes', { name: 'GuideWrap/toy/chaowan', type: 'FRAME' })).nodes || [];
  if (!wraps.length) throw new Error('GuideWrap/toy/chaowan missing');

  const b64 = readFileSync(FILE).toString('base64');
  const x = Math.round((WRAP_W - IMG_W) / 2);
  const y = Math.round((WRAP_H - IMG_H) / 2);

  for (const wrap of wraps) {
    await rpc('resize_nodes', { nodeIds: [wrap.id], width: WRAP_W, height: WRAP_H });
    await rpc('set_fills', {
      nodeId: wrap.id,
      fills: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }],
    });
    await rpc('set_corner_radius', { nodeId: wrap.id, radius: 12 });
    await rpc('set_layout_props', {
      nodeId: wrap.id,
      layoutSizingHorizontal: 'FIXED',
      layoutSizingVertical: 'FIXED',
      clipsContent: true,
    });

    const node = (await rpc('get_node', { nodeId: wrap.id })).node;
    const old = (node.children || [])
      .filter((c) => String(c.name || '').startsWith('GuideImg'))
      .map((c) => c.id);
    if (old.length) await rpc('delete_nodes', { nodeIds: old });

    const img = await rpc('import_image', {
      name: 'GuideImg/toy/chaowan',
      data: b64,
      parentId: wrap.id,
      width: IMG_W,
      height: IMG_H,
      scaleMode: 'FILL',
      x,
      y,
    });
    await rpc('resize_nodes', { nodeIds: [img.nodeId], width: IMG_W, height: IMG_H });
    await rpc('set_position', { nodeId: img.nodeId, x, y });
    console.log('aligned', wrap.id, '→', img.nodeId, `${WRAP_W}x${WRAP_H}`, `img ${IMG_W}x${IMG_H}`);
  }
  console.log(JSON.stringify({ ok: true, wraps: wraps.length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
