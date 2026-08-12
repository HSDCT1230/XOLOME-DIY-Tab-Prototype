/**
 * Sync English model-facing prompts into aigc-templates.json from aigc-model-prompts.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  IMAGE_EN,
  MOTION_CN,
  videoCommonEnFor,
  LIGHT_IMG_EN,
} from './aigc-model-prompts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const path = join(root, 'aigc-templates.json');
const data = JSON.parse(readFileSync(path, 'utf8'));

data.version = '2026-08-12e';
data.note =
  'v2.2e: 复刻提示词强化=仅白底+单影、严禁改原貌/换装/加机甲；变身机甲仍为风格化。';
data.lighting = {
  image:
    'Front soft global key light angled 15° to the right. Pure white photography wall. Exactly one soft natural cast shadow behind the subject on the white wall. No multi-shadow / second light.',
  image_cn:
    '正面偏右15度全局柔光。纯白色摄影墙。主体身后白墙上仅1处自然柔和投影。严禁多影与第二光源。',
  video:
    'Inherit first-frame: front 15°-right soft key + single soft wall shadow that moves with subject.',
  shared_en: LIGHT_IMG_EN,
};

for (const t of data.templates) {
  if (!IMAGE_EN[t.id]) {
    console.warn('missing IMAGE_EN', t.id);
    continue;
  }
  t.image_prompt = IMAGE_EN[t.id];
  const motions = MOTION_CN[t.id] || [];
  const common = videoCommonEnFor(t);
  const motionEn = {
    play_wave: 'Gentle wave toward camera.',
    play_turn: 'Slow turn in place then face camera.',
    play_cheer: 'Small cheerful hand wave with slight bounce.',
    play_spin: 'Slow full-body turn then face camera.',
    play_hop: 'Cute small hop then land.',
    play_present: 'Subtle forward tilt to present details then return upright.',
    play_idle: 'Subtle joint idle micro-motion then settle standing.',
    play_charge: 'Step forward into attack stance.',
    play_guard: 'Raise arms into defensive guard.',
    play_powerup: 'Chest/joint energy glow while standing ready.',
    play_draw: 'Draw weapon into battle stance.',
    play_cast: 'Short soft spell cast with glowing hands.',
    play_victory: 'Victory pose with slight cheer.',
    play_cheers: 'Lift coffee cup for cheers toward camera.',
    play_sip: 'Gentle sip from the cup.',
    play_checkin: 'Wave as if checking in for a photo.',
    play_check: 'Glance at phone then smile to camera.',
    play_peace: 'Peace sign selfie pose beside phone.',
    play_type: 'Type on tiny laptop.',
    play_stretch: 'Stretch arms.',
    play_coffee: 'Sip takeaway coffee.',
    play_fizz: 'Open cap with bubbles.',
    play_dance: 'Cute in-place dance, keep exact identity and materials.',
    play_toast: 'Raise bottle for a toast.',
    play_start: 'Start and roll forward slightly.',
    play_drift: 'Small drift turn then stop.',
    play_lights: 'Lights flash, body vibrates lightly.',
    play_walk: 'Blocky walk-in-place cycle.',
    play_jump: 'Happy little jump then land, keep exact identity.',
    play_attack: 'Step into hero punch pose.',
    play_nod: 'Single solemn nod.',
    play_glow: 'Pattern/eyes soft glow then settle.',
    play_hi: 'Hop and wave hello.',
    play_bye: 'Wave goodbye.',
    play_sit: 'Sit and idle with soft breathing.',
    play_sunny: 'Sunny smile with soft sparkle.',
    play_rain: 'Open tiny umbrella with light rain.',
    play_wind: 'Wind spins once then settle.',
    play_paw: 'Playful paw swipe.',
    play_nuzzle: 'Nuzzle toward camera.',
    play_sway: 'Leaves sway in breeze.',
    play_bloom: 'Small flower blooms.',
    play_grow: 'Water sparkle then slight growth bounce.',
    play_wave_all: 'Everyone waves together.',
    play_hug: 'Gentle group hug.',
    play_heart: 'Heart or celebration gesture.',
    play_ring: 'Exchange rings motion.',
    play_embrace: 'Gentle embrace.',
    play_pose: 'Sharp fashion idol pose.',
    play_blink: 'Soft natural blink, pose held.',
    play_smile: 'Polite slight smile then neutral.',
    play_hello: 'Sit and raise paw (or nod) to greet camera.',
  };
  t.plays = motions.map(([id, name, motionCn]) => ({
    id,
    name,
    video_prompt: `${common}${motionEn[id] || motionCn || name}`,
  }));
}

writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
console.log(
  JSON.stringify(
    {
      version: data.version,
      templates: data.templates.length,
      sampleCafe: data.templates.find((t) => t.id === 'tpl_03_cafe')?.image_prompt?.slice(0, 80),
    },
    null,
    2,
  ),
);
