#!/usr/bin/env python3
"""Build progress.json (the website's "Your Editing Progress" page) from the CRM's editProgress records.

Usage: python3 tools/progress_json.py <folder of editProgress JSON files> [progress.json]
The folder is what ArtifactData list (collection "editProgress", out_dir=...) saves: one JSON file per record.
Only public details go out: names shown on the website (first name if none set), date, venue and which stages are done.
"""
import json, sys, os, glob, datetime

DEFAULT_STEPS = [("form","Schedule form submission"), ("call","Pre-wedding call"), ("files","File structures"), ("bags","Bags packed"), ("day","Wedding day shooting"), ("backup","1st back up"), ("backup2","2nd back up"), ("hodm","Happy One Day Married previews"), ("cull","Culling"), ("colour","Colour editing"), ("bw","Black and white editing"), ("gcreate","Gallery creation"), ("export","Export"), ("upload","Upload to gallery"), ("brochure","Brochure creation"), ("delivery","Delivery")]

# Typical days each stage takes, used only to let the bar creep within the stage being worked on
# (up to three quarters of that stage's share). Stages before the wedding never creep.
DUR = {"backup":1,"backup2":2,"hodm":3,"cull":5,"colour":14,"bw":5,"gcreate":3,"export":2,"upload":2,"brochure":3,"delivery":3}

def load(path):
    d = json.load(open(path))
    return d.get("data", d) if isinstance(d, dict) and "data" in d and isinstance(d["data"], dict) else d

def main(src, out):
    files = glob.glob(os.path.join(src, "**", "*.json"), recursive=True)
    recs, steps = {}, DEFAULT_STEPS
    for f in files:
        rid = os.path.splitext(os.path.basename(f))[0]
        v = load(f)
        if rid == "_steps" and isinstance(v.get("steps"), list):
            steps = [(s["k"], s["l"]) for s in v["steps"] if s.get("k") and s.get("l")]
        elif not rid.startswith("_"):
            recs[rid] = v
    couples = []
    for rid, v in recs.items():
        if v.get("hide") or not str(v.get("date", "")).startswith("20"):
            continue
        name = (v.get("show") or "").strip() or (str(v.get("name", "")).strip().split(" ")[0] if v.get("name") else "")
        if not name:
            continue
        done = [bool((v.get("steps") or {}).get(k)) for k, _ in steps]
        ticks = [str(d) for d in (v.get("steps") or {}).values() if d]
        since = max(ticks + [v["date"]])
        couples.append({"n": name, "d": v["date"], "v": (v.get("venue") or "").strip(), "done": done, "s": since})
    couples.sort(key=lambda c: (c["d"], c["n"]))
    data = {"updated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "steps": [l for _, l in steps], "durs": [DUR.get(k, 0) for k, _ in steps], "couples": couples}
    with open(out, "w") as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(couples)} couples, {len(steps)} stages -> {out}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "progress.json")
