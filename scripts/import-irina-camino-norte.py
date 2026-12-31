#!/usr/bin/env python3
"""Build verbatim English story markdown from Journeys 6 Senses Camino del Norte post."""
from __future__ import annotations

import html as html_lib
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse

from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image

SOURCE_URL = "https://www.journeys6senses.com/en/camino-del-norte/"
ROOT = Path(__file__).resolve().parents[1]
IMG_DIR = ROOT / "public/images/stories/irina-savina-camino-norte"
OUT_BODY = ROOT / "content/stories/ru/_import-irina-body.md"
PHOTO_CREDIT = "*Фото: Ирина Савина*"
SKIP_SUBSCRIBE_RE = re.compile(r"subscribe on", re.I)

_img_seq = 0
_url_to_file: dict[str, str] = {}


def next_img_name(url: str) -> str:
    global _img_seq
    parsed = urlparse(url)
    base = Path(unquote(parsed.path)).name
    base = re.sub(r"\.pagespeed\.[^/]+", "", base)
    stem = re.sub(r"\.(jpe?g|png|webp|gif)$", "", base, flags=re.I)
    stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", stem).strip("-").lower()[:48] or "img"
    if url in _url_to_file:
        return _url_to_file[url]
    _img_seq += 1
    filename = f"{_img_seq:03d}-{stem}.webp"
    _url_to_file[url] = filename
    return filename


def pick_full_image_url(figure: Tag | None, img: Tag) -> str:
    if figure:
        parent_a = figure.find_parent("a", href=True) if figure.name != "a" else None
        link = figure.find("a", href=True) or parent_a
        if link and link.get("href"):
            href = link["href"]
            if re.search(r"\.(jpe?g|png|webp|gif)", href, re.I):
                return href
    srcset = img.get("srcset") or ""
    best = img.get("src") or ""
    best_w = 0
    for part in srcset.split(","):
        chunk = part.strip().split()
        if not chunk:
            continue
        u = chunk[0]
        w = 0
        if len(chunk) > 1 and chunk[1].endswith("w"):
            try:
                w = int(chunk[1][:-1])
            except ValueError:
                w = 0
        if w >= best_w:
            best_w = w
            best = u
    if best and not best.startswith("http"):
        best = "https://www.journeys6senses.com" + best
    return best


def is_valid_image_url(url: str) -> bool:
    if not url or not url.startswith("http"):
        return False
    path = urlparse(url).path.lower()
    if path.rstrip("/").endswith("/uploads"):
        return False
    return bool(re.search(r"\.(jpe?g|png|webp|gif)(?:\?|$)", path)) or "-1024x" in path or "/uploads/" in path


def download_webp(full_url: str, alt: str) -> str:
    full_url = full_url.split("?")[0]
    if not is_valid_image_url(full_url):
        return ""
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    filename = next_img_name(full_url)
    rel = f"/images/stories/irina-savina-camino-norte/{filename}"
    dest_webp = IMG_DIR / filename
    dest_tmp = IMG_DIR / f".tmp-{filename}"
    if dest_webp.exists() and dest_webp.stat().st_size > 800:
        esc_alt = alt.replace("]", "\\]")
        return f"![{esc_alt}]({rel})\n{PHOTO_CREDIT}"
    result = subprocess.run(["curl", "-sfL", full_url, "-o", str(dest_tmp)], capture_output=True)
    if result.returncode != 0 or not dest_tmp.exists() or dest_tmp.stat().st_size < 500:
        dest_tmp.unlink(missing_ok=True)
        return ""
    with Image.open(dest_tmp) as im:
        im.load()
        if im.mode == "RGBA":
            background = Image.new("RGB", im.size, (255, 255, 255))
            background.paste(im, mask=im.split()[3])
            im = background
        elif im.mode != "RGB":
            im = im.convert("RGB")
        max_w = 1600
        if im.width > max_w:
            ratio = max_w / im.width
            im = im.resize((max_w, int(im.height * ratio)), Image.Resampling.LANCZOS)
        im.save(dest_webp, format="WEBP", quality=82, method=6)
    dest_tmp.unlink(missing_ok=True)
    esc_alt = alt.replace("]", "\\]")
    return f"![{esc_alt}]({rel})\n{PHOTO_CREDIT}"


def node_to_md(node) -> str:
    if isinstance(node, NavigableString):
        return html_lib.unescape(str(node))
    if not isinstance(node, Tag):
        return ""
    name = node.name.lower()
    inner = "".join(node_to_md(c) for c in node.children)
    if name == "a":
        href = node.get("href") or ""
        if not href or href.startswith("#"):
            return inner
        if href.startswith("/"):
            href = "https://www.journeys6senses.com" + href
        return f"[{inner}]({href})"
    if name in ("b", "strong"):
        return f"**{inner}**"
    if name in ("i", "em"):
        return f"*{inner}*"
    if name == "br":
        return "\n"
    if name == "img":
        return ""
    return inner


def paragraph_text(p: Tag) -> str:
    text = "".join(node_to_md(c) for c in p.children)
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def heading_text(h: Tag) -> str:
    return re.sub(r"\s+", " ", h.get_text(" ", strip=True))


def emit_figure(figure: Tag, blocks: list[str]) -> None:
    img = figure.find("img")
    if not img:
        return
    url = pick_full_image_url(figure, img)
    alt = img.get("alt") or ""
    if not url:
        return
    md = download_webp(url, alt)
    if md:
        blocks.append(md)


def emit_li(li: Tag, blocks: list[str]) -> None:
    parts: list[str] = []
    for sub in li.children:
        if isinstance(sub, NavigableString):
            continue
        if not isinstance(sub, Tag):
            continue
        sn = sub.name.lower()
        if sn in ("p", "span"):
            text = paragraph_text(sub) if sn == "p" else re.sub(r"\s+", " ", sub.get_text(strip=True))
            if text:
                parts.append(text)
        elif sn == "figure" or (sn == "motionless" and False):
            pass
        elif sn == "div" and sub.find("figure"):
            emit_figure(sub.find("figure"), blocks)
        else:
            text = node_to_md(sub).strip()
            if text:
                parts.append(text)
    joined = " ".join(parts).strip()
    if joined:
        blocks.append(f"- {joined}")


def walk_list(tag: Tag, blocks: list[str], ordered: bool) -> None:
    n = 1
    for li in tag.find_all("li", recursive=False):
        text = re.sub(r"\s+", " ", li.get_text(" ", strip=True))
        if ordered:
            blocks.append(f"{n}. {text}")
            n += 1
        else:
            emit_li(li, blocks)


def should_stop_at_heading(h: Tag) -> bool:
    if h.name not in ("h2", "h3", "h4"):
        return False
    return bool(SKIP_SUBSCRIBE_RE.search(heading_text(h)))


def walk_container(container: Tag, blocks: list[str]) -> None:
    for child in container.children:
        if isinstance(child, NavigableString):
            continue
        if not isinstance(child, Tag):
            continue
        name = child.name.lower()
        if name == "h2":
            if should_stop_at_heading(child):
                return
            blocks.append(f"## {heading_text(child)}")
        elif name == "h3":
            if should_stop_at_heading(child):
                return
            blocks.append(f"### {heading_text(child)}")
        elif name == "h4":
            blocks.append(f"#### {heading_text(child)}")
        elif name == "p":
            text = paragraph_text(child)
            if text:
                blocks.append(text)
        elif name == "figure":
            emit_figure(child, blocks)
        elif name == "ul":
            walk_list(child, blocks, ordered=False)
        elif name == "ol":
            walk_list(child, blocks, ordered=True)
        elif name == "div":
            if child.find("figure") and len(child.find_all("figure")) == 1 and not child.find("p"):
                fig = child.find("figure")
                if fig:
                    emit_figure(fig, blocks)
            else:
                walk_container(child, blocks)
        elif name == "hr":
            blocks.append("---")
        elif name == "table":
            rows = []
            for tr in child.find_all("tr"):
                cells = [
                    re.sub(r"\s+", " ", cell.get_text(" ", strip=True)) for cell in tr.find_all(["td", "th"])
                ]
                if cells:
                    rows.append(cells)
            if rows:
                cols = max(len(r) for r in rows)
                norm = [r + [""] * (cols - len(r)) for r in rows]
                lines = ["| " + " | ".join(r) + " |" for r in norm]
                sep = "| " + " | ".join("---" for _ in range(cols)) + " |"
                blocks.append("\n".join([lines[0], sep, *lines[1:]]))


INTRO = (
    "Ирина Савина прошла Северный путь, Camino del Norte, в 2017 году: почти 800 км вдоль океана за четыре недели, "
    "в основном с ночёвками в муниципальных альберге. Ниже её собственный текст и фото из блога Journeys 6 Senses, "
    "без пересказа: [My Camino del Norte](https://www.journeys6senses.com/en/camino-del-norte/). "
    "Публикуем с разрешения автора."
)

CREDIT_BOTTOM = (
    "Оригинал: [My Camino del Norte](https://www.journeys6senses.com/en/camino-del-norte/)\n\n"
    "[Путь Сантьяго из Порту: практический гайд Emigro](/ru/guides/put-santyago-porto-camino-portugues-2026)."
)


def main() -> None:
    html_path = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/irina-camino-norte.html")
    if not html_path.exists():
        subprocess.run(["curl", "-sfL", SOURCE_URL, "-o", str(html_path)], check=True)
    raw = html_path.read_text(encoding="utf-8")
    soup = BeautifulSoup(raw, "html.parser")
    entry = soup.select_one(".entry-content")
    if not entry:
        raise SystemExit("no .entry-content")
    blocks: list[str] = []
    walk_container(entry, blocks)
    body = "\n\n".join(
        [
            INTRO,
            "<!-- lang=en -->",
            *blocks,
            CREDIT_BOTTOM,
        ]
    )
    OUT_BODY.write_text(body, encoding="utf-8")
    plain = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", body)
    words = len(re.findall(r"\S+", plain))
    imgs = len(list(IMG_DIR.glob("*.webp")))
    print(json.dumps({"out": str(OUT_BODY), "words": words, "images": imgs, "blocks": len(blocks)}, ensure_ascii=False))


if __name__ == "__main__":
    main()