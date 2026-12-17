# repos/ — 业务仓路由

这里放**路由文件**，不放代码。

- 每个业务域一个 JSON：`repos/<domain>.json`；示例见 `repos/example.json`（地址与目录均为虚构）。
- 字段与校验规则：[docs/agents/vault-routing.md](../docs/agents/vault-routing.md)。
- 核对命令：`python scripts/check_routes.py --root <checkout-root> --home <home> --routes <home>/repos/<domain>.json`。
- 公开模板只提交虚构示例；真实仓库路径与身份留在私有配置 / 私有分支。
