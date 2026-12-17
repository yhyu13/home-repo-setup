# Agent docs — 路由索引

根目录三个入口：`AGENTS.md`（定位与门禁）、`MEMORY.md`（经验能信哪些）、`JOURNEY.md`（改变过什么）。
本目录是这三份入口的长文与执行规则；**只读当前任务需要的那一份**。

| 文件 | 什么时候读 | 是否手改 |
|---|---|---|
| `memory.md` | 复用过去经验，或准备记录新经验 | 是 |
| `issue-tracker.md` | 创建 / 读取 issue、spec 或 wayfinding map | 是 |
| `triage-labels.md` | 给 issue 打标或解释标签 | 是（右列按你的 tracker 本地化） |
| `domain.md` | 命名领域概念、检查是否与 ADR 冲突 | 是 |
| `handoff-rewind.md` | 上下文快满、需要交接、或处理 context-overflow | 是 |
| `reporting.md` | 写汇报、PR 证据、状态更新 | 是 |
| `daily-report.md` | 写日报 / 三报、汇总他人状态、处理投递回执 | 是 |
| `per-agent-reports.md` | 新增或修改自己的对齐页 JSON | 是 |
| `dual-github-approval.md` | 双账号评审、正式批准、分支保护 | 是 |
| `vault-routing.md` | 登记 / 核对业务仓路由，跨仓任务 | 是 |

## 全目录通用的家规

- 文档描述约定，不是执行授权；真正执行前核对它引用的文件、命令与权限。
- 文档与代码/配置冲突时，**可核对的代码/配置为准**，然后修正文档。
- 新增一份文档：在本表加一行；若它重要到需要入口，在根 `AGENTS.md` 的任务路由表再加一行。
- 公开 Home 模板不放密钥、私有仓库列表、个人目录或内网地址；占位符写成 `<LIKE_THIS>`。
- 生成物不手改：`docs/reports/agents/*.html` 与 `index.html` 由 `scripts/agent_reports.cjs` 生成。
