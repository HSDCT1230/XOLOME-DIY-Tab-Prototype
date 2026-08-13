# 研发交付说明（DEV HANDOFF）· v3.0

> 可直接交给程序员对接原型 + AIGC。产品版本 **3.0** · 提示词 `2026-08-12e`  
> Figma：https://www.figma.com/design/FX6OEIxqZvFfNkNgytpTXr  
> 飞书 AIGC 表：https://ycn4bd3jvyxg.feishu.cn/wiki/VKxpwEsEQihXAbkm4OZctUg4nDe  
> 飞书产品说明：https://www.feishu.cn/wiki/SGR5wov9xiH3HqkfWtTc7Fg6nuf

---

## 1. 本期上线范围（ship）

仅 **5** 个入口可点击/可走完闭环；其余变身卡原型灰显「未启用」。

| template_id | 产品名 | stylize | 上传 | 视频玩法 ×3 |
|---|---|---|---|---|
| `tpl_00_realtime` | 真人复刻 / 原比例全息动态 | 否 | 真人清晰照片 | 挥手打招呼 / 原地轻轻转圈 / 开心挥手庆祝 |
| `tpl_00_pet_realtime` | 宠物复刻 | 否 | 真实宠物照片 | 宠物跳舞 / 宠物跳高 / 宠物打招呼 |
| `tpl_00_toy_realtime` | 机甲复刻 | 否 | 机甲/可动模型 | 正面展示 / 缓慢转体 / 待机微动 |
| `tpl_00_chaowan_realtime` | 潮玩复刻 | 否 | 潮玩/手办 | 挥手打招呼 / 转圈展示 / 开心跳一下 |
| `tpl_23_person_mecha` | 变身机甲 | 是 | 真人照片 | 机甲出击 / 防御姿态 / 能量蓄力 |

权威集合：`hub-taxonomy.mjs` → `SHIP_TEMPLATE_IDS`。

---

## 2. 用户主路径（按 Figma 屏号）

```
01 首页·入口
  ├─ 01a/b/c 瀑布流 → 上传 → 04 → 05 → 06 → 07
  └─ 02 舱内样片（首页最下方样片条）→ 02a 预览 → 投放全息舱
03a/b/c/d 上传（真人/宠物/机甲/潮玩 分屏）
04 首帧预览 ← 步骤 A 图生图结果
05 玩法 Sheet（3 备选）← 步骤 B 图生视频
06 作品详情（创作流，返回首页）
07 投放设备 Sheet
02 舱内样片 / 02a 示例详情
```

交互约定：

- 未启用风格卡：**不可进入上传**（灰显 +「未启用」角标；原型已断开点击）。
- 弹窗（05/07）：四角圆角 **24**，相对手机左右下内边距 **12**。
- 不画 Tab Bar（由小程序底栏提供）。
- **舱内样片**：首页**最下方**入口，点进 02 合集 → 02a 预览；**唯一 CTA「投放全息舱」**（去 07 选设备）。样片来自 NAS `\\Hjq-nas-1\共享区\H-Box\H-BOX播放素材\4.小台全息舱专用\测试`。UI **不展示**数量/时长。**不要**把示例流编号成 08。

---

## 3. AIGC 两步（必须衔接）

| 步骤 | 输入 | 输出 | 提示词字段 |
|------|------|------|------------|
| A 图生图 | 用户上传图 + `template_id` | 白底单影首帧 | 飞书「图片AIGC提示词」/ JSON `image_prompt` |
| B 图生视频 | 首帧 + `play_id` | 4–5s 短视频 | 飞书「视频AIGC提示词」/ JSON `plays[].video_prompt` |

**复刻**：步骤 A 只允许白底 + 单影，严禁换装/加机甲/风格化改原貌（前缀 `【复刻·原样】`）。  
**变身机甲**：步骤 A 为写实白青绿战甲 + 白底单影（风格化）。

中文表（AIGC 工程师）：飞书 Wiki 表。  
英文机器可读：`aigc-templates.json`（`version: 2026-08-12e`）。

筛选飞书「本期启用=是」→ 仅 15 行（5 模板 × 3 玩法）。

---

## 4. 关键 UI / 资产约定

| 项 | 约定 |
|----|------|
| 画板 | 宽 390；流程屏高 844 |
| 品牌绿 | `#6EC73B` |
| 字体 | Microsoft YaHei |
| 首页标题 | 「快来创作你的全息搭子」（无品牌字标） |
| 复刻卡 | 白底 + 绿描边 + **一层**轻投影；CTA「立即复刻」**实心绿底白字**；无薄荷渐变/多层绿影 |
| 复刻左侧封面 | 素材先 contain 全身进 2:3，槽内 FILL 铺满 |
| 拍摄示意图 | GuideWrap **200×240**，图 **165×220**；黑框取景+绿角标；**禁止 cover 裁切主体** |
| 封面目录 | `covers-v2/` |

---

## 5. 研发对接 ID

- `template_id` / `play_id` / `hub`：见 `hub-taxonomy.mjs` + `aigc-templates.json`
- 玩法名给前端展示；完整视频提示词给模型
- `ship:false` 模板：前端可隐藏或灰显，与原型一致即可

---

## 6. 工程文件清单（程序员优先读）

| 文件 | 用途 |
|------|------|
| `FEATURES.md` | 功能与流程 |
| `TAGS.md` | 标签/模板映射 |
| `hub-taxonomy.mjs` | IA + ship 开关 + 示例样片目录 |
| `aigc-templates.json` | 英文提示词 + plays |
| `AIGC-PROMPT-SPEC.md` | 规格说明 |
| `scripts/aigc-model-prompts.mjs` | 中英提示词源（改提示词改这里） |
| `scripts/build-diy-flow.mjs` | 原型全流程重建（含 02 示例流） |
| `covers-v2/presets/` | 舱内样片海报 |
| `DEV-HANDOFF.md` | 本文 |

---

## 7. 校验清单（v3.0）

- [x] taxonomy / `aigc-templates.json` / 中英提示词：21 模板对齐；ship=5；玩法名与上表一致
- [x] 封面与拍摄示意图文件齐全（`covers-v2/`）
- [x] 首页文案：无 XOLOME 字标；主标题「快来创作你的全息搭子」
- [x] 复刻 / 首页 CTA：实心绿底白字
- [x] 舱内样片：首页样片条 → 02 / 02a；不展示数量/时长；投放全息舱 → 07
- [ ] 发版后在 Figwright Connected 下重跑 `verify-diy-v2-flow.mjs` + `wire-and-verify-flow.mjs`
- [ ] 飞书表 5 个 ship 模板玩法名与上表一致
- [ ] 03a–03d 拍摄示意图主体全身可见（禁止 cover 裁切）
- [ ] 实装：04→05 玩法 3 项按当前 `template_id` 切换（原型演示用宠物复刻三玩法）
