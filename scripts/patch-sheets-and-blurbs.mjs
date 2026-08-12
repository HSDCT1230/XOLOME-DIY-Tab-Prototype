/**
 * Hot-patch: rounded sheet corners + new replica blurbs.
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';

const RPC = 'http://127.0.0.1:3055/rpc';

const BLURB_MAP = [
  ['白底轻轻落一影，原模原样还是你，先不玩变身哦', '一键将真人缩小成动态的3D立体版，瞬间进入全息舱'],
  ['白底轻轻落一影，毛孩子本色出镜，先不玩变身哦', '一键将宠物缩小成动态的3D立体版，瞬间进入全息舱'],
  ['白底轻轻落一影，机甲原貌稳出镜，先不玩变身哦', '一键将机甲缩小成动态的3D立体版，瞬间进入全息舱'],
  ['白底轻轻落一影，潮玩原貌稳出镜，先不玩变身哦', '一键将潮玩缩小成动态的3D立体版，瞬间进入全息舱'],
  ['白底轻轻落一影，宝贝原貌稳出镜，先不玩变身哦', '一键将玩具缩小成动态的3D立体版，瞬间进入全息舱'],
];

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

async function roundSheet(sheetId, phoneId) {
  await rpc('set_corner_radius', { nodeId: sheetId, radius: 24 });
  await rpc('set_auto_layout', {
    nodeId: phoneId,
    layoutMode: 'VERTICAL',
    itemSpacing: 0,
    primaryAxisAlignItems: 'MAX',
    counterAxisAlignItems: 'CENTER',
    paddingLeft: 12,
    paddingRight: 12,
    paddingBottom: 12,
    paddingTop: 0,
  });
  // Dim + underlay stay absolute full-bleed
  const phone = (await rpc('get_node', { nodeId: phoneId })).node;
  for (const c of phone.children || []) {
    const n = c.name || '';
    if (n.startsWith('Underlay') || n.startsWith('Back/') || n === 'Dim') {
      await rpc('set_layout_props', {
        nodeId: c.id,
        layoutPositioning: 'ABSOLUTE',
        layoutSizingHorizontal: 'FIXED',
        layoutSizingVertical: 'FIXED',
      });
      await rpc('resize_nodes', { nodeIds: [c.id], width: 390, height: 844 });
      await rpc('set_position', { nodeId: c.id, x: 0, y: 0 });
    }
  }
  // Sheet on top, fill remaining width inside padding
  await rpc('set_layout_props', {
    nodeId: sheetId,
    layoutSizingHorizontal: 'FILL',
    layoutSizingVertical: 'HUG',
  });
  await rpc('reorder_nodes', {
    nodeIds: [sheetId],
    index: (phone.children || []).length - 1,
  });
}

async function main() {
  // 1) Sheets
  const sheets = [
    ...((await rpc('search_nodes', { name: 'Sheet', type: 'FRAME' })).nodes || []),
    ...((await rpc('search_nodes', { name: 'DeviceSheet', type: 'FRAME' })).nodes || []),
  ].filter((n) => n.name === 'Sheet' || n.name === 'DeviceSheet');

  const seen = new Set();
  for (const s of sheets) {
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    const full = (await rpc('get_node', { nodeId: s.id })).node;
    if (!full?.parentId) continue;
    await roundSheet(s.id, full.parentId);
    console.log('rounded', s.name, s.id);
  }

  // 2) Blurbs
  let nText = 0;
  for (const [find, replace] of BLURB_MAP) {
    const r = await rpc('find_replace_text', { find, replace, caseSensitive: true });
    const affected = r.affected?.length || 0;
    nText += affected;
    console.log(`blurb ${affected}×`, find.slice(0, 12), '→', replace.slice(0, 12));
  }

  console.log(JSON.stringify({ ok: true, sheets: seen.size, blurbs: nText }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
