# Konnor Design System

**[打开在线设计规范 ↗](https://konnor-design-system.pages.dev/)　·　[图表指南](https://konnor-design-system.pages.dev/#viz)　·　[试用组件](https://konnor-design-system.pages.dev/#components)　·　[下载设计变量](https://konnor-design-system.pages.dev/#use)　·　[查看 Codex Skill](SKILL.md)**

Konnor Design System 是一套用于产品界面、数据看板、文档和演示的中英文设计规范。设计师可以在网页里比较不同方案，开发者可以直接使用 CSS 变量，安装了 Skill 的 Codex 也能按同一套规则检查作品。

比如，想知道表格怎样排才能多放几行，又不影响阅读？打开[数据看板](https://konnor-design-system.pages.dev/#data)，展开「查看每日明细」，切换「舒适 / 标准 / 紧凑」，就能直接比较行高和留白。

[![Konnor Design System 首页，展示字体排版、色彩主题、间距圆角和可切换密度的工作台](docs/overview.png)](https://konnor-design-system.pages.dev/)

## 交互图表

打开[图表指南](https://konnor-design-system.pages.dev/#viz)，按问题选择图表。图表主色跟随主题，也可以手动选色。点「数据」核对原始记录，点「代码」查看 ECharts 配置。完整的页面交互见 [viz.js](assets/templates/viz.js) 和 [viz.css](assets/templates/viz.css)。

- [面积图](https://konnor-design-system.pages.dev/#area)支持悬停、方向键、Home 和 End 读数。按 Esc 恢复。切换到折线图或 K 线时保留周期。
- [金融图表](https://konnor-design-system.pages.dev/#finance)使用模拟指数。上下两图按 UTC 时段对齐。虚线表示最新收盘，MA 12 取截至所选时段的最近 12 根收盘价均值，开头不足 12 根时按已有样本计算。
- [综合看板](https://konnor-design-system.pages.dev/#data)、[指标卡片](https://konnor-design-system.pages.dev/#kpi)与[数据表格](https://konnor-design-system.pages.dev/#gridtable)共享本地 CSV 最近 14 天的数据。导出文件和代码可包含导入的数值，分享前请核对。

[![面积图的悬停读数、渐隐参考线和时间标签](docs/area.png)](https://konnor-design-system.pages.dev/#area)

## 从你正在做的事开始

| 我想做什么 | 打开这里 | 可以试什么 |
|---|---|---|
| 确认中英文混排效果 | [字体排版](https://konnor-design-system.pages.dev/#type) | 输入自己的标题，调节字号和字重，检查断行 |
| 给产品选一套视觉风格 | [色彩与主题](https://konnor-design-system.pages.dev/#colors) | 切换 5 套主题，复制色值，比较深浅模式 |
| 设计表单和反馈状态 | [组件库](https://konnor-design-system.pages.dev/#components) | 用键盘操作下拉菜单，对比加载骨架、错误和成功状态 |
| 设计数据看板 | [作品表现](https://konnor-design-system.pages.dev/#data) | 切换 7 天和 14 天，用明细核对趋势，或导入本地 CSV |
| 排版一份对外资料 | [文档与 PDF](https://konnor-design-system.pages.dev/#documents) · [演示文稿](https://konnor-design-system.pages.dev/#slides) | 预览阅读版式和 16∶9 幻灯片，使用浏览器打印为 PDF |
| 上线前检查设计 | [设计验收](https://konnor-design-system.pages.dev/#qa) | 逐项核对文字、对齐、对比度、键盘操作和导出效果 |

在线版无需登录。按 **⌘ K** 或 **Ctrl K** 搜索规范，在左下角「设置」切换简体中文和 English。看板初始数据为示例，导入的 CSV 仅在当前页面读取，刷新后恢复示例。

## 把规范用到项目里

### 网页开发

在[调用与资源](https://konnor-design-system.pages.dev/#use)下载 `variables.css`，与 HTML 放在同一目录。下面的例子会应用默认主题、标准密度和标题样式。

```html
<link rel="stylesheet" href="./variables.css">
<main data-kd data-theme="signature" data-density="standard"
      style="font-family:var(--kd-font-sans);color:var(--kd-text);background:var(--kd-bg);padding:var(--kd-pad)">
  <h1 class="kd-h2">我的作品</h1>
  <p class="kd-body">这里收录已完成的设计项目。</p>
</main>
```

需要在其他工具中复用颜色、字号和间距时，可下载 [tokens.json](assets/tokens.json)。字体按设备可用情况回退，仓库不含专有字库。

### 在 Codex 中使用

已安装 [konnor-design](SKILL.md) 的用户可以直接输入下面的请求。网页上的「复制 Skill」复制的是调用名称，安装时还需要完整的规范和资源文件。

> $konnor-design 帮我检查这个看板在手机上的阅读体验。保留品牌色和筛选逻辑，优先修复数字对齐、表格溢出和键盘焦点。

## 源码导航

| 文件 | 用途 |
|---|---|
| [references/](references/) | 设计原则、组件行为、不同载体的排版规范与验收清单 |
| [assets/tokens.json](assets/tokens.json) | 主题、文字层级、间距、圆角和密度的源数据 |
| [controls.css](assets/controls.css) · [controls.js](assets/controls.js) | 表单、选择器等共用控件的样式与行为 |
| [assets/templates/](assets/templates/) | 交互站点模板、双语文案、图表及示例数据 |
| [scripts/](scripts/) | 构建、检查和 Cloudflare Pages 发布脚本 |

<details>
<summary><strong>维护者指南 · 本地预览、发布与回滚</strong></summary>

离线手册和 Pages 共用 [Apache ECharts 6.1.0](assets/vendor/echarts/) 的本地发行文件及许可声明。构建会校验发行文件，运行时无需外部 CDN。

在 Git 仓库根目录运行以下命令，打开 [本地预览](http://localhost:8000/) 检查页面。

```sh
python3 scripts/pages.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

1. 编辑源文件后重新构建。`assets/templates/guide.html` 和 `assets/variables.css` 由脚本生成。
2. 检查 `git diff` 和公开页面。仓库文件和提交历史将对所有人可见。网页还会嵌入规范正文、双语文案和示例数据。请勿提交个人字体、密钥、私人文档或用户导入的 CSV。
3. 将审核过的改动推送到 `main`。Cloudflare Pages 自动运行 `python3 scripts/pages.py`，仅发布 `dist/`。单独修改本机 Skill 不会触发部署。
4. 对照网页的 `kds-revision` 和 Git 提交，复测交互。需要回滚时使用 `git revert` 后推送。同步本机 Skill 时保留专用的 `assets/local-fonts.css`。

</details>
