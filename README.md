Ebbit 帮你集中查看多个 AI 客户端的额度和用量变化。

[访问官网](https://blobo-labs.github.io/ebbit-portal/)

## 更新客户端支持表

网站直接使用仓库中的静态文件，构建和预览均不需要应用源码或网络服务。[版本选择](releases/selected.json)分别固定 Lite、Full 和 Windows。首批快照对照本站 143f165 的展示内容，Mac 版本号对应本地核对过的构建，Windows 使用开发标识。构建编号不代表商店发布状态。

1. 只从待展示版本导入审核过的公开 JSON，放入 releases。沿用旧文件以便回退。核对客户端品牌、图标授权、官网链接、说明键及中英文翻译。
2. 更新 selected.json 中对应版本，运行 `node tools/catalog.cjs --write`。生成器更新 site.js 的标记区，保留手写翻译、官方链接、演示数据和交互。若脚本内容变化，同步更新 index.html 的脚本缓存版本。
3. 运行 `node tools/catalog.cjs` 和 `node tools/check-demo.cjs`。通过 `python3 -m http.server 8000 --bind 127.0.0.1` 在本机检查两种语言和三个版本。
4. 发布状态由页面文案单独管理。Windows 仍处于开发中。需要回退时恢复旧版本选择并重新生成。上述步骤不发布网站。

Mac 快照由应用仓库使用 --app 对照实际签名包生成。核对可选服务开关后再选用快照。仅有流量能力的客户端允许使用内置或桌面识别方式，不应标注额度或本地历史。

### 本地回归

运行 `node tools/catalog.cjs` 和 `node tools/check-demo.cjs`。安装 Chrome 和 Python 3 后，可以继续运行以下检查。临时站点只监听本机，结束后清理，不部署网站。

```sh
npm install --no-save --package-lock=false --ignore-scripts playwright-core@1.56.1
bash tools/check-browser.sh
```

浏览器测试使用动态分配的本机端口，可并行运行。测试从首页点击隐私政策、使用条款并返回，检查两种语言、演示标签实际显示的面板、链接和图片。仅检查外部站点地址格式，不请求外部内容。下载尚未开放时不模拟安装。
