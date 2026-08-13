/**
 * Replica cards → minimal premium tech:
 * white surface, crisp green edge, one soft elevation — no mint wash / multi-shadow clutter.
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

async function polishCard(card) {
  // Flat white — no mint gradient
  await rpc('set_fills', {
    nodeId: card.id,
    fills: [{ type: 'SOLID', color: WHITE }],
  });
  await rpc('set_corner_radius', { nodeId: card.id, radius: 20 });
  await rpc('set_strokes', {
    nodeId: card.id,
    strokes: [{ type: 'SOLID', color: GREEN, opacity: 0.85 }],
    strokeWeight: 1.25,
    strokeAlign: 'INSIDE',
  });
  // Single clean elevation (neutral, not green glow stack)
  await rpc('set_effects', {
    nodeId: card.id,
    effects: [
      {
        type: 'DROP_SHADOW',
        visible: true,
        radius: 16,
        color: { r: 0.12, g: 0.14, b: 0.16, a: 0.08 },
        offset: { x: 0, y: 4 },
        spread: 0,
      },
    ],
  });
  try {
    await rpc('set_layout_props', { nodeId: card.id, clipsContent: true });
  } catch {
    /* ignore */
  }

  const node = (await rpc('get_node', { nodeId: card.id })).node;
  const cover = (node.children || []).find((c) => String(c.name || '').startsWith('CoverWrap/Replica'));
  const info = (node.children || []).find((c) => c.name === 'ReplicaInfo');

  if (cover) {
    await rpc('set_corner_radius', {
      nodeId: cover.id,
      topLeftRadius: 20,
      bottomLeftRadius: 20,
      topRightRadius: 0,
      bottomRightRadius: 0,
    });
    // No inner/drop clutter on cover — studio photo carries its own shadow
    await rpc('set_effects', { nodeId: cover.id, effects: [] });
    const coverNode = (await rpc('get_node', { nodeId: cover.id })).node;
    const badge = (coverNode.children || []).find((c) => c.name === 'Badge/复刻');
    if (badge) {
      await rpc('set_effects', { nodeId: badge.id, effects: [] });
    }
  }

  if (info) {
    const infoNode = (await rpc('get_node', { nodeId: info.id })).node;
    const cta = (infoNode.children || []).find((c) => String(c.name || '').startsWith('CTA/Replica'));
    if (cta) {
      // Solid green CTA + white label
      await rpc('set_fills', {
        nodeId: cta.id,
        fills: [{ type: 'SOLID', color: GREEN }],
      });
      await rpc('set_strokes', { nodeId: cta.id, strokes: [] });
      await rpc('set_corner_radius', { nodeId: cta.id, radius: 17 });
      await rpc('set_effects', { nodeId: cta.id, effects: [] });
      const h = Math.max(34, cta.height || 32);
      await rpc('resize_nodes', {
        nodeIds: [cta.id],
        width: Math.max(100, cta.width || 96),
        height: h,
      });
      const ctaNode = (await rpc('get_node', { nodeId: cta.id })).node;
      for (const child of ctaNode.children || []) {
        if (child.type !== 'TEXT') continue;
        await rpc('set_fills', {
          nodeId: child.id,
          fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }],
        });
      }
    }
  }

  return { name: card.name, parentId: card.parentId };
}

async function main() {
  const found = (await rpc('search_nodes', { name: 'Replica/', type: 'FRAME' })).nodes || [];
  const cards = found.filter((n) => /^Replica\/[^/]+\//.test(String(n.name || '')));
  const done = [];
  for (const card of cards) {
    done.push((await polishCard(card)).name);
  }
  console.log(JSON.stringify({ count: done.length, names: [...new Set(done)] }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
