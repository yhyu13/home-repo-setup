# Per-Agent Reports — 每人一份 JSON，页面由脚本生成

## 目标

每位伙伴只维护自己的 `docs/reports/agents/<id>.json`；HTML 页面与总入口由脚本生成，避免「页面说绿、数据是红的」。

```text
docs/reports/agents/<id>.json    ← 本人写（唯一数据源）
        │  node scripts/agent_reports.cjs
        ▼
docs/reports/agents/<id>.html    ← 脚本生成，不手改
docs/reports/agents/index.html   ← 总入口，不手改
```

## 数据结构（唯一契约）

```json
{
  "id": "manager",
  "order": "1",
  "name": "经理",
  "role": "一句话职责",
  "state": "testing",
  "headline": "一屏能读完的一句话现状",
  "updated": "2026-01-01 10:00 UTC",
  "tabs": [
    {
      "key": "now",
      "label": "现在",
      "sections": [
        { "h": "标题", "p": ["段落"], "ul": ["条目"] },
        { "table": { "head": ["列1", "列2"], "rows": [["值", { "state": "done" }]] } }
      ]
    }
  ],
  "days": [
    {
      "date": "2026-01-01",
      "title": "今天主线一句话",
      "items": [
        { "text": "做了什么", "state": "done", "ref": "PR #12" }
      ]
    }
  ]
}
```

### 字段规则

| 字段 | 要求 |
|---|---|
| `id` | 小写 kebab-case；决定文件名与页面 id |
| `order` | 排序值（字符串或数字） |
| `name` / `role` | 展示名与职责 |
| `state` | 白名单：`done / testing / red / yellow / green / blocked / todo / unknown`；表外值页面会标黄「未知(...)」 |
| `headline` | 一句话现状，不写长文 |
| `updated` | 最近更新（建议带时区）；index 按它算最旧/最新 |
| `tabs` | 可选；每项含 `key` / `label` / `sections` |
| `sections` | 每项支持 `h`（标题）、`p`（段落数组）、`ul`（列表）、`table`（`head` + `rows`） |
| `days` | 每日记录；`date` 用 YYYY-MM-DD，`items` 至少一项；新的日期由生成器倒序显示 |

- 表格某一行某列写成 `{"state":"red"}` 会渲染为状态徽标。
- **缺数据就写「未采集 / 未提交」，不要估。**
- 每人只改自己的 JSON，不代填别人；改完必须重跑生成器并让 `--check` 通过。

## 生成与验收

```bash
node scripts/agent_reports.cjs            # 生成所有 <id>.html + index.html
node scripts/agent_reports.cjs --check    # 重新生成到内存，与磁盘已提交页面逐字节比对
```

- 生成失败（缺目录、JSON 解析失败、重复 id、非法结构）退出非 0，不静默生成空页。
- 改了 JSON 没重跑 → `--check` 退出 1，并指出哪个文件缺/不一致。
- 不手改 HTML；要改样式/结构就改生成器并重生成。
- 新增成员：增加 `<id>.json`，重跑生成器；删除成员：删除 JSON 后重跑生成器（并清理旧 HTML）。
- 模板自带示例：`docs/reports/agents/example.json`（虚构示例，复制后替换）。
