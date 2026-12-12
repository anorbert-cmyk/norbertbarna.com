#!/usr/bin/env python3
"""Ask Claude every OpenAEO prompt, the way a user would, and log the searches it runs.

Usage: python3 -I scripts/aeo/claude_answers.py docs/aeo/openaeo FOLDER [--langs en,hu,de] [--workers 8]

Writes <lang>/FOLDER/claude/<id>.md (the answer) and <lang>/searches/claude-FOLDER/<id>.txt
(the WebSearch queries and fetched URLs). Each run is a clean `claude -p` from an empty temp
folder with no MCP servers and no user or project instructions, so nothing about this site
leaks into the answer. Existing answers are kept, so an interrupted run can be resumed.
"""
import argparse, json, os, re, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

SUFFIX = " Answer as you would for a user asking this. Search the web if you would normally. End with the URLs you used."

ap = argparse.ArgumentParser()
ap.add_argument("root")
ap.add_argument("folder")
ap.add_argument("--langs", default="en,hu,de")
ap.add_argument("--workers", type=int, default=8)
args = ap.parse_args()

jobs = []
for lang in args.langs.split(","):
    os.makedirs(f"{args.root}/{lang}/{args.folder}/claude", exist_ok=True)
    os.makedirs(f"{args.root}/{lang}/searches/claude-{args.folder}", exist_ok=True)
    for line in open(f"{args.root}/{lang}/prompts.md", encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 2 and re.fullmatch(r"[pb]\d+", cells[0]):
            jobs.append((lang, cells[0], cells[1]))


def run(job):
    lang, pid, prompt = job
    out = f"{args.root}/{lang}/{args.folder}/claude/{pid}.md"
    if os.path.exists(out) and os.path.getsize(out) > 0:
        return
    tmp = tempfile.mkdtemp()
    try:
        proc = subprocess.run(
            ["claude", "-p", "--verbose", "--output-format", "stream-json", "--disable-slash-commands",
             "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}', "--setting-sources", "project",
             "--allowedTools", "WebSearch,WebFetch", "--", prompt + SUFFIX],
            cwd=tmp, capture_output=True, text=True, timeout=900, stdin=subprocess.DEVNULL)
        result, searches, fetches = None, [], []
        for line in proc.stdout.splitlines():
            try:
                event = json.loads(line)
            except ValueError:
                continue
            if event.get("type") == "assistant":
                for block in event.get("message", {}).get("content", []) or []:
                    if block.get("type") == "tool_use":
                        data = block.get("input", {})
                        if block.get("name") == "WebSearch":
                            searches.append(data.get("query", ""))
                        elif block.get("name") == "WebFetch":
                            fetches.append(data.get("url", ""))
            if event.get("type") == "result":
                result = event.get("result")
        if result and result.strip():
            open(out, "w", encoding="utf-8").write(result)
            with open(f"{args.root}/{lang}/searches/claude-{args.folder}/{pid}.txt", "w", encoding="utf-8") as f:
                f.write("\n".join(["# searches", *searches, "# fetched", *fetches]) + "\n")
            print("ok", lang, pid, len(searches), flush=True)
        else:
            print("fail", lang, pid, proc.returncode, proc.stderr[-200:], flush=True)
    except Exception as error:  # one failed prompt must not stop the run
        print("err", lang, pid, error, flush=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


with ThreadPoolExecutor(args.workers) as pool:
    list(pool.map(run, jobs))
print("DONE", len(jobs), flush=True)
