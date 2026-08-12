# XOLOME DIY Tab Prototype

独立 Git 仓库：XOLOME 小程序 DIY Tab 的 Figma 产品原型工程包（标签体系、流程屏、AIGC 规格、封面素材、Figwright 构建脚本）。

**Version:** 2.0.0 · tag `diy-tab-v2.0`

> 已与 `XOLOme-miniapp` 解耦；本目录为唯一权威源。

## Figma

- 文件：[XOLOME DIY Tab Prototype](https://www.figma.com/design/FX6OEIxqZvFfNkNgytpTXr)
- 飞书 AIGC 表：https://ycn4bd3jvyxg.feishu.cn/wiki/VKxpwEsEQihXAbkm4OZctUg4nDe

## 本地路径

```
d:\cursoe_code\XOLOME DIY Tab Prototype\   ← 本仓库
d:\cursoe_code\tools\figwright\            ← Figwright 运行时（插件 + node_modules）
d:\cursoe_code\XOLOme-Miniapp\             ← 小程序（不再内嵌本原型）
```

## 快速重建

1. Figma Desktop 打开上述文件 → Plugins → Figwright → **Connected**（见 `CONNECT_PLUGIN.txt`）
2. 执行：

```bash
cd d:\cursoe_code\tools\figwright
npm i
set NODE_PATH=%CD%\node_modules
node "..\..\XOLOME DIY Tab Prototype\scripts\build-diy-flow.mjs"
node "..\..\XOLOME DIY Tab Prototype\scripts\polish-diy-ui.mjs"
```

## IA v2

1. 一级：真人 / 宠物 / 玩具全息动态
2. 二级：复刻 + 变身风格瀑布流
3. 三级起：上传 → 首帧 → 玩法 → 详情 → 设备

分类定义见 `hub-taxonomy.mjs`（真人 13 · 宠物 5 · 玩具 4）。

## 目录结构

```
XOLOME DIY Tab Prototype/
  README.md / VERSION.md / TAGS.md / FEATURES.md / SCRIPTS.md
  AIGC-PROMPT-SPEC.md / aigc-templates.json / hub-taxonomy.mjs
  CONNECT_PLUGIN.txt
  scripts/          # build-diy-flow.mjs 等（权威构建源）
  covers-v2/        # 正式封面、hub 横幅、拍摄示意图
  covers/ assets/ samples/
```

## 约定摘要

- 画板宽 **390**；流程屏高 **844**；首页可滚动
- 品牌绿 `#6ec73b`；中文字体 **Microsoft YaHei**
- **不画 Tab Bar**（由小程序底栏耦合）
- 拍摄示意图：`contain` 全身 / 全貌，禁止 cover 裁切

## 文档索引

| 文档 | 内容 |
|------|------|
| [VERSION.md](./VERSION.md) | 版本与 IA 摘要 |
| [TAGS.md](./TAGS.md) | 标签与模板映射 |
| [FEATURES.md](./FEATURES.md) | 流程屏能力 |
| [SCRIPTS.md](./SCRIPTS.md) | 脚本入口 |
| [AIGC-PROMPT-SPEC.md](./AIGC-PROMPT-SPEC.md) | 图生图 / 图生视频规格 |
