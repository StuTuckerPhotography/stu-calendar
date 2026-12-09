#!/usr/bin/env python3
"""Build progress.json (the website's "Your Editing Progress" page) from the CRM's editProgress records.

Usage: python3 tools/progress_json.py <folder of editProgress JSON files> [progress.json]
The folder is what ArtifactData list (collection "editProgress", out_dir=...) saves: one JSON file per record.
Only public details go out: names shown on the website (first name if none set), date, venue and which stages are done.
"""
import json, sys, os, glob, datetime

DEFAULT_STEPS = [("form","Schedule form submission"), ("call","Pre-wedding call"), ("files","File structures"), ("bags","Bags packed"), ("day","Wedding day shooting"), ("backup","1st back up"), ("backup2","2nd back up"), ("hodm","Happy One Day Married previews"), ("cull","Culling"), ("colour","Colour editing"), ("bw","Black and white editing"), ("gcreate","Gallery creation"), ("export","Export"), ("upload","Upload to gallery"), ("brochure","Brochure creation"), ("delivery","Delivery")]

# The bar creeps on 0.5% every 3 days while a stage from Culling onwards is being worked on
# (never more than three quarters of that stage's share). Earlier stages never creep.
CREEP_FROM = "cull"

# Average gallery turnaround shown at the top of the page. Checked from Stu's gallery emails against wedding dates
# (54 weddings Feb to Nov 2026, 21.8 days on average, recent weddings 4 to 5 weeks). Stu chose to show "4 to 5" (Dec 2026).
GALLERY_WEEKS, GALLERY_BASED_ON = "4 to 5", 54

def turnaround(recs):
    return {"weeks": GALLERY_WEEKS, "n": GALLERY_BASED_ON}

def load(path):
    d = json.load(open(path))
    return d.get("data", d) if isinstance(d, dict) and "data" in d and isinstance(d["data"], dict) else d

def main(src, out):
    files = glob.glob(os.path.join(src, "**", "*.json"), recursive=True)
    recs, steps, pause = {}, DEFAULT_STEPS, None
    for f in files:
        rid = os.path.splitext(os.path.basename(f))[0]
        v = load(f)
        if rid == "_steps" and isinstance(v.get("steps"), list):
            steps = [(s["k"], s["l"]) for s in v["steps"] if s.get("k") and s.get("l")]
        elif rid == "_pause" and v.get("on") and str(v.get("since", "")).startswith("20"):
            # editing pause (holiday, days off): the page shows a note and the bars stop edging on
            pause = {"since": str(v["since"])[:10], "back": str(v.get("back") or "")[:10], "note": str(v.get("note") or "").strip()[:300]}
        elif not rid.startswith("_"):
            recs[rid] = v
    couples = []
    for rid, v in recs.items():
        if v.get("hide") or v.get("archived") or not str(v.get("date", "")).startswith("20"):
            continue
        name = (v.get("show") or "").strip() or (str(v.get("name", "")).strip().split(" ")[0] if v.get("name") else "")
        if not name:
            continue
        done = [bool((v.get("steps") or {}).get(k)) for k, _ in steps]
        ticks = [str(d) for d in (v.get("steps") or {}).values() if d]
        since = max(ticks + [v["date"]])
        couples.append({"n": name, "d": v["date"], "v": (v.get("venue") or "").strip(), "done": done, "s": since})
    couples.sort(key=lambda c: (c["d"], c["n"]))
    data = {"updated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "steps": [l for _, l in steps], "turnaround": turnaround(recs), "creepFrom": next((i for i, (k, _) in enumerate(steps) if k == CREEP_FROM), len(steps)), "couples": couples}
    if pause and not (pause["back"] and pause["back"] <= datetime.date.today().isoformat()):
        data["pause"] = pause
    with open(out, "w") as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(couples)} couples, {len(steps)} stages -> {out}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "progress.json")
