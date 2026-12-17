---
name: home-repo-workflow
description: 从 Home Repo 启动、跨独立业务仓路由任务、核对本机 checkout 身份，或整理/迁移 Home 共享规则与 skill 时使用。覆盖只读盘点、路由校验、分仓分支与测试、共享层迁移审批与回滚。不用于单仓小任务，也不把 Home 变成 monorepo。
---

# Home Repo 工作模式

Home 是会话入口：版本化共享约定、路由、规则与 skill。业务仓各自独立 Git 仓，负责代码、测试、发布与专属约束。

## 何时调

- 用户从 Home 给一个跨仓任务，需要先定位目标仓与边界；
- 新增 / 修改 `repos/<domain>.json` 路由，或核对本机 checkout 身份；
- 把重复的共享规则 / skill 从业务仓迁进 Home，或需要整理 Home 入口；
- 需要判断多仓任务的分支、验证与回执。

## 何时不调

- 只改一个业务仓、且入口已经明确：直接从该仓开始；
- 单仓小修（Home 只做导航，不阻塞任务）；
- 目标是给 Home “多加一点文档”但没有明确共享边界：先做只读盘点与审批表。

## 开工前检查

1. 读 `AGENTS.md` → `docs/agents/README.md` → 对应 `repos/<domain>.json`。
2. 确认 Home 根、checkout root、目标仓不重叠；路径只写相对 checkout root 的形式。
3. 核对目标仓的 `guide`（通常是 `AGENTS.md`）、branch、HEAD、未提交改动。
4. 凭据、带令牌 URL、未知可见度的信息只留本机，不写进公开 Home。

## A. 建立或迁移 Home

1. **只读盘点**：限定目录范围，跳过依赖、生成目录、未批准的个人目录与凭据文件。记录每个候选的职责、短名称、相对路径、确认过的来源和可见度；不要把同一仓库的多个 worktree 当成不同项目。
2. **分四类**：
   - 共享约定 / 团队自有共享 skill → Home；
   - 仓库专属构建、测试、领域限制 → 留在业务仓；
   - 第三方 / 市场 skill → 保留原安装与升级渠道，Home 只记来源；
   - 同名异义 → 保留各自作用域，或改成明确命名。
3. **先出迁移表，再动手**：
   | ID | 现有来源 | 归属与目标 | 变动 | 验收 | 回滚锚点 | 状态 |
   |---|---|---|---|---|---|---|
   | M1 | `<repo>/AGENTS.md:共享段` | Home 共享约定 | 核对后迁移 | 新会话读到规则 | 迁移前提交 SHA | 待批准 |
   只问会改变权威归属、可见度或删除范围的问题；范围未批时保持只读。
4. **按顺序落地**：先在 Home 装共享材料与路由，验证可达；再在各业务仓独立分支移除批准迁出的副本。每仓先存基线；目标仓有未提交改动时隔离到新 worktree 或暂缓写入。
5. **行为验收**：新开一场会话，从 Home 给任务名称与成功标准，核对实际读到的入口、Git 根、仓库身份与分仓测试退出码，而不是只看文件存在。

## B. 跨仓任务

1. **路由**：从任务判断业务域 → 打开 `repos/<domain>.json`；找不到就停，不猜路径。
2. **本机校验**：
   ```bash
   python scripts/check_routes.py --root <checkout-root> --home <home> --routes <home>/repos/<domain>.json <route-id>
   ```
   退出 0 全部 `ready` 才继续；1 逐仓处理失败；2 修参数/输入。
3. **分仓执行**：每仓先查 branch / HEAD / `git status`；需要并行写入时为每个任务建独立分支与 worktree，从双方约定基线开始。把不同仓库的提交视为同一次变更的两个部分，分别审查。
4. **验证**：每仓跑自己的测试与 diff，再加一条真实消费路径的跨仓验证。任一失败，回执写清 `repo / worktree / branch / HEAD / check / exit / next`。
5. **回执**：每个仓写「无改动 / 已验证 / 失败待恢复」；接入失败先看消费端实际引用的 commit / 版本 / 产物路径，不靠猜测。

## C. 常用命令

```bash
python scripts/check_template.py
python scripts/test_check_routes.py
node scripts/agent_reports.cjs --check
```

## 红线

- 不把业务仓代码搬进 Home，不把 Home 改成 monorepo。
- 不在公开 Home 写私有仓库清单、个人路径、token、用户数据。
- 路由文件没有 `ready` 时不进入目标仓；身份歧义时回到路由与 `git remote -v` 核对，不凭上次会话记忆。
- 不在业务仓用切分支 / reset / clean 处理已有本地改动；保留现场。
- 不把「文件存在」当验收：行为验收看新会话能否从 Home 找到规则并完成测试。
