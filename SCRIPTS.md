# DIY Figwright 脚本清单

## 日常入口（请用这些）

| 入口 | 位置 | 说明 |
|------|------|------|
| `scripts/build-diy-flow.mjs` | **本目录（权威）** | 清空并重建全流程屏；读 `covers-v2` + `hub-taxonomy.mjs` |
| `scripts/polish-diy-ui.mjs` | **本目录（权威）** | 中文字体 / 边框 / 比例抛光 |
| `scripts/sync-aigc-from-hubs.mjs` | 本目录 | 从 taxonomy 同步 `aigc-templates.json` |
| `scripts/aigc-model-prompts.mjs` | 本目录 | 模型向中/英图生图+视频提示词源 |
| `scripts/sync-aigc-prompts-to-json.mjs` | 本目录 | 把模型向英文提示词写入 `aigc-templates.json` |
| `scripts/patch-dim-inactive-cards.mjs` | 本目录 | 本期未启用风格卡灰显 +「未启用」角标 |
| `scripts/patch-replica-cards-depth.mjs` | 本目录 | 复刻卡简约科技感（白底绿边 + 单层轻影） |
| `scripts/patch-green-ctas.mjs` | 本目录 | 「玩一下 / 立即复刻」实心绿底白字 |
| `scripts/patch-unwire-inactive.mjs` | 本目录 | 断开未启用风格卡点击 |
| `scripts/patch-hub-cover-zoom.mjs` | 本目录 | 首页三大类封面轻微放大 |
| `scripts/patch-hub-person-center.mjs` | 本目录 | 首页真人封面水平居中 |
| `scripts/audit-ui-handoff.mjs` | 本目录 | taxonomy / JSON / Figma 屏校验（需 Figwright） |
| `DEV-HANDOFF.md` | 本目录 | 程序员交付说明 |

前置：Figwright Connected → `127.0.0.1:3055`（见 `CONNECT_PLUGIN.txt`）。

```bash
cd "d:\cursoe_code\XOLOME DIY Tab Prototype"
set NODE_PATH=d:\cursoe_code\tools\figwright\node_modules
node scripts\build-diy-flow.mjs
node scripts\polish-diy-ui.mjs
```

校验（在 Figwright 工具目录）：

```bash
cd d:\cursoe_code\tools\figwright
set NODE_PATH=%CD%\node_modules
node scripts\verify-diy-v2-flow.mjs
node scripts\wire-and-verify-flow.mjs
```

本目录 `scripts/node_modules` 为 junction → `tools/figwright/node_modules`。**勿删除** `tools/figwright/package.json` / `node_modules` / `plugin/`。

## 资产准备（按需）

| 脚本 | 说明 |
|------|------|
| `prepare-covers-from-src.py` | Desktop/_src → L1 hub + L2 replica + waterfall covers |
| `prepare-chaowan-assets.py` | 潮玩复刻封面 + 拍摄示意图 |
| `tighten-replica-covers.py` | 四个复刻左侧封面收紧主体（铺满 2:3） |
| `fix-guide-frames.py` | 拍摄示意图：取景框 / AF / 全身 contain |
| `fix-home-hubs.py` / `make-hub-thumbs.py` | 首页三大类横幅 / 缩略图 |
| `fix-guides-hubs-watermarks.py` / `scrub-guide-br-watermarks.py` | 去水印 |

## 热修补（已落地逻辑多半已并入 build；仅增量修 Figma 时用）

| 脚本 | 说明 |
|------|------|
| `patch-sheets-and-blurbs.mjs` | 弹窗四角圆润 + 复刻文案模板 |
| `patch-replica-covers-fill.mjs` | L2 复刻左侧图铺满、贴齐绿框 |
| `patch-chaowan-guide.mjs` | 潮玩拍摄示意图热替换 |
| `patch-sheet-underlay.mjs` | 玩法/设备弹窗透底叠层 |
| `patch-player-white.mjs` | 详情播放器白底舞台 |
| `patch-person-mecha-cover.mjs` | 真人变身机甲封面 |
| `fix-l2-card-widths.mjs` / `_patch-home-v2.mjs` | 历史布局修补 |

## 工程运行时（留在 tools/figwright）

| 路径 | 原因 |
|------|------|
| `tools/figwright/node_modules/` | RPC 依赖 |
| `tools/figwright/plugin/` | Figma 插件 |
| `tools/figwright/scripts/verify-diy-v2-flow.mjs` | 全流程校验 |
| `tools/figwright/scripts/wire-and-verify-flow.mjs` | 连线 + 校验 |

## 路径约定

| 用途 | 权威路径 |
|------|----------|
| 原型包根 | `XOLOME DIY Tab Prototype/` |
| 正式封面 | `covers-v2/`（`_src/` 不入库） |
| 分类 / 文案 | `hub-taxonomy.mjs` |
| AIGC JSON | `aigc-templates.json` |
