import json, re
from collections import Counter
from pathlib import Path

BASE = Path.home() / "Documents/Projects/career-dashboard"
jobs = json.loads((BASE / "data/jobs.json").read_text())
notes = json.loads((BASE / "data/learning.json").read_text())

SKILLS = [
    "java", "spring", "spring boot", "python", "fastapi", "react", "angular",
    "next.js", "typescript", "kubernetes", "openshift", "docker", "aws",
    "kafka", "pyspark", "sql", "postgres", "resilience4j", "microservices",
    "system design", "pydantic", "langfuse", "ci/cd", "github actions"
]

job_text = " ".join(f"{j['subject']} {j['snippet']}".lower() for j in jobs)
note_text = " ".join(f"{n['title']} {' '.join(n['headings'])} {' '.join(n['tags'])}".lower() for n in notes)

gaps = []
for s in SKILLS:
    demand = len(re.findall(r"\b" + re.escape(s) + r"\b", job_text))
    coverage = len(re.findall(r"\b" + re.escape(s) + r"\b", note_text))
    if demand > 0 or coverage > 0:
        gaps.append({"skill": s, "job_mentions": demand, "note_mentions": coverage, "gap": max(0, demand - coverage)})

gaps.sort(key=lambda x: (-x["gap"], -x["job_mentions"]))
(BASE / "data/gaps.json").write_text(json.dumps(gaps, indent=2))
print(f"Analyzed {len(gaps)} skills -> data/gaps.json")
