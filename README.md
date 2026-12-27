# Ebbit 官网

[访问官网](https://blobo-labs.github.io/ebbit-portal/) · [支持的客户端](https://blobo-labs.github.io/ebbit-portal/#support) · [版本对比](https://blobo-labs.github.io/ebbit-portal/#compare)

Ebbit 帮助用户查看 AI 客户端的用量、Token 趋势和实时网速。本站介绍 macOS Lite、Full 和开发中的 Windows 版。图表使用示例数据，网站不读取本机客户端记录。目前下载区仅展示发布状态，不托管安装包。

## 本机预览

站点使用原生 HTML、CSS 和 JavaScript，无需构建或安装依赖。在仓库根目录运行以下命令，需要 Python 3。

```sh
python3 tools/preview.py
```

打开 [本机预览](http://127.0.0.1:4173/ebbit-portal/)，按 `Ctrl+C` 停止。预览服务仅监听本机，沿用 GitHub Pages 的项目路径，只提供网页及静态资源。Lite 的开发包和商店签名包均跳转到[正式官网的 Full 介绍](https://blobo-labs.github.io/ebbit-portal/#full)。

## 修改与发布

| 文件 | 维护内容 |
|---|---|
| `index.html` | 页面结构、介绍文案和站内锚点 |
| `style.css` | 桌面与移动端布局、颜色和字体 |
| `site.js` | 客户端列表、官网链接、语言切换和示例图表 |
| `assets/` | 应用图标和第三方许可 |
| `.nojekyll` | 让 GitHub Pages 直接提供静态文件 |

资源路径使用 `./assets/` 等相对路径。保留 `#full`、`#windows` 和 `#download`，以便已发布的链接继续定位到对应内容。发布前在本机检查中英文、三个版本的客户端列表和窄屏布局。

在 `main` 上提交并检查改动后，将同一个提交推送到源码分支和 GitHub Pages 发布分支。发布目录为 `gh-pages` 的根目录。

```sh
git push origin main main:gh-pages
```

等待部署完成后，打开[正式官网](https://blobo-labs.github.io/ebbit-portal/)和 [Lite 跳转入口](https://blobo-labs.github.io/ebbit-portal/#full)，确认样式、图标和锚点正常。

## 客户端与语言

- **展示范围**　Mac 将 53 个产品合并为 52 个展示项。ChatGPT 和 Codex 共用一项，Token 历史仅涵盖 Codex 会话。Windows 展示 12 个用量条目，暂不支持按客户端测速。
- **清单维护**　对照 Ebbit 的 `clients.json` 和 `DesktopCatalog.swift`，合并桌面应用与目录别名，排除旧流量标识和仅通过命令行或扩展发现的条目。保留旧安装识别的 Air 和 OpenHands 暂不展示。
- **产品链接**　点击客户端打开官网首页。ChatGPT 前往 chatgpt.com，Codex 前往 openai.com。同品牌的不同产品可以共用首页。
- **语言选择**　首次访问时跟随浏览器语言，中文环境使用简体中文，其他语言使用英文。页面在本机保存语言偏好，切换语言时保留已选平台和示例图表。

Mac 合并项使用 OpenAI 官方 Blossom 标志。下表中单独展示的客户端图标与 Ebbit 的 `assets/icons` 共用同一批资源。同步时注意 Grok Build 的网站文件名是 `grok-build.png`，仓库中是 `grok_build.png`。图标的权利归各产品所有，原有开源图标许可见 [保留的许可文件](assets/icons-license.txt)。

## 12 个用量客户端的图标来源

使用 macOS 系统实际显示的应用图标。Codex 取自签名应用中的 `Contents/Resources/icon-codex-light.png`。核对时使用 `codesign --verify --strict` 验证应用签名。应用版本代表本次核对的本机来源。第三方图标归各自权利人所有。

| 文件名 | 应用 | 版本 | 包标识 |
|---|---|---|---|
| `codex.png` | ChatGPT | 26.1218.51550 | `com.openai.codex` |
| `claude-code.png` | Claude | 20.3155.1 | `com.anthropic.claudefordesktop` |
| `antigravity.png` | Antigravity | 2.43.1 | `com.google.antigravity` |
| `codebuddy.png` | CodeBuddy CN | 5.1.1 | `com.tencent.codebuddycn` |
| `dsh.png` | DeepSeek Harness | 0.3.0-rc.5 | `com.deepseek.dsh` |
| `doubao.png` | Doubao | 2.42.12 | `com.bot.pc.doubao` |
| `grok-bot.png` | Grok Bot | 1.15.1 | `com.anysphere.sand` |
| `grok-build.png` | Grok Build | 3.36.4 | `com.todesktop.230313mzl4w4u92` |
| `trae.png` | Trae CN | 3.4.45 | `cn.trae.app` |
| `trae-intl.png` | Trae | 3.6.38 | `com.trae.app` |
| `workbuddy-ai.png` | WorkBuddy AI | 5.13.4 | `com.workbuddy.workbuddy-ai` |
| `workbuddy.png` | WorkBuddy | 5.13.2 | `com.tencent.workbuddy.mac` |

Trae 国内版和国际版使用同一图案。WorkBuddy 和 WorkBuddy AI 也使用同一图案。Grok Bot 与 Grok Build 须分别保留独立资源。

仅网速分组的图标来自对应 Mac 应用，见[图标来源与产品链接](ICON-SOURCES.md)。
