/**
 * Unwire inactive (ship:false) style cards so they cannot navigate to upload.
 * Keep wiring for ship style cards (currently only 变身机甲).
 */
import { encode, decode } from '@msgpack/msgpack';
import { randomUUID } from 'node:crypto';
import { SHIP_TEMPLATE_IDS } from '../hub-taxonomy.mjs';

const RPC = 'http://127.0.0.1:3055/rpc';

const CARD_TO_ID = {
  'Card/person/01 变身棉花娃娃': 'tpl_18_yarn_doll',
  'Card/person/02 变身机甲': 'tpl_23_person_mecha',
  'Card/person/03 变身bjd学院风证件照': 'tpl_20_bjd_school_id',
  'Card/person/04 变身bjd高定爱豆': 'tpl_19_bjd_idol',
  'Card/person/05 变身乐高角色': 'tpl_08_pixel',
  'Card/person/06 变身自拍盲盒': 'tpl_04_selfie_blindbox',
  'Card/person/07 变身打工人盲盒': 'tpl_05_office_blindbox',
  'Card/person/08 变身RPG角色': 'tpl_02_rpg',
  'Card/person/09 变身咖啡店打卡': 'tpl_03_cafe',
  'Card/person/10 变身立体全家福': 'tpl_15_family',
  'Card/person/11 变身婚礼微雕塑': 'tpl_17_wedding',
  'Card/pet/01 粘土宠物': 'tpl_12_clay_dog',
  'Card/pet/02 羊毛毡宠物': 'tpl_13_felt_cat',
  'Card/toy/01 Q版机甲': 'tpl_01_mecha',
  'Card/toy/02 微缩载具': 'tpl_07_vehicle',
  'Card/toy/03 数字国潮摆件': 'tpl_09_guochao',
  'Card/toy/04 桌面盆栽': 'tpl_14_plant',
};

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
  const found = (await rpc('search_nodes', { name: 'Card/', type: 'FRAME' })).nodes || [];
  const cards = found.filter((n) => /^Card\/(person|pet|toy)\//.test(String(n.name || '')));
  let cleared = 0;
  let kept = 0;
  for (const card of cards) {
    const tid = CARD_TO_ID[card.name];
    const ship = tid ? SHIP_TEMPLATE_IDS.has(tid) : false;
    if (ship) {
      kept++;
      continue;
    }
    // Clear prototype reactions
    try {
      await rpc('remove_reactions', { nodeId: card.id });
    } catch {
      await rpc('set_reactions', { nodeId: card.id, reactions: [] });
    }
    cleared++;
  }
  console.log(JSON.stringify({ cards: cards.length, cleared, keptShip: kept }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
