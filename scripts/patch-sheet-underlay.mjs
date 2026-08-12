/**
 * Patch sheet phones so they overlay the previous page (no solid black backdrop).
 * - 05 DIY·选择视频玩法 → underlay = 04 DIY·首帧候选
 * - 07 选择播放设备 → underlay = 06 作品详情·投放全息舱
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';

const RPC = 'http://127.0.0.1:3055/rpc';
const C = { bg: { r: 0.97, g: 0.975, b: 0.97 } };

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

async function fill(id, color, opacity = 1) {
  await rpc('set_fills', { nodeId: id, fills: [{ type: 'SOLID', color, opacity }] });
}

async function findPhone(name) {
  const r = await rpc('search_nodes', { name, type: 'FRAME' });
  const n = (r.nodes || []).find((x) => x.name === name) || r.nodes?.[0];
  if (!n) throw new Error(`missing phone: ${name}`);
  return n;
}

async function patchSheet({ sheetName, underlayName, underlayLabel, dimName }) {
  const sheetPhone = await findPhone(sheetName);
  const underPhone = await findPhone(underlayName);
  const sheetId = sheetPhone.id;
  const underId = underPhone.id;

  await fill(sheetId, C.bg);
  await rpc('set_auto_layout', {
    nodeId: sheetId,
    layoutMode: 'VERTICAL',
    itemSpacing: 0,
    primaryAxisAlignItems: 'MAX',
    counterAxisAlignItems: 'MIN',
  });
  await rpc('set_layout_props', {
    nodeId: sheetId,
    layoutSizingHorizontal: 'FIXED',
    layoutSizingVertical: 'FIXED',
    clipsContent: true,
  });

  // Remove old underlays if re-run
  const cur = (await rpc('get_node', { nodeId: sheetId })).node;
  const stale = (cur.children || [])
    .filter((c) => String(c.name || '').startsWith('Underlay/'))
    .map((c) => c.id);
  if (stale.length) await rpc('delete_nodes', { nodeIds: stale });

  const cloned = await rpc('clone_node', { nodeId: underId });
  await rpc('rename_node', { nodeId: cloned.nodeId, name: underlayLabel });
  await rpc('reparent_nodes', { nodeIds: [cloned.nodeId], newParentId: sheetId, index: 0 });
  await rpc('set_layout_props', {
    nodeId: cloned.nodeId,
    layoutPositioning: 'ABSOLUTE',
    layoutSizingHorizontal: 'FIXED',
    layoutSizingVertical: 'FIXED',
  });
  await rpc('resize_nodes', { nodeIds: [cloned.nodeId], width: 390, height: 844 });
  await rpc('set_position', { nodeId: cloned.nodeId, x: 0, y: 0 });

  // Soften dim scrim so previous page remains visible
  const after = (await rpc('get_node', { nodeId: sheetId })).node;
  const dims = (after.children || []).filter((c) => c.name === dimName);
  for (const d of dims) {
    await fill(d.id, { r: 0, g: 0, b: 0 }, 0.32);
    await rpc('set_layout_props', {
      nodeId: d.id,
      layoutSizingHorizontal: 'FILL',
      layoutSizingVertical: 'FILL',
      layoutGrow: 1,
    });
  }

  // Ensure Sheet / DeviceSheet stay last (on top)
  const sheetChild = (after.children || []).find(
    (c) => c.name === 'Sheet' || c.name === 'DeviceSheet',
  );
  if (sheetChild) {
    const kids = (await rpc('get_node', { nodeId: sheetId })).node.children || [];
    const lastIdx = kids.length - 1;
    await rpc('reorder_nodes', { nodeIds: [sheetChild.id], index: lastIdx }).catch(() => {});
  }

  console.log('patched', sheetName, '←', underlayName, {
    phone: sheetId,
    underlay: cloned.nodeId,
    dims: dims.map((d) => d.id),
  });
}

async function main() {
  await patchSheet({
    sheetName: '05 DIY·选择视频玩法',
    underlayName: '04 DIY·首帧候选',
    underlayLabel: 'Underlay/首帧候选',
    dimName: 'Back/关闭玩法',
  });
  await patchSheet({
    sheetName: '07 选择播放设备',
    underlayName: '06 作品详情·投放全息舱',
    underlayLabel: 'Underlay/作品详情',
    dimName: 'Back/关闭设备',
  });
  console.log(JSON.stringify({ ok: true }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
