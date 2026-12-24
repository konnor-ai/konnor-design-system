---
name: konnor-design
description: Konnor 个人设计系统。用户要求“用我的设计规范”、Konnor 风格、JYBD 视觉，或为本人原创网站、应用、数据可视化、看板、PDF、报告、演示文稿、长图做视觉设计、排版或视觉审查时使用。纯文案、分析、非视觉代码任务不触发。已有品牌、模板和局部修复优先保留原设计。
---

# Konnor Design System

先识别交付形式、读者、现有规范和编辑范围。用户明确的本次要求优先。现有产品读取自己的组件、变量和设计稿，只把缺失的部分映射到本系统。只审查时按位置、现象、影响、建议报告，不直接修改。普通创作直接完成所求产物，避免另交一份设计说明。

1. 读 [设计原则](references/principles.md) 和 [基础规范](references/foundations.md)。无品牌的个人作品默认 Signature。全站初始密度为标准，舒适和紧凑由用户切换，页面间保持一致。已有品牌选 Brand Adaptive，先取真实项目值。只读取相关章节。
2. 数值源为 [tokens.json](assets/tokens.json)。网页中文默认 PingFang SC，英文与数字默认 OpenAI Sans。HTML 可引入 [variables.css](assets/variables.css)，在容器挂 data-kd、data-theme 和 data-density。表单优先复用 [控件样式](assets/controls.css)（已并入 variables.css）与 [选择器](assets/controls.js)。其他媒介按角色重建，不照抄网页单位。已有工具的生成、权限、验证要求仍适用。
3. 按下表加载相关规范。需要实例时查 assets/templates/guide.html，可离线浏览。不要把示例数据、Konnor 署名、演示 UI、具体年份或示例文案带入他人项目。
4. 交付前执行 [验收](references/qa.md)。修正后复测。说明实际字体替代、缺失和未测试范围。不得凭 CSS 声明宣称已加载或嵌入字体。

|任务|按需阅读|
|---|---|
|网站、产品界面、移动端、AI 工具|[布局](references/layout.md) 和 [组件](references/components.md)|
|数据可视化、看板、金融与研究图表|[数据](references/data.md) 加对应载体。交互实例见 [图表指南](assets/templates/guide.html#viz)，实现见 [图表逻辑](assets/templates/viz.js) 和 [样式](assets/templates/viz.css)|
|PDF、Word、长文|[文档](references/documents.md)|
|PPT、演示|[演示](references/slides.md)|
|社交媒体、长图、海报|[图文](references/social.md)|
|主题切换、品牌映射、颜色选择|[主题](references/themes.md)|

## 数据可视化
先核对数据来源、时间粒度、单位与计算口径，再按问题选图。无现成图表栈的网页可复用本地 Apache ECharts 和主题变量。结合项目实际数据实现图表、读数、明细与导出，保留已有键盘操作、深浅主题和小屏可读性。示例必须标明来源与范围，不能把模拟行情带入真实业务。按需查阅对应实现，不必加载整个离线手册或压缩库。

## 维护
任务偏好留在当前任务。项目约定仅作用于项目。用户明确确认全局变更才更新本 Skill。先改 tokens 或对应规范，再用 python3 scripts/build.py 生成 CSS 和站点，执行 python3 scripts/check.py，复测示例；按需导出迁移包。无需修改全局钩子。其他宿主可将本目录作为上下文，保留相对路径，按其原生机制导入。只在获得授权后对外发布。
