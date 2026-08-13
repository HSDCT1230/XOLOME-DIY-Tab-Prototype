/**
 * End-to-end audit: taxonomy ↔ JSON ↔ prompts ↔ Figma screens.
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HUBS, SHIP_TEMPLATE_IDS, isShipTemplate } from '../hub-taxonomy.mjs';
import { IMAGE_CN, MOTION_CN } from './aigc-model-prompts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RPC = 'http://127.0.0.1:3055/rpc';
const PIN_SESSION = process.env.FIGWRIGHT_SESSION_ID || null;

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

const data = JSON.parse(readFileSync(join(ROOT, 'aigc-templates.json'), 'utf8'));
const issues = [];
const notes = [];

for (const h of HUBS) {
  for (const t of h.templates) {
    const j = data.templates.find((x) => x.id === t.id);
    if (!j) issues.push(`json missing ${t.id}`);
    else {
      if (!!j.ship !== isShipTemplate(t.id)) issues.push(`ship mismatch ${t.id}`);
      if (!!j.stylize !== !!t.stylize) issues.push(`stylize mismatch ${t.id}`);
      if ((j.plays || []).length !== 3) issues.push(`json plays !=3 ${t.id}`);
    }
    if (!IMAGE_CN[t.id]) issues.push(`IMAGE_CN missing ${t.id}`);
    if (!MOTION_CN[t.id] || MOTION_CN[t.id].length !== 3) issues.push(`MOTION_CN !=3 ${t.id}`);
  }
}

const screenWant = [
  { want: '01 首页', match: (n) => n.startsWith('01 首页') || n.startsWith('01 手机预览') },
  { want: '01a', match: (n) => n.startsWith('01a ') },
  { want: '01b', match: (n) => n.startsWith('01b ') },
  { want: '01c', match: (n) => n.startsWith('01c ') },
  { want: '03a', match: (n) => n.startsWith('03a ') || n.includes('03a DIY') },
  { want: '03b', match: (n) => n.startsWith('03b ') || n.includes('03b DIY') },
  { want: '03c', match: (n) => n.startsWith('03c ') || n.includes('03c DIY') },
  { want: '03d', match: (n) => n.startsWith('03d ') || n.includes('03d DIY') },
  { want: '04', match: (n) => n.startsWith('04 ') || n.startsWith('04 DIY') },
  { want: '05', match: (n) => n.startsWith('05 ') || n.startsWith('05 DIY') },
  { want: '06', match: (n) => n.startsWith('06 ') && n.includes('作品') },
  { want: '07', match: (n) => n.startsWith('07 ') && n.includes('设备') },
  { want: '02 示例作品', match: (n) => n.startsWith('02 示例') || n.startsWith('02 手机预览') },
  { want: '02a 示例详情', match: (n) => n === '02a 示例详情' },
];
const screens = [];
for (const w of screenWant) {
  const nodes = (await rpc('search_nodes', { name: w.want.split(' ')[0], type: 'FRAME' })).nodes || [];
  const hit = nodes.find((n) => w.match(String(n.name || '')));
  screens.push({ want: w.want, ok: !!hit, name: hit?.name || null, id: hit?.id || null });
  if (!hit) issues.push(`figma missing ${w.want}`);
}
if (!screens.find((s) => s.want.startsWith('01 首页') && s.ok)) {
  issues.push('Figwright is not on DIY Prototype — reconnect plugin on that file');
  const report = {
    version: data.version,
    ship: [...SHIP_TEMPLATE_IDS],
    templates: data.templates.length,
    screens,
    issues,
    notes,
  };
  writeFileSync(join(ROOT, '.tmp-ui-audit.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(1);
}

for (const name of [
  'GuideWrap/person/realtime',
  'GuideWrap/pet/realtime',
  'GuideWrap/toy/mecha',
  'GuideWrap/toy/chaowan',
]) {
  const n = ((await rpc('search_nodes', { name, type: 'FRAME' })).nodes || [])[0];
  if (!n) {
    issues.push(`missing ${name}`);
    continue;
  }
  if (n.width !== 200 || n.height !== 240) {
    issues.push(`${name} size ${n.width}x${n.height} want 200x240`);
  }
}

const card =
  ((await rpc('search_nodes', { name: 'Replica/person/realtime', type: 'FRAME' })).nodes || [])[0];
if (card) {
  const fills = card.fills || [];
  const shadows = (card.effects || []).filter((e) => e.type === 'DROP_SHADOW' && e.visible);
  if (!(fills.length === 1 && fills[0].type === 'SOLID')) issues.push('replica card not solid white');
  if (shadows.length !== 1) issues.push(`replica card shadows=${shadows.length} want 1`);
}

// Inactive style cards should be dimmed + have 未启用 badge
const inactiveSample = ((await rpc('search_nodes', { name: 'Card/person/01', type: 'FRAME' })).nodes || [])[0];
if (inactiveSample) {
  if ((inactiveSample.opacity ?? 1) > 0.55) {
    notes.push(`inactive card opacity=${inactiveSample.opacity} (FEATURES says ≈0.42; visual dim may rely on wash)`);
  }
  const deep = await rpc('get_node', { nodeId: inactiveSample.id });
  const badge = JSON.stringify(deep).includes('未启用');
  if (!badge) issues.push('inactive card missing 未启用 badge (person/01)');
}

// Active mecha should NOT be dimmed
const mechaCard = ((await rpc('search_nodes', { name: 'Card/person/02 变身机甲', type: 'FRAME' })).nodes || [])[0];
if (mechaCard && (mechaCard.opacity ?? 1) < 0.9) {
  issues.push(`ship mecha card opacity=${mechaCard.opacity} too low`);
}

async function destOf(nodeId) {
  try {
    const r = await rpc('get_reactions', { nodeId });
    return r.reactions?.[0]?.actions?.[0]?.destinationId || null;
  } catch {
    return null;
  }
}
function screenId(prefix) {
  return screens.find((s) => s.want.startsWith(prefix) || (s.name || '').startsWith(prefix))?.id;
}
const id02 = screenId('02 示例作品') || ((await rpc('search_nodes', { name: '02 示例作品', type: 'FRAME' })).nodes || []).find(
  (n) => String(n.name || '').startsWith('02 示例作品'),
)?.id;
const id02Phone = ((await rpc('search_nodes', { name: '02 手机预览', type: 'FRAME' })).nodes || []).find(
  (n) => String(n.name || '').startsWith('02 手机预览') && !String(n.name || '').includes('内容'),
)?.id;
const id02Dest = id02Phone || id02;
const id02a = screenId('02a 示例详情') || ((await rpc('search_nodes', { name: '02a 示例详情', type: 'FRAME' })).nodes || []).find(
  (n) => n.name === '02a 示例详情',
)?.id;
const examplesCard = ((await rpc('search_nodes', { name: 'Hub/examples 示例作品', type: 'FRAME' })).nodes || []).find(
  (n) => n.name === 'Hub/examples 示例作品',
);
if (!examplesCard) issues.push('missing Hub/examples 示例作品');
else {
  const d = await destOf(examplesCard.id);
  if (id02Dest && d !== id02Dest) issues.push(`examples card → ${d} want 02 ${id02Dest}`);
}
if (id02 && id02a) {
  const work = ((await rpc('search_nodes', { name: 'Work/p01', root: id02 })).nodes || []).find((n) => n.name === 'Work/p01');
  if (work) {
    const d = await destOf(work.id);
    if (d !== id02a) issues.push(`Work/p01 → ${d} want 02a ${id02a}`);
  }
  const back = ((await rpc('search_nodes', { name: 'Back/首页', root: id02 })).nodes || [])[0];
  if (back && !(await destOf(back.id))) issues.push('02 Back/首页 has no destination');
}
const leftover08 = ((await rpc('search_nodes', { name: '08 示例作品', type: 'FRAME' })).nodes || []).find(
  (n) => n.name === '08 示例作品',
);
if (leftover08) issues.push('stale frame still named 08 示例作品');
const leftoverDur = ((await rpc('search_nodes', { name: 'Duration', type: 'FRAME' })).nodes || []).filter(
  (n) => n.name === 'Duration',
);
if (leftoverDur.length) issues.push(`sample duration badges still present: ${leftoverDur.length}`);
const sameCta = ((await rpc('search_nodes', { name: 'CTA/做同款', type: 'FRAME' })).nodes || []).find(
  (n) => n.name === 'CTA/做同款',
);
if (sameCta) issues.push('stale CTA/做同款 still on 02a');
const peekCta = ((await rpc('search_nodes', { name: 'CTA/投放全息舱', type: 'FRAME' })).nodes || []).find(
  (n) => n.name === 'CTA/投放全息舱',
);
if (!peekCta) issues.push('missing CTA/投放全息舱');
else {
  const d = await destOf(peekCta.id);
  const id07 = screenId('07');
  if (id07 && d !== id07) issues.push(`投放全息舱 → ${d} want 07 ${id07}`);
}

const report = {
  version: data.version,
  ship: [...SHIP_TEMPLATE_IDS],
  templates: data.templates.length,
  screens,
  issues,
  notes,
};
writeFileSync(join(ROOT, '.tmp-ui-audit.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
