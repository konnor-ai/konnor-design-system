# Konnor Design System

个人设计规范、双语交互示例与 Codex Skill。仓库私有，网站公开。网页会嵌入 references 下的规范正文和示例数据，请勿在这些文件中放私人信息。

## 发布

修改 assets/templates、assets/tokens.json、assets/controls.* 或 references 后运行 `python3 scripts/pages.py`，检查 dist/index.html，提交审核过的源文件与生成结果。Cloudflare Pages 的生产分支为 main，构建命令为 `python3 scripts/pages.py`，输出目录为 `dist`。推送前检查 git diff，发布后核对线上版本和交互。不要上传个人字体、密钥或用户导入的 CSV。

## 维护

assets/templates/guide.html 和 assets/variables.css 自动生成。仅编辑本机已安装的 Skill 不会触发 Git 推送。站点和 Skill 共同改动应从本仓库维护，保留本机专用的 assets/local-fonts.css。回滚采用 git revert 后推送。
