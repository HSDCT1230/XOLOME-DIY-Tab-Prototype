/**
 * Make primary CTAs solid brand green with white label:
 * - CTA/Hub/* 「玩一下」
 * - CTA/Replica/* 「立即复刻」
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';

const RPC = 'http://127.0.0.1:3055/rpc';
const GREEN = { r: 110 / 255, g: 199 / 255, b: 59 / 255 };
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

async function solidGreenCta(cta) {
  await rpc('set_fills', {
    nodeId: cta.id,
    fills: [{ type: 'SOLID', color: GREEN }],
  });
  await rpc('set_strokes', { nodeId: cta.id, strokes: [] });
  await rpc('set_effects', { nodeId: cta.id, effects: [] });
  const node = (await rpc('get_node', { nodeId: cta.id })).node;
  for (const child of node.children || []) {
    if (child.type !== 'TEXT') continue;
    await rpc('set_fills', {
      nodeId: child.id,
      fills: [{ type: 'SOLID', color: WHITE }],
    });
  }
}

async function main() {
  const hubs = ((await rpc('search_nodes', { name: 'CTA/Hub/', type: 'FRAME' })).nodes || []).filter(
    (n) => /^CTA\/Hub\//.test(String(n.name || '')),
  );
  const reps = ((await rpc('search_nodes', { name: 'CTA/Replica/', type: 'FRAME' })).nodes || []).filter(
    (n) => /^CTA\/Replica\//.test(String(n.name || '')),
  );
  for (const c of [...hubs, ...reps]) await solidGreenCta(c);
  console.log(JSON.stringify({ hubs: hubs.length, replicas: reps.length }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
