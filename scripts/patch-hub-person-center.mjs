/**
 * Re-center + re-import home hub person cover after banner asset fix.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';

const RPC = 'http://127.0.0.1:3055/rpc';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'covers-v2', 'hub-banner-person.png');
const ZOOM = 1.08;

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
  const wraps = ((await rpc('search_nodes', { name: 'CoverWrap/Hub/person', type: 'FRAME' })).nodes || []).filter(
    (n) => n.name === 'CoverWrap/Hub/person',
  );
  const b64 = readFileSync(FILE).toString('base64');
  const out = [];
  for (const wrap of wraps) {
    const node = (await rpc('get_node', { nodeId: wrap.id })).node;
    const old = (node.children || [])
      .filter((c) => String(c.name || '').startsWith('Cover/Hub/'))
      .map((c) => c.id);
    if (old.length) await rpc('delete_nodes', { nodeIds: old });
    const ww = wrap.width || 358;
    const wh = wrap.height || 173;
    const iw = Math.round(ww * ZOOM);
    const ih = Math.round(wh * ZOOM);
    const x = Math.round((ww - iw) / 2);
    const y = Math.round((wh - ih) / 2);
    const img = await rpc('import_image', {
      name: 'Cover/Hub/person',
      data: b64,
      parentId: wrap.id,
      width: iw,
      height: ih,
      scaleMode: 'FILL',
      x,
      y,
    });
    await rpc('resize_nodes', { nodeIds: [img.nodeId], width: iw, height: ih });
    await rpc('set_position', { nodeId: img.nodeId, x, y });
    out.push(img.nodeId);
  }
  console.log(JSON.stringify({ replaced: out.length, ids: out }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
