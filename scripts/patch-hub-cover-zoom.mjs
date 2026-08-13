/**
 * Slightly enlarge home hub covers (person/pet/toy) — ~8% zoom, no more.
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';

const RPC = 'http://127.0.0.1:3055/rpc';
/** Subtle zoom — user asked 略微, 不要多 */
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
  const wraps = ((await rpc('search_nodes', { name: 'CoverWrap/Hub/', type: 'FRAME' })).nodes || []).filter(
    (n) => /^CoverWrap\/Hub\/(person|pet|toy)$/.test(String(n.name || '')),
  );
  const done = [];
  for (const wrap of wraps) {
    const node = (await rpc('get_node', { nodeId: wrap.id })).node;
    const cover = (node.children || []).find((c) => String(c.name || '').startsWith('Cover/Hub/'));
    if (!cover) continue;
    const ww = wrap.width || 358;
    const wh = wrap.height || 173;
    const iw = Math.round(ww * ZOOM);
    const ih = Math.round(wh * ZOOM);
    const x = Math.round((ww - iw) / 2);
    const y = Math.round((wh - ih) / 2);
    await rpc('resize_nodes', { nodeIds: [cover.id], width: iw, height: ih });
    await rpc('set_position', { nodeId: cover.id, x, y });
    done.push({ name: wrap.name, size: `${iw}x${ih}`, at: `${x},${y}` });
  }
  console.log(JSON.stringify({ zoom: ZOOM, count: done.length, done }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
