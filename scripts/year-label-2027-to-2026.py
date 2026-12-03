"""
Revert stale SERP year labels 2027 → 2026 for -2026 slugs and matching override files.
Does not touch body facts (law effective 2027, dates), slugs, or satellite note seeds.

  python3 scripts/year-label-2027-to-2026.py --dry-run
  python3 scripts/year-label-2027-to-2026.py
"""
from __future__ import annotations

import glob
import re
import sys

DRY = "--dry-run" in sys.argv

FM_FIELDS = ("title:", "seo_title:", "seo_description:", "excerpt:")
META_KEYS = re.compile(
    r'^(\s*)(seoTitle|seoDescription|title|h1|seo_title|seoTitleRu|titleRu|h1Ru|description|seoDescriptionRu|descriptionRu)(:\s*\n?\s*)"'
)

# Keep 2027 when it is an event / effective date, not a content-year label.
KEEP_2027_IN_LINE = re.compile(
    r"(01\.01\.2027|31\.12\.2027|31 августа 2027|Выборы.*2027|01\.01\.2027|с 1 января 2027|HeizkostenV.*2027|01\.01\.2027|27% с 2027|с 2027)",
    re.I,
)

SKIP_PATH_PARTS = (
    "/threads/",
    "/community-notes/guides/",
    "festival",
    "portugal-calendar",
    "calendar-manual",
    "/nalogi/",
)

changed_files: list[str] = []


def fix_year_label(text: str) -> str:
    if not re.search(r"\b2027\b", text):
        return text
    if KEEP_2027_IN_LINE.search(text):
        return text
    return re.sub(r"\b2027\b", "2026", text)


def record(path: str) -> None:
    if path not in changed_files:
        changed_files.append(path)


def process_guide(path: str) -> None:
    if "-2026" not in path and not path.endswith("-2026.md"):
        return
    raw = open(path, encoding="utf-8").read()
    if not raw.startswith("---"):
        return
    end = raw.index("\n---", 3)
    fm, body = raw[:end], raw[end:]
    fm_lines = fm.split("\n")
    out_fm: list[str] = []
    for line in fm_lines:
        if any(line.lstrip().startswith(f) for f in FM_FIELDS):
            new = fix_year_label(line)
            if new != line:
                record(path)
            out_fm.append(new)
        else:
            out_fm.append(line)

  # First markdown heading only (H1 or first ##)
    body_lines = body.split("\n")
    heading_done = False
    out_body: list[str] = []
    for line in body_lines:
        if not heading_done and re.match(r"^#{1,2}\s+", line) and re.search(r"\b2027\b", line):
            new = fix_year_label(line)
            if new != line:
                record(path)
            out_body.append(new)
            heading_done = True
        else:
            if re.match(r"^#{1,2}\s+", line):
                heading_done = True
            out_body.append(line)

    new_raw = "\n".join(out_fm) + "\n".join(out_body)
    if new_raw != raw and not DRY:
        open(path, "w", encoding="utf-8").write(new_raw)


def process_ts_metadata(path: str) -> None:
    if any(x in path for x in SKIP_PATH_PARTS):
        return
    raw = open(path, encoding="utf-8").read()
    lines = raw.split("\n")
    out: list[str] = []
    pending = False
    file_changed = False
    for line in lines:
        m = META_KEYS.match(line)
        if m or pending:
            if m and line.rstrip().endswith(":"):
                pending = True
                out.append(line)
                continue
            pending = False
            if '"' in line and re.search(r"\b2027\b", line):
                new = fix_year_label(line)
                if new != line:
                    file_changed = True
                out.append(new)
            else:
                out.append(line)
        else:
            out.append(line)
    new_raw = "\n".join(out)
    if file_changed:
        record(path)
        if not DRY:
            open(path, "w", encoding="utf-8").write(new_raw)


def process_query_longtail() -> None:
    path = "lib/seo/query-longtail.ts"
    raw = open(path, encoding="utf-8").read()
    def repl(m: re.Match) -> str:
        segment = m.group(0)
        if KEEP_2027_IN_LINE.search(segment):
            return segment
        return re.sub(r"\b2027\b", "2026", segment)

    new = re.sub(
        r'(seoTitle|seoDescription):\s*"[^"]*2027[^"]*"',
        repl,
        raw,
    )
    if new != raw:
        record(path)
        if not DRY:
            open(path, "w", encoding="utf-8").write(new)


def process_citation_titles() -> None:
    for path in glob.glob("lib/guides/*-telegram-citations.ts"):
        raw = open(path, encoding="utf-8").read()
        new = re.sub(
            r'(title:\s*")([^"]*)"',
            lambda m: m.group(1) + fix_year_label(m.group(2)) + '"',
            raw,
        )
        if new != raw:
            record(path)
            if not DRY:
                open(path, "w", encoding="utf-8").write(new)


for f in glob.glob("content/guides/*/*.md"):
    process_guide(f)

process_query_longtail()
process_citation_titles()

for f in glob.glob("app/**/page.tsx", recursive=True):
    process_ts_metadata(f)

for f in glob.glob("lib/**/*.ts", recursive=True):
    if "query-longtail" in f:
        continue
    if any(x in f for x in SKIP_PATH_PARTS):
        continue
    if "seo-overrides" in f:
        process_ts_metadata(f)
        continue
    # Only files that still mention 2027 in title-like strings
    try:
        raw = open(f, encoding="utf-8").read()
    except OSError:
        continue
    if re.search(r'\b(title|seoTitle|seo_title|h1)\b.*2027|2027.*\b(title|seoTitle)\b', raw):
        process_ts_metadata(f)

print(f"{'would update' if DRY else 'updated'} {len(changed_files)} file(s)")
for p in sorted(changed_files):
    print(" ", p)