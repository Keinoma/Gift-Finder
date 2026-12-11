# Régénère tags.js à partir de tags.csv (source de vérité de l'arbre de tags).
# Usage : python build_tags.py   (à relancer après chaque modification de tags.csv)
import csv, json, os

here = os.path.dirname(os.path.abspath(__file__))
tags = []
with open(os.path.join(here, "tags.csv"), encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        tags.append({
            "id": r["id"],
            "parent": r["parent_id"] or None,
            "level": int(r["level"]),
            "group": r["group"],
            "label": {"fr": r["label_fr"], "en": r["label_en"]},
        })

ids = {t["id"] for t in tags}
for t in tags:
    if t["parent"] and t["parent"] not in ids:
        raise SystemExit("Parent inconnu pour " + t["id"] + " : " + t["parent"])

with open(os.path.join(here, "tags.js"), "w", encoding="utf-8") as f:
    f.write("// FICHIER GÉNÉRÉ par build_tags.py depuis tags.csv : ne pas modifier à la main.\n")
    f.write("window.GF_TAGS = [\n")
    f.write(",\n".join("  " + json.dumps(t, ensure_ascii=False) for t in tags))
    f.write("\n];\n")
print(len(tags), "tags écrits dans tags.js")
