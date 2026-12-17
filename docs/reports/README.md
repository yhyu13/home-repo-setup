# Reports

| 路径 | 是什么 | 谁维护 |
|---|---|---|
| `agents/<id>.json` | 每位伙伴的唯一数据源（本人写） | 各 agent 本人 |
| `agents/<id>.html` | 由 JSON 生成的个人对齐页 | 生成器（不手改） |
| `agents/index.html` | 所有人状态与最新更新的总入口 | 生成器（不手改） |
| `daily-brief.md` | 早/中/晚三报的归档与投递台账 | coordinator / 值班人 |

规则：

- 改数据 → 改 JSON → 运行 `node scripts/agent_reports.cjs` → 让 `--check` 通过。
- 不手改生成页；不编数字；缺数据写「未采集」。
- 公开仓库不放真实成员隐私信息；示例使用虚构成员，复制后替换。
