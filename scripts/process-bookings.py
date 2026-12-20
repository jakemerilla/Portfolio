"""Process public GitHub issue booking requests. Never execute issue content."""
import datetime as dt
import email.message
import json
import os
import re
import smtplib
import ssl
import urllib.error
import urllib.request
ZONE = dt.timezone(dt.timedelta(hours=8), "Asia/Manila")
REPO = os.environ["GITHUB_REPOSITORY"]
TOKEN = os.environ["GITHUB_TOKEN"]
OWNER = os.environ["OWNER_EMAIL"]
PASSWORD = os.environ.get("GMAIL_APP_PASSWORD", "")
CONFIRMED = "portfolio-booking-confirmed"
NOTIFIED = "portfolio-booking-notified"
PATTERN = re.compile(r"^Portfolio booking \| (\d{4}-\d{2}-\d{2}) \| (\d{2}:\d{2}) \| (15|30|60)$")


def api(path, method="GET", data=None):
    request = urllib.request.Request(
        "https://api.github.com/repos/" + REPO + path,
        data=None if data is None else json.dumps(data).encode(),
        method=method,
        headers={"Authorization": "Bearer " + TOKEN, "Accept": "application/vnd.github+json",
                 "Content-Type": "application/json", "X-GitHub-Api-Version": "2022-11-28",
                 "User-Agent": "portfolio-bookings"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        content = response.read()
        return json.loads(content) if content else None


def issues(query):
    result = []
    page = 1
    while True:
        batch = api(f"/issues?per_page=100&page={page}&{query}")
        result.extend(item for item in batch if "pull_request" not in item)
        if len(batch) < 100:
            return result
        page += 1


def ensure_label(name, color):
    try:
        api("/labels/" + name)
    except urllib.error.HTTPError as error:
        if error.code != 404:
            raise
        api("/labels", "POST", {"name": name, "color": color})


def labels(issue):
    return {label["name"] for label in issue["labels"]}


def confirmed_title(issue):
    # Issue authors can edit titles. Trust only the bot's confirmation comment.
    page = 1
    while True:
        comments = api(f"/issues/{issue['number']}/comments?per_page=100&page={page}")
        for comment in comments:
            if comment["user"]["login"] == "github-actions[bot]":
                match = re.search(r"<!-- portfolio-confirmation: (.+) -->", comment["body"] or "")
                if match and parse(match.group(1)):
                    return match.group(1)
        if len(comments) < 100:
            return None
        page += 1


def parse(title):
    match = PATTERN.fullmatch(title)
    if not match:
        return None
    try:
        date, time, duration = match.groups()
        start = dt.datetime.fromisoformat(date + "T" + time).replace(tzinfo=ZONE)
        return start, start + dt.timedelta(minutes=int(duration)), int(duration)
    except (ValueError, OverflowError):
        return None


def valid(slot):
    if not slot:
        return False
    start, end, _ = slot
    now = dt.datetime.now(ZONE)
    return (now < start <= now + dt.timedelta(days=90) and start.weekday() < 5
            and start.minute % 15 == 0 and start.time() >= dt.time(9)
            and end.date() == start.date() and end.time() <= dt.time(17))


def send_email(issue, slot):
    start, _, duration = slot
    message = email.message.EmailMessage()
    message["From"] = OWNER
    message["To"] = OWNER
    message["Subject"] = "Portfolio appointment confirmed"
    message.set_content(
        f"Hello Jake,\n\nA visitor booked an appointment.\n\n"
        f"GitHub: {issue['user']['login']}\n"
        f"Date: {start:%Y-%m-%d}\nTime: {start:%H:%M} (Philippine time)\n"
        f"Duration: {duration} minutes\nRequest: {issue['html_url']}\n\n"
        "Jake O. Merilla\nPortfolio appointments\n"
    )
    with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as smtp:
        smtp.starttls(context=ssl.create_default_context())
        smtp.login(OWNER, PASSWORD.replace(" ", ""))
        smtp.send_message(message)


def main():
    if not PASSWORD:
        raise RuntimeError("Set the GMAIL_APP_PASSWORD repository secret first.")
    ensure_label(CONFIRMED, "238636")
    ensure_label(NOTIFIED, "0969da")
    confirmed = issues("state=all&labels=" + CONFIRMED)
    reserved = []
    for issue in confirmed:
        title = confirmed_title(issue)
        if not title:
            raise RuntimeError("A confirmed issue is missing its bot confirmation.")
        if issue["title"] != title:
            api(f"/issues/{issue['number']}", "PATCH", {"title": title})
            issue["title"] = title
        if issue["state"] == "open":
            api(f"/issues/{issue['number']}", "PATCH", {"state": "closed"})
        slot = parse(title)
        if slot and slot[1] > dt.datetime.now(ZONE):
            reserved.append((issue["user"]["login"].lower(), slot))

    pending = issues("state=open&sort=created&direction=asc")
    for issue in pending:
        if not issue["title"].startswith("Portfolio booking | ") or CONFIRMED in labels(issue):
            continue
        slot = parse(issue["title"])
        user = issue["user"]["login"].lower()
        conflict = slot and any(
            user == other_user or (slot[0] < other[1] and slot[1] > other[0])
            for other_user, other in reserved
        )
        number = issue["number"]
        if not valid(slot) or conflict:
            api(f"/issues/{number}/comments", "POST", {
                "body": "This request could not be confirmed. The time may be unavailable or this account may already have an upcoming booking."
            })
            api(f"/issues/{number}", "PATCH", {"state": "closed"})
            continue
        api(f"/issues/{number}/comments", "POST", {
            "body": "Your appointment is confirmed. Please keep this issue as your confirmation.\n\n"
                    + "<!-- portfolio-confirmation: " + issue["title"] + " -->"
        })
        api(f"/issues/{number}/labels", "POST", {"labels": [CONFIRMED]})
        reserved.append((user, slot))
        issue["labels"].append({"name": CONFIRMED})
        confirmed.append(issue)
        api(f"/issues/{number}", "PATCH", {"state": "closed"})

    # Retry email notifications on subsequent runs if delivery fails.
    for issue in confirmed:
        if NOTIFIED in labels(issue):
            continue
        slot = parse(issue["title"])
        if not slot:
            continue
        send_email(issue, slot)
        api(f"/issues/{issue['number']}/labels", "POST", {"labels": [NOTIFIED]})


if __name__ == "__main__":
    main()
