#!/usr/bin/env python3
"""Template self-check: structure, links, skill mirrors, route schema, secret/PII scan."""

import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PASSES = []
FAILURES = []


def record(ok, good, bad):
    if ok:
        PASSES.append(good)
    else:
        FAILURES.append(bad)


REQUIRED = [
    "AGENTS.md", "CLAUDE.md", "README.md", "MEMORY.md", "JOURNEY.md",
    "package.json", ".gitignore", ".gitattributes",
    "docs/agents/README.md", "docs/agents/memory.md", "docs/agents/triage-labels.md",
    "docs/agents/domain.md", "docs/agents/issue-tracker.md", "docs/agents/handoff-rewind.md",
    "docs/agents/reporting.md", "docs/agents/daily-report.md",
    "docs/agents/per-agent-reports.md", "docs/agents/dual-github-approval.md",
    "docs/agents/vault-routing.md",
    "docs/reports/README.md", "docs/reports/daily-brief.md",
    "docs/reports/agents/example.json", "docs/reports/agents/example.html",
    "docs/reports/agents/index.html",
    "repos/README.md", "repos/example.json",
    "scripts/check_routes.py", "scripts/test_check_routes.py",
    "scripts/agent_reports.cjs", "scripts/check_template.py",
    ".claude/skills/home-repo-workflow/SKILL.md",
    ".agents/skills/home-repo-workflow/SKILL.md",
    ".github/workflows/validate.yml", ".github/pull_request_template.md",
    ".github/ISSUE_TEMPLATE/task.md",
]

for rel in REQUIRED:
    record((ROOT / rel).exists(), "exists: " + rel, "missing required file: " + rel)

# Root entry at a glance
agents_text = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
lines = len(agents_text.replace("\r\n", "\n").split("\n"))
record(lines <= 150, f"AGENTS.md lines: {lines} (<=150)", f"AGENTS.md is too long: {lines} lines")
for url in (
    "https://github.com/yhyu13/multi-agent-buddy-workflow",
    "https://github.com/yhyu13/Agent_Template_Repo_Governance",
):
    record(url in agents_text and url in (ROOT / "README.md").read_text(encoding="utf-8"),
           "companion link present: " + url, "missing companion template link: " + url)

# JSON files
for rel in ("package.json", "docs/reports/agents/example.json", "repos/example.json"):
    try:
        json.loads((ROOT / rel).read_text(encoding="utf-8"))
        record(True, "valid JSON: " + rel, "")
    except Exception as exc:
        record(False, "", f"invalid JSON: {rel}: {exc}")

# Route schema via the real checker
try:
    spec = importlib.util.spec_from_file_location("check_routes", ROOT / "scripts" / "check_routes.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    routes = module.read_routes(ROOT / "repos" / "example.json")
    record(set(routes) == {"storefront", "payments"}, "route schema: 2 example routes accepted", "route schema mismatch in repos/example.json")
except Exception as exc:
    record(False, "", f"route schema check failed: {exc}")

# Skill mirrors: exact file set and bytes
def list_files(base: Path):
    if not base.exists():
        return []
    return sorted(p.relative_to(base).as_posix() for p in base.rglob("*") if p.is_file())

a = ROOT / ".claude" / "skills"
b = ROOT / ".agents" / "skills"
af, bf = list_files(a), list_files(b)
if af == bf and af:
    diffs = [f for f in af if (a / f).read_bytes() != (b / f).read_bytes()]
    record(not diffs, f"skill mirrors identical ({len(af)} files)", "skill mirror contents differ: " + ", ".join(diffs))
else:
    record(False, "", f"skill mirror file sets differ: only .claude={sorted(set(af)-set(bf))} only .agents={sorted(set(bf)-set(af))}")

# Markdown local links
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
broken = []
md_files = [p for p in ROOT.rglob("*.md") if ".git" not in p.parts and "node_modules" not in p.parts]
for path in md_files:
    text = path.read_text(encoding="utf-8")
    for match in LINK_RE.finditer(text):
        href = match.group(1).strip()
        if not href or re.match(r"^(https?:|mailto:|#)", href):
            continue
        target = href.split("#", 1)[0]
        if target and not (path.parent / target).resolve().exists():
            broken.append(f"{path.relative_to(ROOT).as_posix()} -> {href}")
record(not broken, f"markdown local links resolve ({len(md_files)} files)", "broken local links: " + "; ".join(broken))

# Obvious secrets / private absolute paths / unexpected owner handles
SKIP_DIRS = {".git", "node_modules", ".workbuddy", ".scratch", "tmp", "__pycache__"}
TEXT_EXT = {".md", ".json", ".js", ".cjs", ".mjs", ".py", ".sh", ".yml", ".yaml", ".txt", ".ps1", ".bat"}
PATTERNS = [
    (re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"), "private key block"),
    (re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "AWS access key shape"),
    (re.compile(r"\bgh[pousr]_[A-Za-z0-9]{36,}\b"), "GitHub token shape"),
    (re.compile(r"\bsk-[A-Za-z0-9_-]{20,}\b"), "API key shape"),
    (re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b"), "Google API key shape"),
    (re.compile(r"(?:[A-Za-z]:[\\/]User" + r"s[\\/]|/User" + r"s/[^/\s]+/|/ho" + r"me/[^/\s]+/)"), "absolute user path"),
]
ALLOWED_PUBLIC_URLS = (
    "https://github.com/yhyu13/multi-agent-buddy-workflow",
    "https://github.com/yhyu13/Agent_Template_Repo_Governance",
)
hits = []
scanned = 0
for path in ROOT.rglob("*"):
    if any(part in SKIP_DIRS for part in path.parts):
        continue
    if not path.is_file() or path.suffix.lower() not in TEXT_EXT:
        continue
    scanned += 1
    text = path.read_text(encoding="utf-8", errors="replace")
    rel = path.relative_to(ROOT).as_posix()
    for regex, label in PATTERNS:
        if regex.search(text):
            hits.append(f"{rel}: {label}")
    stripped = text
    for url in ALLOWED_PUBLIC_URLS:
        stripped = stripped.replace(url, "")
    owner_handle = "yhyu" + "13"
    if owner_handle in stripped:
        hits.append(f"{rel}: unexpected owner handle outside approved companion URLs")
record(not hits, f"secret/PII scan clean ({scanned} text files)", "sensitive patterns found: " + "; ".join(hits))

# Example agent JSON contract basics
try:
    agent = json.loads((ROOT / "docs/reports/agents/example.json").read_text(encoding="utf-8"))
    ok = (
        isinstance(agent, dict) and agent.get("id") == "example"
        and agent.get("state") in {"done", "testing", "red", "yellow", "green", "blocked", "todo", "unknown"}
        and isinstance(agent.get("days"), list) and agent["days"]
    )
    record(ok, "example agent JSON matches basic contract", "example agent JSON contract invalid")
except Exception as exc:
    record(False, "", f"example agent JSON check failed: {exc}")

for msg in PASSES:
    print("  ✓ " + msg)
for msg in FAILURES:
    print("  ✗ " + msg)
print(f"\nPASS {len(PASSES)} · FAIL {len(FAILURES)}")
sys.exit(1 if FAILURES else 0)
