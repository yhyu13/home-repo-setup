# Issue Tracker：本地 Markdown 或 GitHub Issues

先选一种作为主 tracker，**不要混用**；本模板默认给出本地 Markdown 约定，换成 GitHub Issues 时保留同一套状态角色与语义。

## 模式 A：本地 Markdown（默认）

位置：`.scratch/<feature-slug>/`（`.scratch/` 默认在 `.gitignore`，只在本机流转；若你要版本化，显式从忽略中移除）。

- 一个 feature 一个目录：`.scratch/<feature-slug>/`
- 规格：`.scratch/<feature-slug>/spec.md`
- 每张票一个文件：`.scratch/<feature-slug>/issues/<NN>-<slug>.md`，从 `01` 编号，**不要**合成一个大 tickets 文件
- 分诊状态写在文件顶部 `Status:` 行（对应 `triage-labels.md`）
- 评论追加到 `## Comments` 标题下

Wayfinding / map：

- Map：`.scratch/<effort>/map.md`
- 子票：`.scratch/<effort>/issues/NN-<slug>.md`
- 顶部 `Type:`（`research` / `prototype` / `grilling` / `task`）
- `Blocked by: NN, NN` 列出依赖；全部 `resolved` 才解除阻塞
- Frontier：找 open、unblocked、未 claim 的最小编号
- Claim：先改 `Status: claimed` 再动手；Resolve：写 `## Answer`、改 `Status: resolved`，并把摘要与链接追加到 `map.md`

## 模式 B：GitHub Issues

- 用 `.github/ISSUE_TEMPLATE/` 的表单/模板；标签映射见 `triage-labels.md`。
- 标题写症状或目标，不写实现猜测；正文带可判定验收与范围。
- Issue 只能由负责人关闭，或在合并 PR 中用 `Closes #N` 自动关闭。

## 通用规则

- 没有编号/链接的 bug 或任务视为不存在；先建队列再修。
- 一个 issue 对应一个可独立验收的目标；大目标拆票，写清依赖。
- 不在 issue 里贴密钥、用户数据或私有地址。
