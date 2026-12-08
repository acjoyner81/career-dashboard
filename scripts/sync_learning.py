import json, re
from pathlib import Path

BASE = Path.home() / "Documents/Projects/career-dashboard"
STATE_PATH = BASE / "data/sync_state.json"
OUT_PATH = BASE / "data/learning.json"

SOURCES = {
    "obsidian": Path.home() / "Documents/Obsidian Vault",
    "hermes_memories": Path.home() / ".hermes/memories",
    "hermes_memory": Path.home() / ".hermes/MEMORY.md",
    "my_agent_knowledge": Path.home() / "Documents/Projects/my_agent/knowledge",
}

def extract_md_meta(path: Path):
    text = path.read_text(errors="ignore")
    headings = re.findall(r"^#{1,3}\s+(.+)$", text, re.MULTILINE)
    tags = sorted(set(re.findall(r"(?:^|\s)#([A-Za-z0-9_-]+)", text)))
    return {
        "title": headings[0] if headings else path.stem,
        "headings": headings[:15],
        "tags": tags[:20],
        "words": len(text.split()),
    }

def main():
    state = json.loads(STATE_PATH.read_text()) if STATE_PATH.exists() else {}
    mtimes = state.get("learning_mtimes", {})
    existing = {i["path"]: i for i in json.loads(OUT_PATH.read_text())} if OUT_PATH.exists() else {}

    updated = 0
    for source_name, root in SOURCES.items():
        if not root.exists():
            continue
        files = [root] if root.is_file() else list(root.rglob("*.md"))
        for f in files:
            try:
                if not f.exists():
                    continue
                mt = f.stat().st_mtime
            except OSError:
                continue
            key = str(f)
            if mtimes.get(key) == mt and key in existing:
                continue
            meta = extract_md_meta(f)
            existing[key] = {"source": source_name, "path": key, "mtime": mt, **meta}
            mtimes[key] = mt
            updated += 1

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(list(existing.values()), indent=2))
    state["learning_mtimes"] = mtimes
    STATE_PATH.write_text(json.dumps(state, indent=2))
    print(f"Updated {updated} notes (total tracked: {len(existing)}).")

if __name__ == "__main__":
    main()
