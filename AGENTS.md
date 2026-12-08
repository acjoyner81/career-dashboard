# Agent & Sub-Agent Rules

## Data Access Policy (Strict Read-Only)

All sub-agents operating in this repository are restricted to **read-only access** on pre-processed JSON data files under `data/`:

- `data/jobs.json`
- `data/learning.json`
- `data/sync_state.json`
- Any other `data/*.json` files

### Prohibited Actions for Sub-Agents
- **Do NOT** create, modify, overwrite, truncate, or delete any file in `data/`.
- **Do NOT** run sync or ingestion scripts (`scripts/sync_email.py`, `scripts/sync_learning.py`, or similar) that mutate `data/*.json`.
- **Do NOT** write temporary or derived JSON artifacts into `data/`.

### Allowed Actions for Sub-Agents
- Read and parse `data/*.json` files for analysis, UI rendering, or reporting.
- Modify application code (e.g., `app/`) to consume `data/*.json` in read-only mode.
