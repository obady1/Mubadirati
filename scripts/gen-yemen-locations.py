#!/usr/bin/env python3
# =====================================================================
#  gen-yemen-locations.py
#  Generates src/lib/locations/yemen-locations.generated.ts from the
#  OFFICIAL OCHA COD-AB Yemen administrative boundaries dataset.
#
#  Source : OCHA HDX — "Yemen - Subnational Administrative Boundaries"
#           https://data.humdata.org/dataset/cod-ab-yem  (COD-AB v01)
#  Fields : adm1 (22 governorates) + adm2 (335 districts), Arabic names.
#
#  Re-run:  python3 scripts/gen-yemen-locations.py
#  Output:  src/lib/locations/yemen-locations.generated.ts
# =====================================================================
import json, os, sys, urllib.request, zipfile, io, datetime

SOURCE_URL = ("https://data.humdata.org/dataset/6b2656e2-b915-4671-bfed-468d5edcd80a/"
              "resource/c79a3728-44cd-4d20-8ea4-ecfab88c1450/download/yem_admin_boundaries.geojson.zip")
SOURCE_PAGE = "https://data.humdata.org/dataset/cod-ab-yem"
DATASET_VERSION = "COD-AB v01"
CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", ".cache")
OUT_FILE = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "locations", "yemen-locations.generated.ts")

def fetch_geojsons():
    os.makedirs(CACHE_DIR, exist_ok=True)
    zip_cache = os.path.join(CACHE_DIR, "yem_admin_boundaries.geojson.zip")
    if not os.path.exists(zip_cache):
        print(f"[fetch] downloading from HDX: {SOURCE_URL}")
        urllib.request.urlretrieve(SOURCE_URL, zip_cache)
    else:
        print(f"[fetch] using cached zip: {zip_cache}")
    out = {}
    with zipfile.ZipFile(zip_cache) as z:
        for name in z.namelist():
            if name.endswith("yem_admin1.geojson"):
                out["admin1"] = json.loads(z.read(name))
            elif name.endswith("yem_admin2.geojson"):
                out["admin2"] = json.loads(z.read(name))
    return out

def main():
    geo = fetch_geojsons()
    g1 = geo["admin1"]["features"]
    g2 = geo["admin2"]["features"]

    # Governorates: sort by pcode for a stable order.
    govs = []
    for f in g1:
        p = f["properties"]
        ar = (p.get("adm1_name1") or "").strip()
        en = (p.get("adm1_name") or p.get("adm1_ref_name") or "").strip()
        pc = (p.get("adm1_pcode") or "").strip()
        if ar and pc:
            govs.append({"pcode": pc, "ar": ar, "en": en})
    govs.sort(key=lambda g: g["pcode"])

    # Districts: group by governorate pcode.
    districts = []
    for f in g2:
        p = f["properties"]
        ar = (p.get("adm2_name1") or "").strip()
        en = (p.get("adm2_name") or p.get("adm2_ref_name") or "").strip()
        pc = (p.get("adm2_pcode") or "").strip()
        parent = (p.get("adm1_pcode") or "").strip()
        if ar and pc and parent:
            districts.append({"pcode": pc, "ar": ar, "en": en, "gov": parent})
    districts.sort(key=lambda d: (d["gov"], d["pcode"]))

    fetched_on = datetime.date.today().isoformat()
    header = (
        "// =====================================================================\n"
        f"//  AUTO-GENERATED — DO NOT EDIT BY HAND.\n"
        f"//  Generator: scripts/gen-yemen-locations.py\n"
        f"//  Source    : OCHA HDX COD-AB Yemen (Subnational Administrative Boundaries)\n"
        f"//              {SOURCE_PAGE}\n"
        f"//  Dataset   : {DATASET_VERSION}\n"
        f"//  Fetched   : {fetched_on}\n"
        f"//  Counts    : {len(govs)} governorates (21 + Amanat Al Asima), {len(districts)} districts\n"
        f"//\n"
        f"//  NOTE on district count: OCHA COD-AB lists {len(districts)} districts (current).\n"
        f"//  Some older sources cite 333; the difference is due to later splits\n"
        f"//  (e.g. Socotra). We follow OCHA COD-AB as the authoritative source.\n"
        "// =====================================================================\n"
    )

    def arr(items, indent="  "):
        lines = []
        for it in items:
            parts = []
            for k in ("pcode", "ar", "en"):
                if k in it:
                    parts.append(f'{k}: "{it[k]}"')
            if "gov" in it:
                parts.append(f'gov: "{it["gov"]}"')
            lines.append(f"{indent}{{ {', '.join(parts)} }},")
        return "\n".join(lines)

    ts = (
        header + "\n"
        "export interface Governorate { pcode: string; ar: string; en: string; }\n"
        "export interface District { pcode: string; ar: string; en: string; gov: string; }\n\n"
        f"export const GOVERNORATES: Governorate[] = [\n{arr(govs)}\n];\n\n"
        f"export const DISTRICTS: District[] = [\n{arr(districts)}\n];\n"
    )

    os.makedirs(os.path.dirname(OUT_FILE), exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write(ts)
    print(f"[ok] wrote {OUT_FILE}")
    print(f"     governorates={len(govs)}  districts={len(districts)}")
    # Sanity asserts
    assert len(govs) == 22, f"expected 22 governorates, got {len(govs)}"
    gov_pcodes = {g['pcode'] for g in govs}
    assert all(d['gov'] in gov_pcodes for d in districts), "district parent pcode not found"
    print("[ok] sanity asserts passed (22 governorates; all districts map to a governorate)")

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"[fail] {e}", file=sys.stderr)
        sys.exit(1)
