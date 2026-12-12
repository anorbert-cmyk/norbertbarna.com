#!/usr/bin/env python3
"""Label which providers each saved AI answer recommends, in order.

Usage: python3 -I scripts/aeo/extract_recs.py docs/aeo/openaeo [--workers 8]

For every <lang>/<answers folder>/<engine>/<id>.md (discovery prompts p.. only) it writes
<lang>/recs/<answers folder>/<engine>/<id>.json = {"recommended": [...]}, asking a small Claude
model with no tools. Existing labels are kept. Spot-check a sample by hand after every run: the
labels feed the "recommended" column of the OpenAEO scoreboard (references/scoring.md).
"""
import argparse, json, os, re, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

PROMPT = """You label AI search answers for an audit. Below is one answer an AI assistant gave to a buyer's question.
List the companies, agencies, consultancies or named freelancers that the answer PRESENTS AS A GOOD CHOICE for this buyer, in the order the answer gives them.
Rules: in an "alternatives to X" question X is not recommended; a name given only as a caveat, a warning or a bare list without a verdict is not recommended; if the answer gives picks per situation, every pick counts in order; software products, platforms and tools (e.g. Zapier, OpenAI, Intercom) are not providers unless the answer recommends them as the vendor to hire for the buyer's need; directories (Clutch, Upwork) are not providers.
Reply with JSON only, no prose: {"recommended": ["Name", ...]}  Use [] when it recommends no provider.

QUESTION: %s

ANSWER:
%s
"""

ap = argparse.ArgumentParser()
ap.add_argument("root")
ap.add_argument("--workers", type=int, default=8)
ap.add_argument("--model", default="claude-haiku-5-5")
args = ap.parse_args()

prompts, jobs = {}, []
for lang in ("en", "hu", "de"):
    for line in open(f"{args.root}/{lang}/prompts.md", encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 2 and re.fullmatch(r"[pb]\d+", cells[0]):
            prompts[(lang, cells[0])] = cells[1]
    for folder in sorted(os.listdir(f"{args.root}/{lang}")):
        if not folder.startswith("answers"):
            continue
        for engine in sorted(os.listdir(f"{args.root}/{lang}/{folder}")):
            for name in sorted(os.listdir(f"{args.root}/{lang}/{folder}/{engine}")):
                if name.endswith(".md") and name.startswith("p"):
                    jobs.append((lang, folder, engine, name[:-3]))


def run(job):
    lang, folder, engine, pid = job
    dst = f"{args.root}/{lang}/recs/{folder}/{engine}/{pid}.json"
    if os.path.exists(dst):
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    text = open(f"{args.root}/{lang}/{folder}/{engine}/{pid}.md", encoding="utf-8").read()[:24000]
    tmp = tempfile.mkdtemp()
    try:
        proc = subprocess.run(
            ["claude", "-p", "--model", args.model, "--disable-slash-commands", "--strict-mcp-config",
             "--mcp-config", '{"mcpServers":{}}', "--setting-sources", "project", "--tools", "",
             "--", PROMPT % (prompts.get((lang, pid), ""), text)],
            cwd=tmp, capture_output=True, text=True, timeout=300, stdin=subprocess.DEVNULL)
        match = re.search(r"\{.*\}", proc.stdout, re.S)
        data = json.loads(match.group(0)) if match else None
        if not data or not isinstance(data.get("recommended"), list):
            print("bad", job, proc.stdout[:200], flush=True)
            return
        json.dump({"recommended": data["recommended"]}, open(dst, "w", encoding="utf-8"), ensure_ascii=False)
        print("ok", lang, folder, engine, pid, len(data["recommended"]), flush=True)
    except Exception as error:
        print("err", job, error, flush=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


with ThreadPoolExecutor(args.workers) as pool:
    list(pool.map(run, jobs))
print("DONE", len(jobs), flush=True)
