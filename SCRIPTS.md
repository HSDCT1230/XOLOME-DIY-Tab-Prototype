# DIY Figwright 脚本清单

权威重建入口只有 `scripts/build-diy-flow.mjs`。示例作品是首页最下方样片条 → **02 / 02a**（不要再建成 08）。

## 日常入口

| 入口 | 说明 |
|------|------|
| `scripts/build-diy-flow.mjs` | **权威**：清空并重建全流程屏；读 `covers-v2` + `hub-taxonomy.mjs` |
| `scripts/polish-diy-ui.mjs` | 中文字体 / 边框 / 比例抛光 |
| `scripts/audit-ui-handoff.mjs` | taxonomy / JSON / Figma 屏号 + 示例流接线校验 |
| `scripts/sync-aigc-from-hubs.mjs` | 从 taxonomy 同步 `aigc-templates.json` |
| `scripts/aigc-model-prompts.mjs` | 模型向中/英图生图+视频提示词源 |
| `scripts/sync-aigc-prompts-to-json.mjs` | 把模型向英文提示词写入 `aigc-templates.json` |
| `DEV-HANDOFF.md` | 程序员交付说明 |

前置：Figwright Connected → `127.0.0.1:3055`（见 `CONNECT_PLUGIN.txt`）。

```bash
cd "d:\cursoe_code\XOLOME DIY Tab Prototype"
set NODE_PATH=d:\cursoe_code\tools\figwright\node_modules
node scripts\build-diy-flow.mjs
node scripts\polish-diy-ui.mjs
node scripts\audit-ui-handoff.mjs
```

校验（Figwright 工具目录）：

```bash
cd d:\cursoe_code\tools\figwright
set NODE_PATH=%CD%\node_modules
REM 多文件同时 Connected 时，先 pin DIY 会话（ping 工具看 sessions.all）
set FIGWRIGHT_SESSION_ID=<diy-session-id>
node scripts\verify-diy-v2-flow.mjs
node scripts\wire-and-verify-flow.mjs
```

本目录 `scripts/node_modules` 为 junction → `tools/figwright/node_modules`。**勿删除** `tools/figwright/package.json` / `node_modules` / `plugin/`。

## 仍可用的热修补（当前 Figma 上已落地，仅增量修时用）

| 脚本 | 说明 |
|------|------|
| `patch-dim-inactive-cards.mjs` | 未启用风格卡灰显 +「未启用」角标 |
| `patch-replica-cards-depth.mjs` | 复刻卡白底绿边 + 单层轻影 |
| `patch-green-ctas.mjs` | 「玩一下 / 立即复刻」实心绿底白字 |
| `patch-unwire-inactive.mjs` | 断开未启用风格卡点击 |
| `patch-hub-cover-zoom.mjs` | 首页三大类封面轻微放大 |
| `patch-hub-person-center.mjs` | 首页真人封面水平居中 |
| `patch-sheets-and-blurbs.mjs` | 弹窗四角圆润 + 复刻文案 |
| `patch-replica-covers-fill.mjs` | L2 复刻左侧图铺满 |
| `patch-chaowan-guide.mjs` | 潮玩拍摄示意图热替换 |
| `patch-sheet-underlay.mjs` | 玩法/设备弹窗透底叠层 |
| `patch-player-white.mjs` | 详情播放器白底舞台 |
| `patch-person-mecha-cover.mjs` | 真人变身机甲封面 |

## 资产准备（按需）

| 脚本 | 说明 |
|------|------|
| `prepare-covers-from-src.py` | Desktop/_src → L1 hub + L2 replica + waterfall covers |
| `prepare-chaowan-assets.py` | 潮玩复刻封面 + 拍摄示意图 |
| `tighten-replica-covers.py` | 四个复刻左侧封面收紧主体 |
| `fix-guide-frames.py` | 拍摄示意图：全身 contain |
| `fix-home-hubs.py` / `make-hub-thumbs.py` | 首页三大类横幅 / 缩略图 |
| `fix-guides-hubs-watermarks.py` / `scrub-guide-br-watermarks.py` | 去水印 |

## 工程运行时（留在 tools/figwright）

| 路径 | 原因 |
|------|------|
| `tools/figwright/node_modules/` | RPC 依赖 |
| `tools/figwright/plugin/` | Figma 插件 |
| `tools/figwright/scripts/verify-diy-v2-flow.mjs` | 全流程校验 |
| `tools/figwright/scripts/wire-and-verify-flow.mjs` | 连线 + 校验（含 02 示例流） |

## 路径约定

| 用途 | 权威路径 |
|------|----------|
| 原型根 | 本目录 |
| 封面 | `covers-v2/`（示例海报 `covers-v2/presets/`） |
| 分类 | `hub-taxonomy.mjs` |
