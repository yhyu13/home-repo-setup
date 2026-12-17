# 双 GitHub 账号审批协议

## 为什么需要

当分支保护要求「至少一名非作者账号批准」时，作者账号无法给自己的 PR 正式批准。常见解法是准备两个**职责分离**的 GitHub 账号：

| 角色占位符 | 谁 | 能做什么 | 不能做什么 |
|---|---|---|---|
| `<AUTHOR_ACCOUNT>` | 作者 / 推送 / 合并者 | 建分支、提交、push、在满足条件后 merge | 不给自己批准；不伪造 reviewer 意见 |
| `<REVIEWER_ACCOUNT>` | 独立 reviewer | 读 diff / 跑检查 / 提交正式 review（approve 或 request changes） | 不 push、不 commit、不 merge、不改工作区 |

账号名只写在私有本机配置或占位符里，不写进公开模板。两个账号必须使用各自独立的凭据；不要把 token 写进仓库、脚本或日志。

## 分支保护 / ruleset 前置条件

在目标仓库的 `main`（或受保护分支）至少要求：

- 合并前必须经过 PR，禁止直接 push；
- 至少 **1 条批准**（非作者）；
- 新提交撤销旧批准（dismiss stale reviews）；
- 必须解决所有评审讨论；
- 必需状态检查（检查名与项目实际 workflow 一致）；
- 分支必须与基线同步（strict / up-to-date）；
- 禁止删除分支、禁止 non-fast-forward（强推）。

核对当前规则（只读）：

```bash
gh api repos/<owner>/<repo>/rules/branches/<base>
```

## 流程

1. **作者**从最新基线建分支，提交并在 PR 中附验收证据；确保工作区干净。
2. **Reviewer** 在**最新 head SHA** 上独立审查：读 diff、核对验收、复跑关键命令；与作者上下文隔离；不修改任何文件。
3. Reviewer 用 `<REVIEWER_ACCOUNT>` 提交正式 review。不要全局切账号；只在命令级注入 token，并在命令后恢复环境。

Bash（临时环境变量，不落盘）：

```bash
GH_TOKEN="$(gh auth token -u <REVIEWER_ACCOUNT>)" gh pr review <PR> --approve --body "Reviewed head <SHA>; checks: <evidence>"
```

PowerShell（保存并恢复原环境）：

```powershell
$old = $env:GH_TOKEN
try {
  $env:GH_TOKEN = gh auth token -u <REVIEWER_ACCOUNT>
  gh pr review <PR> --approve --body "Reviewed head <SHA>; checks: <evidence>"
} finally {
  if ($null -eq $old) { Remove-Item Env:GH_TOKEN -ErrorAction SilentlyContinue }
  else { $env:GH_TOKEN = $old }
}
```

4. **记录**：PR 号、head SHA、reviewer 账号（脱敏可写角色）、review 提交时间 / ID、必需检查结果。
5. **作者 / 合并者**在合并前回读：

```bash
gh pr view <PR> --json headRefOid,reviews,statusCheckRollup,mergeable,isDraft
```

只有同时满足以下条件才合并：

- 当前 head SHA 的批准来自非作者账号，且不是旧 head 的批准；
- 必需检查全部通过（pending / skipped / neutral 不算通过，按项目 CI 判据）；
- 所有评审讨论 resolves；分支不落后 base；PR 不是 draft；
- 达到项目规定的风险分级与授权。

## 禁止与失败处理

- 禁止运行 `gh auth switch` 改全局活动账号；只允许命令级 `GH_TOKEN`（或宿主提供的等价隔离方式）。
- 禁止把 reviewer token 写入 `.env`、脚本、日志、聊天记录。
- Reviewer 发现阻塞问题：提交 `--request-changes` 并附证据；不要顺手改文件或 push。
- Head 改变后旧批准失效：重新请求 reviewer 审新 head；不要重跑旧流程冒充批准。
- Reviewer 与作者是同一人 / 唯一可用 reviewer 有利益冲突 → 升级 owner 裁定；不得伪造第二条意见。
- Token 疑似泄露：立即停止、轮换凭证、告知负责人；不要把删除文件当作补救。

## 自检

- [ ] 两个账号凭据独立；`gh auth status` 可看到两账号但未全局切换。
- [ ] PR 最新 head 上有非作者正式 review。
- [ ] CI 三判据 / 项目必需检查通过。
- [ ] 讨论已 resolve；分支与 base 同步。
- [ ] 合并记录里保留 head SHA、review 证据与批准来源。
