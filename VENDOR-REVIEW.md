# Ebbit 三版同时标黄的项目

按调整前的能力表与[选用的发布版本](releases/selected.json)核对。浏览器切换 Lite、Full、Windows 后逐格比较，只有 39 个客户端的 101 项在三个版本下始终为黄色，全部来自 `vendor`。每项按客户端和列名去重。切换版本不会让其中任何一项变绿。Windows 尚未收录的客户端也沿用厂商标记。

| 原列 | 三版全黄 | 复核要点 |
|---|---:|---|
| 剩余额度 | 19 | 核对是否可见剩余值、比例或同一上限下的已用量。ClinePass 仍待确认。 |
| 剩余积分 | 17 | 10 项有套餐余量、资源包读数或可由当期已用量与上限确定。另 7 项未证实可与增购、赠送分开查看。 |
| 账户余额 | 11 | 包括有地区限制的个人钱包、企业预付金、迁移余额和指定扩展。 |
| 重置时间 | 22 | 包括达到限额后弹出的时间、官方固定重置时间和同账号共享窗口。 |
| 多账号 | 22 | 4 项可分账号查看，17 项依据团队成员报表，1 项依据家庭成员用量。成员报表未证明个人可以切换登录历史。 |
| Token 趋势 | 10 | 部分需企业接口或扩展。 |
| 额度预测、流量 | 0 | 无三版全黄的项目。 |

## 复核后的网页标记

- 黄点表示「其他 Ebbit 版本支持」，灰点表示「厂商或扩展提供，Ebbit 暂不支持」。
- 18 个成员报表已移出「多账号」。其中 Gemini 现根据独立网页登录后的账号历史标记为 Mac 支持，其余 17 个仍留空。另 4 个也只证实分账号查看，历史、账户切换和同时在线需分别判断。
- 加粗待证的 8 项，对应单元格已留空。官方资料不足以确认可单独查看，也无法据此认定功能不存在。其余列的结论独立。

## 逐客户端依据

表内只列出三版全黄的单元格。「分账号」「团队成员」「家庭成员」都对应原表的「多账号」。各行数字链接指向厂商、项目文档或官方目录。扩展目录中的说明可能来自第三方作者，不代表原生集成。本次核对公开资料和本地页面，未逐一登录付费账号。[更新后的能力表](releases/capabilities.json)已区分其他版本和外部来源。

| 客户端 | 对应项目 | 在哪里查看及限制 |
|---|---|---|
| ChatGPT / Codex | 账户余额 | 美国符合条件的账号可查 ChatGPT 网页美元余额，含礼品卡等资金，和 Codex 套餐积分无关。 [1](https://help.openai.com/en/articles/20001508-using-your-chatgpt-balance) |
| Claude Code | 重置时间 | 复核后已更新。Lite 1.10.76 和 Full 1.10.61 可直接读取 Claude 桌面版记录的重置时间。Windows 开发版 2e446e7 开启本机统计并接入 Claude Code 状态栏后也可查看重置时间。 [1](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work) |
| Antigravity | 账户余额 | Workspace 管理员可查组织预付金额。个人模型额度与这个钱包分开。 [1](https://antigravity.google/docs/workspace/) |
| Trae CN | **剩余积分待证** | 官网头像下的积分管理有积分详情，但会员积分同时包含订阅和增购。Ebbit 读取钱包合计。 [1](https://docs.trae.cn/ide_subscription-management) [2](https://docs.trae.cn/ide_plans-and-billing) |
| WorkBuddy | 剩余额度、**剩余积分待证**、重置时间 | 限免模型的额度和下次重置在模型选择器。套餐与积分页有消耗明细，未确认单列套餐剩余点数。Full 合并各包。 [1](https://www.workbuddy.cn/docs/workbuddy/Credits) [2](https://www.workbuddy.cn/docs/workbuddy/Pricing) [3](https://www.workbuddy.cn/docs/workbuddy/Usage) |
| WorkBuddy AI | **剩余积分待证** | 国际版有按月发放的基础积分，也可查签到奖励。未确认订阅余量能单列。Full 读取合计。 [1](https://www.workbuddy.ai/docs/workbuddy/pricing) [2](https://www.workbuddy.ai/docs/workbuddy/check-in-credits) |
| WorkBuddy Code | 剩余积分 | 官网个人主页可查资源包的可用与已用积分，需按订阅包查看。Full 合并各包。 [1](https://www.codebuddy.cn/docs/ide/Account/pricing) [2](https://www.codebuddy.cn/docs/ide/Account/usage) |
| MiniMax Code | **剩余积分待证** | 规则确认有按月发放的会员积分，未确认单列余量的入口。Ebbit 在未订阅 M Plan 时读取的积分不能证明这一项。 [1](https://code.minimax.cn/doc/zh/credit-rules.html) |
| JetBrains AI · Junie | 剩余积分、重置时间、团队成员 | IDE 的 AI 面板有套餐消耗比例及恢复倒计时，不能把增购余额全算进来。组织后台另有成员报表。Ebbit 只读余额。 [1](https://support.jetbrains.com/hc/en-us/articles/40036604870162-When-will-the-monthly-quota-get-renewed) [2](https://www.jetbrains.com/help/ai-assistant/licensing-and-subscriptions.html) [3](https://www.jetbrains.com/help/air/ai-credits-consumption.html) |
| 百度 Comate | 团队成员 | 企业版的管理员可监控成员消耗。个人席位、增购和赠送是不同来源。 [1](https://comate.baidu.com/zh/enterprise) |
| Manus | 团队成员 | 团队所有者或超级管理员可查成员消耗。Ebbit 的积分分项只对应同一账号。 [1](https://help.manus.im/en/articles/12897463-where-can-i-see-my-credits-usage-in-my-manus-team-workspace) |
| Hermes Desktop | 剩余额度、剩余积分、重置时间、团队成员 | Nous 的 Usage 提供周期窗口及重置。部分方案的 Billing 将订阅与充值分开列示。团队管理员另可按人查看。 [1](https://portal.nousresearch.com/docs/billing-usage-and-api-keys) |
| Cline Desktop | **剩余额度待证** | ClinePass 文档可证存在三个限额窗口和仪表盘，但未明确显示剩余量或可换算的比例。 [1](https://docs.cline.bot/getting-started/clinepass) |
| Kilo Desktop | 剩余额度、重置时间、团队成员 | 绑定 ChatGPT 后，CLI 或 VS Code 可查窗口百分比和重置时间。未证实桌面版有相同入口。团队分析按成员分组。 [1](https://kilo.ai/docs/ai-providers/openai-chatgpt-plus-pro) [2](https://kilo.ai/docs/collaborate/teams/analytics) |
| GitHub Copilot | 剩余额度、剩余积分、重置时间、团队成员 | Mac 版登录 GitHub 后可自动刷新当前账号的套餐额度、可核实的积分和重置时间。Visual Studio 可查月度余量。GitHub 按套餐区分内含积分和额外消耗，可由月配额扣减。官方规定每月首日 UTC 零点重置。企业账单按用户统计。 [1](https://learn.microsoft.com/en-us/visualstudio/ide/copilot-usage-and-models) [2](https://docs.github.com/en/copilot/how-tos/manage-and-track-spending/monitor-ai-usage) [3](https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing) [4](https://docs.github.com/en/billing/how-tos/products/view-productlicense-use) |
| Kimi / Kimi Code | 剩余额度、剩余积分、账户余额、重置时间 | Kimi Code 的 /usage 查额度。会员页显示月积分池剩余比例与刷新时间。额外用量包的余额以人民币显示。 [1](https://www.kimi.com/en/help/kimi-code/faq) [2](https://www.kimi.com/en/help/membership/membership-pricing) [3](https://www.kimi.com/en/help/membership/membership-extra-usage) |
| OpenCode | 剩余额度、账户余额、重置时间、团队成员 | Go 用量接口返回已用百分比和恢复时间。Console 有预付余额，工作区导出可按成员或服务账号筛选。 [1](https://opencode.ai/docs/console/go/) [2](https://opencode.ai/docs/console/billing/) [3](https://opencode.ai/docs/console/api/usage-export/) |
| OpenClaw | 剩余额度、账户余额、重置时间、分账号 | 有管理员权限可展开供应商看各账号限额和余额。上游支持时提供剩余百分比、重置和分币种余额。 [1](https://docs.openclaw.ai/concepts/usage-tracking) |
| Qoder | **剩余积分待证**、团队成员 | 厂商列出积分发放来源和到期记录，未证实可直接查看单独的套餐剩余点数。Ebbit 分个人和共享池。组织接口按成员查消耗。 [1](https://docs.qoder.com/Credits) [2](https://docs.qoder.com/account/teams/openapi/usage) |
| Gemini | 剩余额度、重置时间、家庭成员 | 两版 Mac 已接入 Gemini 用量页的剩余额度和重置时间。Google One 家庭页统计家庭成员消耗。 [1](https://support.google.com/gemini/answer/16275805?hl=en) [2](https://support.google.com/googleone/answer/16287445) |
| Microsoft Copilot | 剩余额度、重置时间、团队成员 | 部分地区 Microsoft 365 Premium 或 Pro 可在设置查周限额与使用情况，达到上限会提示恢复时刻。管理 API 按用户统计。 [1](https://support.microsoft.com/en-gb/microsoft-365-copilot/understand-copilot-credits-microsoft-365) [2](https://learn.microsoft.com/microsoft-365/copilot/extensibility/api/admin-settings/cost-management/usage-reports-overview) |
| Claude Duet | 重置时间 | 复核后已更新。Lite 和 Full 可显示 Claude 桌面版的共享额度重置时间，仅同账号、同组织适用。 [1](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) [2](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work) |
| AionUi | 账户余额 | 预付模式有货币余额，使用自己的密钥时不适用。 [1](https://www.aionui.com/terms) |
| Amp | 剩余额度、团队成员、Token 趋势 | 企业成员可看自己的余量。工作区报表按人、日期和 Token 分组。 [1](https://ampcode.com/docs/enterprise/workspace-entitlements) [2](https://ampcode.com/docs/collaborate/workspaces) |
| Chatbox AI | 剩余积分、重置时间 | 许可证的账户概览有剩余点数和下一次补充日期。 [1](https://releases.chatboxai.app/en/guide/chatbox-ai/quota) [2](https://chatboxai.app/en/guide/chatbox-ai/plans) |
| Cherry Studio | Token 趋势 | 用量统计的每日热力图可切换到 Token 维度。 [1](https://github.com/CherryHQ/cherry-studio-docs/blob/main/pre-basic/settings/usage.md) |
| Devin Desktop | 剩余额度、**剩余积分待证**、账户余额、重置时间、团队成员、Token 趋势 | 桌面用量表显示额度和重置。月度提示积分只适用于旧合同，未确认分开显示剩余值。美元余额仅指旧加量包迁移。团队接口按成员统计，按 Token 计费的团队可查日数据。 [1](https://docs.devin.ai/desktop/accounts/quota) [2](https://docs.devin.ai/desktop/accounts/usage) [3](https://docs.devin.ai/desktop/accounts/api-reference/get-consumption) |
| Granola | 团队成员 | 工作区管理员接口可查成员的活动量，包含消息数。 [1](https://docs.granola.ai/analytics) |
| LobeHub | 剩余积分、重置时间、团队成员、Token 趋势 | 充值页区分订阅和充值积分，计划页标明刷新时间。Pro 工作区支持成员统计，智能体统计可按天看 Token。 [1](https://lobehub.com/docs/usage/subscription/how-to-top-up-credits) [2](https://lobehub.com/workspace) [3](https://lobehub.com/docs/usage/subscription/how-to-subscription-plan) [4](https://lobehub.com/docs/usage/agent/agent-profile) |
| Mistral Vibe | 剩余额度、账户余额、重置时间、Token 趋势 | 复核后 Lite 和 Full 已接入同日开始并结束的本机会话。CLI 的 /usage 查询周期用量与重置。组织账单显示预付余额。每日 Token 序列在企业管理接口。 [1](https://docs.mistral.ai/vibe/code/cli/api-keys-profiles) [2](https://docs.mistral.ai/admin/billing-usage/billing) [3](https://docs.mistral.ai/admin/admin-api/usage-metrics) |
| Msty Studio | Token 趋势 | Studio 的 Insights 可按日查看模型 Token 使用情况，不含 Nexus 的订阅提醒。 [1](https://docs.msty.ai/studio/managing-models/insights) |
| Open WebUI Desktop | 团队成员、Token 趋势 | 站点管理员报表支持用户统计和按时间查看 Token，个人页面权限不同。 [1](https://docs.openwebui.com/features/analytics/) |
| OpenChamber | 剩余额度、剩余积分、账户余额、重置时间、分账号、Token 趋势 | 用量页按上游提供窗口和重置。Abacus.AI Usage、Provider Ledger、Claude Pool 分别涉及月积分、余额和多账号，用前需安装扩展。按日 Token 统计见更新记录。 [1](https://github.com/openchamber/openchamber/blob/main/packages/docs/content/docs/usage.mdx) [2](https://openchamber.dev/extensions/) [3](https://openchamber.dev/pt/changelog/) |
| Paseo | 剩余额度、剩余积分、账户余额、重置时间、分账号、Token 趋势 | 扩展分别提供窗口及重置、多主机账号、Command Code 月积分、Neuralwatt 美元余额和 OpenCode Go 每日 Token 图。 [1](https://paseo.sh/plugins/n0ctx/claude-quota) [2](https://paseo.sh/plugins/profile1p/usage-hosts) [3](https://paseo.sh/plugins/zhuld1994/command-code-usage) [4](https://paseo.sh/plugins/jg1995/neuralwatt-usage) [5](https://paseo.sh/plugins/pamxy/opencode-go-console) |
| Perplexity | 剩余额度、**剩余积分待证**、重置时间、团队成员 | Pro 的 Computer 周用量表有余量和恢复日期。Max 另含月积分，未确认月积分余量与购买部分分别可见。企业报表按成员统计。 [1](https://www.perplexity.ai/en-GB/hub/blog/perplexity-pro-now-includes-weekly-computer-usage) [2](https://www.perplexity.ai/help-center/en/articles/13837784-what-is-computer) [3](https://www.perplexity.ai/en-GB/changelog/deep-research-command-panel-forking-inline-actions-and-enterprise-controls) |
| Poe | 剩余积分 | 订阅按日或月发放计算点数，Settings 可看当前计划与剩余点数。 [1](https://help.poe.com/hc/en-us/articles/19945140063636-Poe-Purchases-FAQs) |
| T3 Code | 剩余额度、重置时间、分账号、Token 趋势 | Usage 可查各账号的剩余比例、重置和按模型汇总的每日 Token。相同账号跨设备去重。 [1](https://t3.codes/docs/usage) |
| Warp | 剩余额度、账户余额、重置时间、团队成员 | Scale 有团队月剩余额度。按美元结算的账户可查余额，账单设置显示重置日期。按成员查看需要相应管理员权限。 [1](https://docs.warp.dev/support-and-community/plans-and-billing/usage-and-billing/) [2](https://docs.warp.dev/support-and-community/plans-and-billing/factory-billing/) |
| Wispr Flow | 剩余额度、重置时间、团队成员 | 免费版桌面首页显示本周剩余字数，官方说明周日太平洋时间零点重置。团队管理员可按成员查听写用量。 [1](https://docs.wisprflow.ai/articles/3715544288-weekly-word-limit-not-resetting-troubleshooting-guide) [2](https://docs.wisprflow.ai/articles/2356896572-Admin-Usage-V2%3A-Team-Members-table-and-Words-Dictated-CSV-export) |
