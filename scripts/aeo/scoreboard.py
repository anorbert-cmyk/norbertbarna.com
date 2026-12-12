#!/usr/bin/env python3
"""OpenAEO scoreboard per market: mentions, citations and recommendations kept apart.

Usage: python3 -I scripts/aeo/scoreboard.py docs/aeo/openaeo --folders answers,answers-s2,answers-s3
           [--out summary.json] [--compare previous-summary.json]

Reads <lang>/<folder>/<engine>/<id>.md and the labels from extract_recs.py in <lang>/recs/.
Each language is its own market and is never pooled. Prints a Markdown scoreboard; --out saves
the numbers so the next run can --compare against them (weekly and monthly reruns).

Lost-prompt labels follow .claude/skills/openaeo/references/scoring.md: WON, Open ground
(the answer recommends nobody), Cited not picked, Named not picked, Not in the running.
"Wrong facts" needs a person reading the branded answers and is not computed here.
"""
import argparse, glob, json, os, re
from collections import Counter, defaultdict
from urllib.parse import urlparse

ME = re.compile(r"norbert\s+barna|barna\s+norbert|barnanorbert", re.I)
SITE = "barnanorbert.com"

ap = argparse.ArgumentParser()
ap.add_argument("root")
ap.add_argument("--folders", default="answers")
ap.add_argument("--out")
ap.add_argument("--compare")
args = ap.parse_args()


def host(url):
    netloc = urlparse(url.strip()).netloc.lower()
    return netloc[4:] if netloc.startswith("www.") else netloc


def prompts(lang):
    rows = {}
    for line in open(f"{args.root}/{lang}/prompts.md", encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 4 and re.fullmatch(r"[pb]\d+", cells[0]):
            rows[cells[0]] = {"q": cells[1], "type": cells[2], "words": cells[3]}
    return rows


def label(row):
    if row["won"]:
        return "WON"
    if row["rec"] == []:
        return "Open ground"
    if row["cited"]:
        return "Cited, not picked"
    if row["named"]:
        return "Named, not picked"
    return "Not in the running"


rows = []
for lang in ("en", "hu", "de"):
    P = prompts(lang)
    for folder in args.folders.split(","):
        for path in sorted(glob.glob(f"{args.root}/{lang}/{folder}/*/*.md")):
            engine, pid = path.split("/")[-2], os.path.basename(path)[:-3]
            if pid not in P:
                continue
            text = open(path, encoding="utf-8").read()
            body = text.split("\nCited:")[0]
            urls = re.findall(r"https?://[^\s)\]>\"']+", text)
            rec_path = f"{args.root}/{lang}/recs/{folder}/{engine}/{pid}.json"
            rec = json.load(open(rec_path, encoding="utf-8"))["recommended"] if os.path.exists(rec_path) else None
            rows.append({"lang": lang, "folder": folder, "engine": engine, "id": pid, **P[pid],
                         "named": bool(ME.search(body)), "cited": any(host(u) == SITE for u in urls),
                         "rec": rec, "won": bool(rec) and any(ME.search(x) for x in rec),
                         "hosts": sorted({host(u) for u in urls if host(u)})})

summary = {}
print(f"# OpenAEO scoreboard ({args.folders})\n")
for lang in ("en", "hu", "de"):
    D = [r for r in rows if r["lang"] == lang and r["type"] != "branded"]
    if not D:
        continue
    s = summary[lang] = {"answers": len(D), "engines": {}, "labels": {}, "prompts": {}}
    print(f"## {lang}: {len(D)} discovery answers\n")
    print("| engine | answers | named | cited | recommended | recommends nobody |")
    print("|---|---|---|---|---|---|")
    for engine in sorted({r["engine"] for r in D}):
        E = [r for r in D if r["engine"] == engine]
        L = [r for r in E if r["rec"] is not None]
        e = s["engines"][engine] = {"answers": len(E), "named": sum(r["named"] for r in E),
                                    "cited": sum(r["cited"] for r in E), "recommended": sum(r["won"] for r in L),
                                    "labelled": len(L), "open": sum(r["rec"] == [] for r in L)}
        print(f"| {engine} | {e['answers']} | {e['named']} | {e['cited']} | {e['recommended']}/{e['labelled']} | {e['open']} |")
    s["labels"] = dict(Counter(label(r) for r in D if r["rec"] is not None))
    print("\nLabels:", ", ".join(f"{k} {v}" for k, v in sorted(s["labels"].items(), key=lambda kv: -kv[1])))
    for words in ("category", "buyer"):
        W = [r for r in D if r["words"] == words]
        print(f"- {words} words: {len(W)} answers, named {sum(r['named'] for r in W)}, cited {sum(r['cited'] for r in W)}, recommended {sum(r['won'] for r in W)}")
    picks = Counter(x.strip() for r in D for x in (r["rec"] or []))
    s["top_recommended"] = picks.most_common(25)
    print("\nMost recommended:", ", ".join(f"{k} ({v})" for k, v in s["top_recommended"]))
    hosts = Counter(h for r in D for h in r["hosts"])
    s["top_hosts"] = hosts.most_common(30)
    print("\nMost cited hosts:", ", ".join(f"{k} ({v})" for k, v in s["top_hosts"]))
    per = defaultdict(lambda: {"answers": 0, "named": 0, "cited": 0, "recommended": 0})
    for r in D:
        p = per[r["id"]]
        p["answers"] += 1; p["named"] += r["named"]; p["cited"] += r["cited"]; p["recommended"] += r["won"]
    s["prompts"] = dict(sorted(per.items()))
    hits = {k: v for k, v in s["prompts"].items() if v["named"] or v["cited"] or v["recommended"]}
    print("\nPrompts where the brand shows up:", ", ".join(f"{k} (named {v['named']}, cited {v['cited']}, recommended {v['recommended']} of {v['answers']})" for k, v in hits.items()) or "none")
    if args.compare and os.path.exists(args.compare):
        old = json.load(open(args.compare, encoding="utf-8")).get(lang, {})
        print("\nChange since the compared run:")
        for engine, e in s["engines"].items():
            o = old.get("engines", {}).get(engine)
            if o:
                print(f"- {engine}: named {o['named']}→{e['named']}, cited {o['cited']}→{e['cited']}, recommended {o['recommended']}→{e['recommended']}")
    print()

if args.out:
    json.dump(summary, open(args.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
