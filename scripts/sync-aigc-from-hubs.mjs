/**
 * Sync aigc-templates.json display names / hub / order from hub-taxonomy.mjs
 * Preserves existing image_prompt + plays; adds pet/toy 复刻 if missing.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HUBS, isShipTemplate } from '../hub-taxonomy.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const path = join(root, 'aigc-templates.json');
const data = JSON.parse(readFileSync(path, 'utf8'));
const byId = Object.fromEntries(data.templates.map((t) => [t.id, t]));

const LIGHT =
  ' Front key light from camera direction (frontal lighting), soft and even. Exactly one cast shadow behind the subject on the floor/backdrop. No multi-light setup, no strong side/rim lights, no multiple shadows.';

const REPLICA_PROMPTS = {
  tpl_00_realtime:
    'REPLICA only. From the uploaded real-person photo, do exactly two things: (1) place the same person on a pure white photography wall; (2) add exactly one soft cast shadow behind. Keep exact identity: face, hair, body, clothes, accessories, pose. FORBIDDEN: restyle, outfit change, mecha/armor suit, beauty retouch, cartoon/clay/felt/blind-box/Q-version. Full body, 9:16. Photoreal studio product shot, not a CGI redesign.' +
    LIGHT,
  tpl_00_pet_realtime:
    'REPLICA only. From the uploaded real pet photo, do exactly two things: (1) pure white photography wall; (2) exactly one soft cast shadow behind. Keep exact pet identity: breed, markings, face, ears, body. FORBIDDEN: clay/felt/cartoon stylization. Full subject, 9:16. Photoreal studio pet product shot, not a CGI redesign.' +
    LIGHT,
  tpl_00_toy_realtime:
    'REPLICA only. From the uploaded mecha/figure photo, do exactly two things: (1) pure white photography wall; (2) exactly one soft cast shadow behind. Keep the exact same mecha: shape, colors, materials, parts. FORBIDDEN: swap design, add white/teal battle armor or energy lines, chibi/Q-version, style rewrite. Full subject, 9:16. Photoreal studio product photo of THAT uploaded figure.' +
    LIGHT,
  tpl_00_chaowan_realtime:
    'REPLICA only. From the uploaded art-toy/figurine photo, do exactly two things: (1) pure white photography wall; (2) exactly one soft cast shadow behind. Keep the exact same figure: shape, colors, materials, outfit. FORBIDDEN: redesign or style rewrite. Full body head-to-toe, 9:16. Photoreal studio product photo of THAT uploaded figure.' +
    LIGHT,
};

const NEW_PROMPTS = {
  tpl_23_person_mecha:
    'Keep the exact real-person identity from the reference photo (face, hair, body proportions). Photorealistic: the person is wearing a full sleek white/teal mecha armor suit with subtle lime energy accents; human face clearly visible (not a robot head). Clean pure white studio backdrop, full subject in frame, 9:16 vertical, product photography for hologram. Not chibi, not cartoon, not toy figure.' +
    LIGHT,
};

const NEW_PLAYS = {
  tpl_23_person_mecha: [
    {
      id: 'play_charge',
      name: '机甲出击',
      video_prompt:
        'Person in mecha armor steps forward and raises armored arm into attack stance, keep exact face identity, photorealistic, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_guard',
      name: '防御姿态',
      video_prompt:
        'Person in mecha armor shifts into a defensive guard pose with armored arms raised, keep exact face identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_powerup',
      name: '能量蓄力',
      video_prompt:
        'Mecha armor chest and joint lights glow with energy charge while person stands ready, keep exact face identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
  ],
};

const REPLICA_PLAYS = {
  tpl_00_realtime: byId.tpl_00_realtime?.plays,
  tpl_00_pet_realtime: [
    {
      id: 'play_dance',
      name: '宠物跳舞',
      video_prompt:
        'Pet does a cute in-place dance, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_jump',
      name: '宠物跳高',
      video_prompt:
        'Pet does a happy little jump then lands, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_hello',
      name: '宠物打招呼',
      video_prompt:
        'Pet sits and raises a paw (or nods) to greet the camera, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
  ],
  tpl_00_toy_realtime: [
    {
      id: 'play_present',
      name: '正面展示',
      video_prompt:
        'Mecha figure does a subtle forward tilt to present details then returns upright, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_spin',
      name: '缓慢转体',
      video_prompt:
        'Mecha figure rotates slowly once then faces front, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_idle',
      name: '待机微动',
      video_prompt:
        'Mecha figure shows subtle joint idle micro-motion then settles standing, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
  ],
  tpl_00_chaowan_realtime: [
    {
      id: 'play_wave',
      name: '挥手打招呼',
      video_prompt:
        'Art-toy figurine waves hello toward camera, keep exact identity and outfit, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_spin',
      name: '转圈展示',
      video_prompt:
        'Art-toy figurine rotates slowly once then faces front, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
    {
      id: 'play_hop',
      name: '开心跳一下',
      video_prompt:
        'Art-toy figurine does a cute little hop then settles, keep exact identity, 4s Strictly inherit first-frame lighting: keep frontal key light and exactly one shadow behind the subject. The single shadow must move and deform naturally with the subject motion. Do not add a second light or second shadow; do not change light direction or intensity.',
    },
  ],
};

const next = [];
for (const hub of HUBS) {
  for (const t of hub.templates) {
    const prev = byId[t.id];
    // 复刻模板强制用「原样 + 白底单影」提示词，避免旧文案混入风格化表述
    const imagePrompt = t.stylize
      ? prev?.image_prompt || NEW_PROMPTS[t.id]
      : REPLICA_PROMPTS[t.id] || prev?.image_prompt;
    const plays = t.stylize
      ? prev?.plays?.length
        ? prev.plays
        : NEW_PLAYS[t.id] || []
      : REPLICA_PLAYS[t.id] || prev?.plays || [];
    next.push({
      id: t.id,
      n: t.n,
      name: t.name,
      hub: hub.id,
      hub_name: hub.name,
      cat: hub.tag,
      stylize: t.stylize,
      ship: isShipTemplate(t.id),
      input_note: t.inputNote || prev?.input_note,
      image_prompt: imagePrompt,
      plays,
    });
    if (!imagePrompt) console.warn('missing image_prompt', t.id);
    if (!plays.length) console.warn('missing plays', t.id);
  }
}

data.version = '2026-08-12e';
data.note =
  'v2.2e: 复刻=仅白底+单影严禁改原貌；本期启用四复刻+变身机甲；玩法按品类区分。';
data.templates = next;
data.lighting = data.lighting;
writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
console.log(
  JSON.stringify(
    {
      version: data.version,
      count: next.length,
      hubs: HUBS.map((h) => ({ id: h.id, n: h.templates.length })),
    },
    null,
    2,
  ),
);
