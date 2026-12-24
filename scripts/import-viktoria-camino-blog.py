#!/usr/bin/env python3
"""Build verbatim story markdown from Viktoria camino blog HTML."""
from __future__ import annotations

import html as html_lib
import json
import re
import subprocess
import sys
from pathlib import Path

from bs4 import BeautifulSoup, NavigableString, Tag

BASE = "https://vika95viktoria.github.io"
ROOT = Path(__file__).resolve().parents[1]
IMG_DIR = ROOT / "public/images/stories/viktoria-khlystun-camino-porto"
OUT = ROOT / "content/stories/ru/_import-viktoria-body.md"


def download_image(full_href: str, alt: str) -> str:
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    m = re.search(r"/(\d+)\.jpg", full_href, re.I)
    num = m.group(1) if m else re.sub(r"\W+", "_", full_href)
    filename = f"blog-{num}.jpg"
    rel = f"/images/stories/viktoria-khlystun-camino-porto/{filename}"
    dest = IMG_DIR / filename
    if not dest.exists() or dest.stat().st_size < 1000:
        candidates = []
        if full_href.startswith("http"):
            candidates.append(full_href)
        else:
            candidates.append(BASE + full_href)
        if m:
            candidates.extend(
                [
                    f"{BASE}/blog/img/posts/camino/full/{num}.jpg",
                    f"{BASE}/blog/img/posts/camino/thumbs/{num}.jpg",
                ]
            )
        for url in candidates:
            r = subprocess.run(["curl", "-sfL", url, "-o", str(dest)], capture_output=True)
            if r.returncode == 0 and dest.stat().st_size > 500:
                break
    esc_alt = alt.replace("]", "\\]")
    return f"![{esc_alt}]({rel})\n*Фото: Виктория Хлыстун*"


def abs_url(href: str) -> str:
    href = href.strip()
    if href.startswith("http"):
        return href
    return BASE + href


def node_to_md(node) -> str:
    """Inline HTML → markdown (preserve text, links, emphasis)."""
    if isinstance(node, NavigableString):
        return str(node)
    if not isinstance(node, Tag):
        return ""
    name = node.name.lower()
    inner = "".join(node_to_md(c) for c in node.children)
    if name == "a":
        href = node.get("href") or ""
        if not href or href.startswith("#"):
            return inner
        return f"[{inner}]({abs_url(href)})"
    if name in ("b", "strong"):
        return f"**{inner}**"
    if name in ("i", "em"):
        return f"*{inner}*"
    if name == "u":
        return inner
    if name == "br":
        return "\n"
    if name == "img":
        return ""
    return inner


def md_table_from_table(table: Tag) -> str:
    rows: list[list[str]] = []
    for tr in table.find_all("tr"):
        cells = []
        for cell in tr.find_all(["td", "th"]):
            text = node_to_md(cell).strip()
            text = re.sub(r"\s+", " ", text)
            cells.append(text)
        if cells:
            rows.append(cells)
    if not rows:
        return ""
    cols = max(len(r) for r in rows)
    norm = [r + [""] * (cols - len(r)) for r in rows]
    lines = ["| " + " | ".join(r) + " |" for r in norm]
    sep = "| " + " | ".join("---" for _ in range(cols)) + " |"
    return "\n".join([lines[0], sep, *lines[1:]])


def collapse_ws(text: str) -> str:
    text = text.replace("\xa0", " ")
    text = re.sub(r"[ \t]+\n[ \t]+", " ", text)
    text = re.sub(r"\s*\n\s*", " ", text)
    return text.strip()


def paragraph_text(p: Tag) -> str:
    return collapse_ws(node_to_md(p))


def emit_gallery(div: Tag, blocks: list[str]) -> None:
    for a in div.find_all("a", href=True):
        href = a["href"]
        img = a.find("img")
        alt = img.get("alt", "") if img else ""
        if "/camino/" in href and ".jpg" in href.lower():
            blocks.append(download_image(href, alt))


def emit_li(li: Tag, blocks: list[str]) -> None:
    first_bullet = True
    for sub in li.children:
        if isinstance(sub, NavigableString):
            continue
        if not isinstance(sub, Tag):
            continue
        sn = sub.name.lower()
        if sn == "p":
            text = paragraph_text(sub)
            if not text:
                continue
            if first_bullet:
                blocks.append(f"- {text}")
                first_bullet = False
            else:
                blocks.append(text)
        elif sn == "div" and "gallery-row" in (sub.get("class") or []):
            emit_gallery(sub, blocks)
        elif sn == "span" and "caption" in (sub.get("class") or []):
            cap = collapse_ws(sub.get_text("", strip=False))
            if cap:
                blocks.append(cap)
        else:
            walk_element(sub, blocks)
    if first_bullet:
        text = collapse_ws(node_to_md(li))
        if text:
            blocks.append(f"- {text}")


def walk_list_container(list_tag: Tag, blocks: list[str], ordered: bool) -> None:
    n = 1
    for sub in list_tag.children:
        if isinstance(sub, NavigableString):
            continue
        if not isinstance(sub, Tag):
            continue
        sn = sub.name.lower()
        if sn == "li":
            if ordered:
                # numbered lists in this post are simple one-line items
                text = collapse_ws(node_to_md(sub))
                if text:
                    blocks.append(f"{n}. {text}")
                    n += 1
            else:
                emit_li(sub, blocks)
        elif sn == "p":
            continue
        elif sn == "div" and "gallery-row" in (sub.get("class") or []):
            emit_gallery(sub, blocks)
        elif sn == "span" and "caption" in (sub.get("class") or []):
            cap = collapse_ws(sub.get_text("", strip=False))
            if cap:
                blocks.append(cap)
        else:
            walk_element(sub, blocks)


def walk_element(el: Tag, blocks: list[str]) -> None:
    for child in el.children:
        if isinstance(child, NavigableString):
            continue
        if not isinstance(child, Tag):
            continue
        name = child.name.lower()
        if name == "h2" and "section-heading" in (child.get("class") or []):
            title = collapse_ws(child.get_text("", strip=False))
            blocks.append(f"## {title}")
        elif name == "h3":
            title = collapse_ws(child.get_text("", strip=False))
            blocks.append(f"### {title}")
        elif name == "p":
            text = paragraph_text(child)
            if text:
                blocks.append(text)
        elif name == "div" and "gallery-row" in (child.get("class") or []):
            emit_gallery(child, blocks)
        elif name == "span" and "caption" in (child.get("class") or []):
            cap = collapse_ws(child.get_text("", strip=False))
            if cap:
                blocks.append(cap)
        elif name == "ul":
            walk_list_container(child, blocks, ordered=False)
        elif name == "ol":
            walk_list_container(child, blocks, ordered=True)
        elif name == "table":
            tbl = md_table_from_table(child)
            if tbl:
                blocks.append(tbl)
        elif name == "hr":
            blocks.append("---")
        elif name == "a" and child.find("img"):
            href = child.get("href") or ""
            img = child.find("img")
            alt = img.get("alt", "") if img else ""
            if "/camino/" in href and ".jpg" in href.lower():
                blocks.append(download_image(href, alt))
        else:
            walk_element(child, blocks)


def extract_article_html(raw: str) -> str:
    start = raw.index('<h2 class="section-heading">Преамбула</h2>')
    end = raw.index('<hr><!--Every article has a id')
    return raw[start:end]


def main() -> None:
    html_path = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/camino-original.html")
    if not html_path.exists():
        subprocess.run(
            ["curl", "-sfL", f"{BASE}/blog/2022/10/06/camino.html", "-o", str(html_path)],
            check=True,
        )
    raw = html_path.read_text(encoding="utf-8")
    article = extract_article_html(raw)
    soup = BeautifulSoup(f"<article>{article}</article>", "html.parser")
    blocks: list[str] = []
    walk_element(soup.article, blocks)

    credit_top = (
        "Автор: [Виктория Хлыстун](https://vika95viktoria.github.io/blog/2022/10/06/camino.html). "
        "Оригинал опубликован в её [блоге](https://vika95viktoria.github.io/blog/2022/10/06/camino.html), 6 октября 2022. "
        "Telegram автора: [@vika_creates](https://t.me/vika_creates). "
        "Текст публикуется с разрешения автора без изменений."
    )
    credit_bottom = (
        "Оригинал: [блог Виктории Хлыстун](https://vika95viktoria.github.io/blog/2022/10/06/camino.html)\n\n"
        "[Путь Сантьяго из Порту: практический гайд Emigro](/ru/guides/put-santyago-porto-camino-portugues-2026)."
    )
    body = "\n\n".join([credit_top, *blocks, credit_bottom])
    OUT.write_text(body, encoding="utf-8")

    plain = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", body)
    words = len(re.findall(r"\S+", plain))
    imgs = len(list(IMG_DIR.glob("blog-*.jpg")))
    print(
        json.dumps(
            {"out": str(OUT), "words": words, "images": imgs, "blocks": len(blocks)},
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()