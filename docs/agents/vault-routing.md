# Vault 路由契约

## 目的

Home Repo 只保存**导航与共享约定**；每个业务仓保持独立 Git 仓，不被搬成 monorepo 子目录。

- 路由表告诉你：哪个业务域有哪些仓库、各自负责什么、本地 checkout 相对何处、入口说明在哪。
- 本机 checkout root 由环境/会话提供，不写死在文档里。
- 路由检查器只读、无网络、不打印 URL、不改仓库。

## 路由文件

按业务域拆分：`repos/<domain>.json`（示例：`repos/example.json`，里面全是 `example.invalid` 虚构地址）。

格式是一个对象，key 为 route id（小写 kebab-case），value 必须**恰好**包含四个字段：

```json
{
  "storefront": {
    "purpose": "Owns the checkout and receipt UI",
    "path": "commerce/storefront",
    "origin": "https://example.invalid/demo/storefront.git",
    "guide": "AGENTS.md"
  },
  "payments": {
    "purpose": "Owns the payments API and its response contract",
    "path": "commerce/payments",
    "origin": "git@example.invalid:demo/payments.git",
    "guide": "AGENTS.md"
  }
}
```

约束：

- `purpose`：一句非空职责，说明边界（不写“杂项”）。
- `path`：相对 checkout root 的 POSIX 路径（`/` 分隔），禁止绝对路径、`..`、盘符/URL 编码把戏；一个路径只能登记一次。
- `origin`：无凭据的 HTTPS 或 Git SSH 地址；同一仓库的 HTTPS 与 `git@host:org/repo` 视为等价。
- `guide`：相对业务仓根的入口文件（通常是 `AGENTS.md`），必须在仓库内。
- 同一个 route id / path / origin 不得重复；路由文件必须在 Home 目录内。
- JSON key 不得重复（解析器直接报错，不静默覆盖）。

## 本地校验

```bash
python scripts/check_routes.py \
  --root <checkout-root> \
  --home <this-home-repo> \
  --routes <this-home-repo>/repos/example.json \
  [route-id ...]
```

输出 JSON：`{"routes":[{"repo":"<id>","status":"ready"}]}`（按选择的 route id 顺序），不输出 URL 与 token。

| 状态 | 含义 |
|---|---|
| `ready` | 路径在 checkout root 内、不是 Home 本身/父级、git 根等于该目录、origin 与登记一致、guide 存在且在其内 |
| `outside-root` | 路径解析后跑到 checkout root 外 |
| `overlaps-home` | 路由指向 Home 或与 Home 重叠 |
| `missing-checkout` / `not-directory` | 目录不存在或不是目录 |
| `wrong-git-root` | 目录不是独立 git 根（例如只是某仓库子目录） |
| `wrong-origin` | 远端与登记身份不一致（含 Git rewrite 后的结果） |
| `guide-outside-checkout` / `missing-guide` | guide 跑出仓库或文件不存在 |

退出码：`0` 全部 ready；`1` 至少一条未 ready；`2` 参数 / 输入 JSON / 环境错误。  
不得把失败当成空列表或「暂时跳过」。

## 跨仓任务流程

1. 从任务判断业务域 → 打开对应 `repos/<domain>.json`。
2. 跑 `check_routes.py` 选出目标 route；失败就停，先修路径 / origin / guide。
3. 进入目标仓前读 `guide`；确认该仓自己的分支、HEAD、未提交改动与测试入口。
4. 每个仓独立分支 / 工作树；每个仓分别跑测试，再加一条真实消费路径的集成验证。
5. 回执：两个/多个 git 根、涉及 diff、实际命令与退出码、未验证项。

## 公开与私有边界

- 公开 Home 模板只带 `repos/example.json` 虚构路由。
- 真实业务仓库路径与身份放在私有分支 / 本机配置；不要提交到公开仓库。
- 路由注册不等于克隆授权；克隆与写入按已有授权和宿主权限流程执行。
