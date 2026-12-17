# Domain：术语与决策记录

用项目自己的语言写 issue、提案、测试名和文档。领域词以 glossary 为准；决策以 ADR 为准。

## 先读什么

- `GLOSSARY.md`：领域术语表。
- `docs/adr/`：影响当前区域的架构决策记录。
- 多上下文仓库：根目录有 `GLOSSARY-MAP.md` 时，按它找到子项目的 `GLOSSARY.md` 与子项目内 ADR。
- 这些文件不存在时正常推进，**不要**预先凭空创建；等真的出现术语或决策需要时再补。

## 布局

单上下文：

```text
/
├── GLOSSARY.md
├── docs/adr/
└── src/
```

多上下文（根目录有 `GLOSSARY-MAP.md`）：

```text
/
├── GLOSSARY-MAP.md
├── docs/adr/
└── src/
    ├── <context-a>/
    │   ├── GLOSSARY.md
    │   └── docs/adr/
    └── <context-b>/...
```

## 用法

1. 输出里出现领域概念（issue 标题、重构提案、假设、测试名）时，用 glossary 定义过的词；不要用 glossary 明确排斥的同义词。
2. 概念在 glossary 里不存在时：先确认是不是自己造的词；若是真实缺口，记录下来，走领域建模流程补，而不是在文档里悄悄发明。
3. 你的方案与既有 ADR 冲突时，显式写出：

   > 与 ADR-0007（<标题>）冲突；但值得重新讨论，因为 <证据>。

4. 不要静默覆盖 ADR；更新 ADR 要留变更原因与替代关系。
