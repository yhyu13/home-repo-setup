# Home Repo Setup — 多 Agent Home 工作台模板

一套可复用的 **Home Repo** 模板：把「共享约定、仓库路由、记忆规则、上下文续命、对齐页与日报、双账号审批」放在一个独立、版本化、可脱敏的 Home 仓里；业务仓库仍然是各自独立的 Git 仓。

> 这不是 monorepo，也不是把所有仓库塞进一个 Git 仓。**Home 只版本化共享入口、规则与路由**；业务代码、测试、发布留在业务仓。

## 与另外两个模板的关系

| 模板 | 职责 | 入口 |
|---|---|---|
| **Home Repo Setup（本仓）** | Home 入口、共享约定、路由、记忆 / 交接 / 汇报 / 审批协议 | 本仓 |
| **Barebone workflow** | 极简、可复制的执行闭环 + harness | [multi-agent-buddy-workflow](https://github.com/yhyu13/multi-agent-buddy-workflow) |
| **Governance** | 多 Agent 并行治理与合并闸门 | [Agent_Template_Repo_Governance](https://github.com/yhyu13/Agent_Template_Repo_Governance) |

推荐组合：**Home Repo Setup 作为会话入口**；需要项目级执行纪律时，业务仓按需采用 Barebone workflow 或 Governance 模板。三者职责单一，不要互相复制整套文件。

## 包含什么

| 模块 | 位置 | 解决什么 |
|---|---|---|
| 根入口模板 | `AGENTS.md` / `MEMORY.md` / `JOURNEY.md` | 会话从哪里开始、哪些经验能用、改变过什么 |
| 路由与规则 | `docs/agents/README.md`、`issue-tracker.md`、`triage-labels.md`、`domain.md`、`memory.md` | 任务该读哪份文档、issue/标签/术语/记忆怎么处理 |
| 上下文续命 | `docs/agents/handoff-rewind.md` | 三层上下文防御与溢出后的五步处置 |
| 对齐页 | `docs/agents/per-agent-reports.md`、`scripts/agent_reports.cjs`、`docs/reports/agents/` | 每人一份 JSON，脚本生成 HTML + index |
| 汇报与日报 | `docs/agents/reporting.md`、`daily-report.md`、`docs/reports/daily-brief.md` | 三报节奏、评审回避、投递回执、新鲜度与证据 |
| 双账号审批 | `docs/agents/dual-github-approval.md` | 作者 / 独立 reviewer 账号分离，禁止自批与全局切换 |
| Vault 路由 | `docs/agents/vault-routing.md`、`repos/`、`scripts/check_routes.py` | 只记录路由，不搬代码；本机校验路径 / origin / guide |
| 常驻 skill | `.claude/skills/home-repo-workflow/SKILL.md` + `.agents/skills/` 镜像 | 给 agent 的 Home 路由与跨仓操作流程 |

## 快速开始

要求：**Python 3.9+**（路由校验与模板自检）；**Node.js 20+**（仅 per-agent 页面生成器需要，零依赖）。

```bash
python scripts/check_template.py
node scripts/agent_reports.cjs --check
python scripts/test_check_routes.py
```

路由校验（把 `<checkout-root>` 换成本机所有业务仓所在的根目录）：

```bash
python scripts/check_routes.py \
  --root <checkout-root> \
  --home <this-home-repo> \
  --routes <this-home-repo>/repos/example.json
```

重新生成对齐页：

```bash
node scripts/agent_reports.cjs
node scripts/agent_reports.cjs --check
```

## 目录结构

```text
AGENTS.md                        会话入口：门禁 + 路由指针
CLAUDE.md                        Claude 入口壳（@AGENTS.md）
MEMORY.md                        经验入口模板（四类 store 与审批边界）
JOURNEY.md                       Home 变更日志模板
docs/
  agents/                        路由表与规则
    README.md                    先读这里
    memory.md                    经验 / 现场规则 / 项目上下文 / 公开投影
    issue-tracker.md             issue 与规格的约定
    triage-labels.md             五类分诊角色与标签映射
    domain.md                    glossary / ADR 规则
    handoff-rewind.md            交接、上下文预算与 rewind 五步
    reporting.md                 汇报与证据
    daily-report.md              三报、收集链、评审回避、送达回执
    per-agent-reports.md         JSON schema 与生成器契约
    dual-github-approval.md      双账号审批协议
    vault-routing.md             路由文件契约与校验
  reports/
    README.md                    对齐页与简报入口
    daily-brief.md               日报归档模板
    agents/                      每 agent 的 JSON（源）+ 生成的 HTML
repos/
  README.md                      路由文件说明
  example.json                   虚构示例（example.invalid）
scripts/
  check_template.py              结构 / 链接 / 镜像 / 脱敏扫描
  check_routes.py                无网络、只读的本机路由校验器
  test_check_routes.py           路由校验正反例
  agent_reports.cjs              JSON → HTML + index 生成器
.github/workflows/validate.yml   公开仓 CI
.claude/skills/                  skill 源（与 .agents/skills/ 镜像）
.agents/skills/                  宿主兼容镜像
```

## 复制后先改什么

1. 替换 `[HOME_REPO_NAME]` 与 `AGENTS.md` 中所有占位符；按你的组织改名 `docs/agents` 里的角色与 tracker。
2. `repos/`：保留 `example.json` 作为约定示例；真实仓库路由放本机私有文件或私有分支，不要把私有仓库清单提交到公开仓。
3. `docs/agents/dual-github-approval.md`：填两个账号的占位符与分支保护；不要把 token 写进任何文件。
4. `docs/agents/daily-report.md`：确认三报时间、时区、归档位置与投递渠道。
5. `docs/reports/agents/example.json`：删掉示例或改成真实成员，然后重跑 `node scripts/agent_reports.cjs`。
6. `MEMORY.md` / `JOURNEY.md`：按你的环境填路径与当前状态；不要把真实私有路径带进公开模板。
7. 选择许可证；本模板不预设许可证。

## 保密边界

- 公开模板里只有占位符、虚构示例（`example.invalid`）与确实可公开的链接。
- 不提交：密钥、token、私有仓库清单、用户数据、内网地址、个人目录、`.workbuddy/`、`.scratch/`、日志与转储。
- 业务仓库的路径与身份只在私有路由文件 / 本机配置中出现。
