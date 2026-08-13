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
  '01 首页',
  '01a ',
  '01b ',
  '01c ',
  '03a ',
  '03b ',
  '03c ',
  '03d ',
  '04 ',
  '05 ',
  '06 ',
  '07 ',
];
const screens = [];
for (const w of screenWant) {
  const nodes = (await rpc('search_nodes', { name: w.trim(), type: 'FRAME' })).nodes || [];
  const hit = nodes.find((n) => String(n.name || '').includes(w.trim()) || String(n.name || '').startsWith(w.trim()));
  screens.push({ want: w.trim(), ok: !!hit, name: hit?.name || null, id: hit?.id || null });
  if (!hit) issues.push(`figma missing ${w.trim()}`);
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
