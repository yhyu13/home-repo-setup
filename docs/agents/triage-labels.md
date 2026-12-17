# Triage Labels

技能与流程用五个**规范分诊角色**说话；实际 issue tracker 可能用别的标签字符串。此表把角色映射到你的 tracker 标签。

| 规范角色 | 你的 tracker 标签 | 含义 |
|---|---|---|
| `needs-triage` | `needs-triage` | 需要维护者评估 |
| `needs-info` | `needs-info` | 等待报告者补充信息 |
| `ready-for-agent` | `ready-for-agent` | 规格完整，可交给 agent 独立执行 |
| `ready-for-human` | `ready-for-human` | 需要人类实现 / 决策 |
| `wontfix` | `wontfix` | 明确不做 |

## 使用规则

- 技能说「打上 AFK-ready / agent-ready」时，使用「你的 tracker 标签」列对应字符串。
- 同一 issue 同一时刻只保留一个分诊角色标签；状态变化时移除旧的。
- 标签字符串要与实际 tracker 完全一致（大小写、连字符）；改 tracker 就改右列，并在 PR 说明。
- 这只是分诊角色，不替代优先级（P0–P3）或风险分级；不要把两套维度混成一套。
