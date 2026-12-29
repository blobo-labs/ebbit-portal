Ebbit 帮你集中查看多个 AI 客户端的额度和用量变化。

[访问官网](https://blobo-labs.github.io/ebbit-portal/)

## 更新客户端支持表

网站直接使用仓库中的静态文件，构建和预览均不需要应用源码或网络服务。[版本选择](releases/selected.json)分别固定 Lite、Full 和 Windows。首批快照对照本站 143f165 的展示内容，Mac 版本号对应本地核对过的构建，Windows 使用开发标识。构建编号不代表商店发布状态。

1. 只从待展示版本导入审核过的公开 JSON，放入 releases。沿用旧文件以便回退。核对客户端品牌、图标授权、官网链接、说明键及中英文翻译。
2. 更新 selected.json 中对应版本，同时复核下方的九项能力及对应版本，运行 `node tools/catalog.cjs --write`。生成器更新 site.js 的标记区，保留手写翻译、官方链接、演示数据和交互。若脚本内容变化，同步更新 index.html 的脚本缓存版本。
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

### 客户端功能标记

[逐客户端核对记录](CAPABILITIES.md)列出各版本的实际支持项、适用范围和来源。[能力清单](releases/capabilities.json)独立于原始发布快照，按列记录剩余额度、额度预测、剩余积分、账户余额、重置时间、多账号、Token 趋势、流量和任务状态。网页表格展示其中八项，账户余额保留在核对数据和 DeepSeek Harness 的 ⓘ 说明中。

- `all` 表示三版，`mac` 表示 Lite 与 Full，`full` 表示仅 Full，`full+win` 表示 Full 与 Windows。支持的版本显示绿点，其余版本显示黄点。
- 任务状态按 Mac 菜单栏可监测的实际来源核对，不能从 Token 或流量推断。变更时同步核对 site.js 中等待回复的客户端和各客户端适用范围。
- 剩余积分只计套餐内按点数发放且可单独查看的余量。另购、活动赠送、货币余额与未分来源的积分合计均不计。更换版本时核对实际读取字段，不能仅凭记录名含 credits 判断。
- `vendor` 表示仅确认厂商或指定扩展可提供，显示灰点。已确认客户端在所列范围内没有这项功能才填 `-`。本版没有实现且客户端情况未确认时填 `?`，网页留空。
- 多账号需能区分个人使用的多个账号，仅有团队或家庭成员报表不计。更换快照时逐项复核并更新 versions，保持与 selected.json 一致。核对记录、页面说明和浏览器预期一并更新。生成器检查客户端集合、版本、表头顺序、Token 和流量标记，避免把缺少审核记录的能力直接判成不支持。


### 客户端排列和说明

三版共用所有发布清单的并集。按 AI 用户对厂商的熟悉程度手动排列，独立项目按品牌排列。site.js 中的 clientFamilies 每组对应一家厂商或一个独立项目，同组客户端相邻。尚未安排位置的新客户端自动排在末尾。每个客户端保留自己的官网、能力和说明。版本切换只改变展示状态、说明和统计，未接入的客户端不计入支持数量。

跨品牌关系可对照 [GitHub 与 Microsoft](https://blog.github.com/news-insights/company-news/github-and-microsoft/)、[阿里巴巴与 Qoder](https://www.alibabagroup.com/en-US/document-2016703577908576256)、[腾讯云 WorkBuddy 与 CodeBuddy](https://cloud.tencent.com/document/product/1831/134367)、[字节跳动 TRAE 与豆包](https://seed.bytedance.com/zh/blog/seed2-1-officially-released-advancing-ai-productivity)及 [LM Studio Bionic](https://lmstudio.ai/docs/bionic)。
