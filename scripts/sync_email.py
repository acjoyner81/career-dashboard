import json, time
from pathlib import Path
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

BASE = Path.home() / "Documents/Projects/career-dashboard"
TOKEN_PATH = Path.home() / ".hermes/google_token.json"
STATE_PATH = BASE / "data/sync_state.json"
JOBS_PATH = BASE / "data/jobs.json"
SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"]

def get_service():
    creds = Credentials.from_authorized_user_file(str(TOKEN_PATH), SCOPES)
    if not creds.valid:
        if creds.expired and creds.refresh_token:
            try:
                creds.refresh(Request())
            except Exception:
                creds = None
        if not creds or not creds.valid:
            raw = json.loads(TOKEN_PATH.read_text())
            client_config = {"installed": {
                "client_id": raw["client_id"],
                "client_secret": raw["client_secret"],
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }}
            flow = InstalledAppFlow.from_client_config(client_config, SCOPES)
            creds = flow.run_local_server(port=0)
        TOKEN_PATH.write_text(creds.to_json())
    return build("gmail", "v1", credentials=creds)

def main():
    state = json.loads(STATE_PATH.read_text()) if STATE_PATH.exists() else {}
    jobs = json.loads(JOBS_PATH.read_text()) if JOBS_PATH.exists() else []
    seen_ids = {j["id"] for j in jobs}

    after = state.get("last_email_epoch", int(time.time()) - 14 * 86400)
    query = (
        f'after:{after} -category:promotions -category:social '
        f'-"health insurance" -"sandbox" -"openshift" '
        f'(subject:(interview OR recruiter OR "job" OR "role" OR "developer" OR "engineer" OR "application" OR "offer") '
        f'OR from:(linkedin.com OR indeed.com OR greenhouse.io OR lever.co OR myworkdayjobs.com OR dice.com))'
    )

    service = get_service()
    res = service.users().messages().list(userId="me", q=query, maxResults=50).execute()
    new_count = 0

    for msg_meta in res.get("messages", []):
        mid = msg_meta["id"]
        if mid in seen_ids:
            continue
        msg = service.users().messages().get(
            userId="me", id=mid, format="metadata",
            metadataHeaders=["From", "Subject", "Date"]
        ).execute()
        headers = {h["name"]: h["value"] for h in msg["payload"]["headers"]}
        jobs.append({
            "id": mid,
            "date": headers.get("Date", ""),
            "from": headers.get("From", ""),
            "subject": headers.get("Subject", ""),
            "snippet": msg.get("snippet", "")
        })
        new_count += 1

    JOBS_PATH.parent.mkdir(parents=True, exist_ok=True)
    JOBS_PATH.write_text(json.dumps(jobs, indent=2))
    state["last_email_epoch"] = int(time.time())
    STATE_PATH.write_text(json.dumps(state, indent=2))
    print(f"Synced {new_count} real job emails (total: {len(jobs)}).")

if __name__ == "__main__":
    main()
