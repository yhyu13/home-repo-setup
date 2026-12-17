# AGENTS.md — [HOME_REPO_NAME] Home Repo

> 你是从 **Home Repo** 启动会话的 agent。Home 版本化共享约定、路由与规则；业务代码、测试与发布留在各自独立的业务仓。
> 本文件只放 **门禁** 与 **指针**，执行细节进入对应文档。
> 配套模板：[multi-agent-buddy-workflow](https://github.com/yhyu13/multi-agent-buddy-workflow)（极简执行闭环）· [Agent_Template_Repo_Governance](https://github.com/yhyu13/Agent_Template_Repo_Governance)（并行治理与合并闸门）

## 开工前（先定位，再动手）

1. 读 `MEMORY.md`（哪些经验可用）→ `JOURNEY.md` 最近一节 → `docs/agents/README.md`（路由表）。
2. 判断任务属于哪个业务域；打开 `repos/<domain>.json` 找到目标仓。**不要假设 checkout root、仓库名或本机路径。**
3. 进入目标仓前：先读该仓自己的入口说明（`guide`，通常是 `AGENTS.md`）；核对 git 根与 `origin`；按 [Vault 路由契约](docs/agents/vault-routing.md) 校验。
4. 动手前确认：改的是 **Home 共享层**，还是 **业务仓代码**？业务改动留在业务仓自己的分支 / worktree；Home 只收共享入口、规则、路由和模板。

## 硬红线

1. **保密**：Home 不放密钥、令牌、用户数据、私有仓库清单、内部地址或个人目录。公开版只用占位符与 `example.invalid`。
2. **Home 不是 monorepo**：不在 Home 里改业务代码；不把业务仓当子目录复制进来；不把 `.workbuddy/`、转储、日志入库。
3. **路径不写死**：路由 `path` 相对 `<checkout-root>`；机器路径由环境或会话提供，文档不写用户名 / 盘符 / 主机名。
4. **事实可核**：写数字、链接、结论前回读文件或命令；推断标「推断」；未运行写「未验证」。
5. **生成物不手改**：`docs/reports/agents/*.html` 与 `index.html` 由 JSON 生成；改源后重跑生成器并 `--check`。
6. **授权边界**：合并、发布、升级共享规则、修改 Home 约定要走明确授权；不伪造审批，不借第二条 GitHub 账号给自己批准。

## 任务路由

| 你要做什么 | 先读 | 行动 / 产物 |
|---|---|---|
| 找业务仓 / 跨仓任务 | `docs/agents/vault-routing.md`、`repos/*.json` | 用 `check_routes.py` 核对路径 / origin / guide，再进目标仓 |
| 查 / 写经验 | `docs/agents/memory.md` | 只写 candidate；批准由人完成 |
| 命名领域概念 / 看 ADR | `docs/agents/domain.md` | 用 glossary 词汇；冲突显式写出 |
| 创建 / 流转 issue | `docs/agents/issue-tracker.md`、`triage-labels.md` | 选一种 tracker，不混用标签 |
| 更新自己的对齐页 | `docs/agents/per-agent-reports.md` | 只改 `docs/reports/agents/<id>.json`，再跑生成器 |
| 写日报 / 三报 | `docs/agents/daily-report.md`、`reporting.md` | 归档 `docs/reports/daily-brief.md`，回执可核 |
| 上下文将满 / 换会话 | `docs/agents/handoff-rewind.md` | Dump → 边界 → Rewind → 更新 handoff → 同通道回执 |
| 双 GitHub 账号评审 | `docs/agents/dual-github-approval.md` | 作者不批自己；reviewer 只审不推不合 |
| 改共享规则 / skill | 本文件 + 对应 skill | 走 PR；同步镜像；不留未验证命令 |

## 机器可跑的检查

```bash
python scripts/check_template.py                 # 结构 / 链接 / 镜像 / 脱敏扫描
node scripts/agent_reports.cjs --check           # 对齐页是否与 JSON 同步
python scripts/test_check_routes.py              # 路由校验器正反例
python scripts/check_routes.py --root <checkout-root> --home <home> --routes <home>/repos/example.json
```

- 公开仓库的 CI 至少跑前三条；任一失败就停，不带病合入。
- 检查输出与退出码才算证据；不要用「应该通过」替代。

## 交接、汇报与上下文

- **交接/回退**：`.workbuddy/handoff/<agent>/<date>.md` 与 `.workbuddy/dumps/` 已被 `.gitignore` 忽略；永不 `git add`。只回退对话，不动文件；见 [handoff-rewind](docs/agents/handoff-rewind.md)。
- **汇报**：结论 → 做什么 → 证据 → 未验证 → 下一步；见 [reporting](docs/agents/reporting.md)。
- **对齐页**：每人只写自己的 JSON；缺数据写「未采集」；见 [per-agent-reports](docs/agents/per-agent-reports.md)。
- **双账号**：作者账号与 reviewer 账号分离；reviewer 只审不推不合；见 [dual-github-approval](docs/agents/dual-github-approval.md)。

## 使用本模板后先做

1. 替换 `[HOME_REPO_NAME]`；把 `repos/example.json` 复制为本地私有的 `repos/<domain>.json`（不要把真实私有清单提交到公开仓）。
2. 选 issue tracker 模式（默认本地 Markdown `.scratch/`，或切到 GitHub Issues）并确认 `triage-labels.md` 标签。
3. 配置两个 GitHub 账号与分支保护（评审、必需检查、禁强推/删除），把占位符写进私有配置。
4. 配置日报班次与归档位置；确认三报的时间、时区和投递回执流程。
5. 删除或替换 `docs/reports/agents/example.json` 及其生成页面；用生成器重新生成。
6. 选择许可证并加入 `LICENSE`（本模板不预设许可证）。
