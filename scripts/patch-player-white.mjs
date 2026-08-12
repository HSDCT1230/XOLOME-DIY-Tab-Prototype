/**
 * Whitens Player frame on 作品详情 (no black video stage).
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';

const RPC = 'http://127.0.0.1:3055/rpc';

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
  const page = (await rpc('search_nodes', { name: '06 作品详情·投放全息舱', type: 'FRAME' })).nodes?.[0];
  if (!page) throw new Error('detail page missing');

  async function walk(id, out = []) {
    const n = (await rpc('get_node', { nodeId: id })).node;
    if (!n) return out;
    if (n.name === 'Player' && n.type === 'FRAME') out.push(n);
    for (const c of n.children || []) await walk(c.id, out);
    return out;
  }

  const players = await walk(page.id);
  for (const p of players) {
    await rpc('set_fills', {
      nodeId: p.id,
      fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 1 }],
    });
    const node = (await rpc('get_node', { nodeId: p.id })).node;
    for (const c of node.children || []) {
      if (c.name === 'Scrub') {
        await rpc('set_fills', {
          nodeId: c.id,
          fills: [{ type: 'SOLID', color: { r: 0.12, g: 0.12, b: 0.14 }, opacity: 0.55 }],
        });
      }
    }
    console.log('whitened player', p.id);
  }

  // Also whiten Player inside device-sheet underlay clone if present
  const device = (await rpc('search_nodes', { name: '07 选择播放设备', type: 'FRAME' })).nodes?.[0];
  if (device) {
    const underPlayers = await walk(device.id);
    for (const p of underPlayers) {
      await rpc('set_fills', {
        nodeId: p.id,
        fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 1 }],
      });
      console.log('whitened underlay player', p.id);
    }
  }

  console.log(JSON.stringify({ ok: true, count: players.length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
