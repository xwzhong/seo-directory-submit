"""Build the WorkBuddy upload and its SHA-256 file without network access."""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "seo-directory-submit"
DATA = SKILL / "references" / "directories.json"
INDEX = DATA.with_suffix(".md")
SCRIPTS = "channels cli engine forms http keys runtime schedule store".split()
MODES = {"api": "API", "form": "Playwright", "agent": "Client browser"}


def render():
    data = json.loads(DATA.read_text(encoding="utf-8"))
    if not data or len(set(x["id"] for x in data)) != len(data):
        raise ValueError("Empty catalog or duplicate ID")
    for d in data:
        if d['consent'] not in ('check', 'display', 'cc0', 'extended') or d['fee'] not in ('reviewed','stated') or d['mode'] not in ('api','form','agent'):
            raise ValueError('Missing permission or fee rule')
        if d['consent'] == 'extended':
            raise ValueError('Unapproved rights')
        if d['consent'] == 'cc0' and d['mode'] != 'agent':
            raise ValueError('Live review required')
        if d['consent'] == 'display' and not d.get('terms', '').startswith('https://'):
            raise ValueError('Display permission needs a source')
    lines = [
        "# Directory rules",
        "",
        "Generated from [directories.json](directories.json).",
        "Read the current rules at the linked submission pages before using a route. The review date records a rules review. It does not certify a live end-to-end test.",
        "All comma-separated requirements must match. Within a requirement, “or” marks alternatives. The days column controls the next local check. Editorial review times vary.",
        "",
        "Use the local full-host ledger before a public lookup. A category or latest-links page covers only a subset of the directory. Check for previous receipts and visible duplicates on the form too. Stop on uncertainty.",
        "Only an independent public entry linking to the intended site or a matching published directory API record counts as a listing.",
        "",
        "## Free access and permissions",
        "",
        "Fee evidence applies to the submission route. A free product plan alone says nothing about the listing fee.",
        "",
        "- `reviewed` means a previously reviewed free route. `stated` means the provider explicitly offers a free option. Recheck both before sending.",
        "- `display` covers limited directory storage, public display and ordinary editorial changes only, for authorized material. Follow the linked conditions. Recheck any consent marked `check` on the live site.",
        "- `cc0` requires evidence the material is already available under CC0. Skip any request for a broader grant.",
        "- A public asset still needs valid rights. Use only verified information from public pages. Never use a logged-in screenshot or ask the user for a file.",
        "",
        "Client-browser rules describe fields and expected evidence. Confirm the exact current controls and complete the free-route, rights and duplicate checks before reserving. Skip any provider that prohibits automation or requires separate permission you lack.",
        "",
        "## Submission order",
        "",
        "| # | Directory | ID | Route | Fee | Consent | Scope | Site data | Days | Reviewed |",
        "|---:|---|---|---|---|---|---|---|---:|---|",
    ]
    for i, d in enumerate(data, 1):
        cols = [str(i), f"[{d['name']}]({d['submit']})", f"`{d['id']}`", MODES[d["mode"]],
                d["fee"], f"[{d['consent']}]({d['terms']})" if d.get("terms") else d["consent"],
                ", ".join(d["requires"]), ", ".join(d["fields"]), str(d["days"]), d["reviewed"]]
        lines.append("| " + " | ".join(cols) + " |")
    lines += [
        "",
        "## Provider instructions",
        "",
        "- [TuringLinks terms](https://turinglinks.com/terms) prohibit automated bulk submissions. Only a single relevant URL is in scope. Follow its [crawler rules](https://turinglinks.com/robots.txt).",
        "- See the public instructions for [TechTools](https://techtools.cz/launchpad-api/docs), [PromoteIndex](https://promoteindex.com/agents), [Seventh Feed](https://seventhfeed.com/submit), [Listicle](https://listicle.fulinlabs.com/skill.md), [Listed Startups](https://listedstartups.com/docs/agents), [Canopy](https://canopystack.dev/docs), [The Vibing Library](https://vibing.inc/for-agents) and [built.indie](https://built.indie.pit.world/help).",
        "- [Add-Page rules](https://www.add-page.com/statute.php) exclude link collections. Leave optional notifications blank on The Free Tools Directory and Odd Sites.",
        "- Never use a paid tier or provide contact information. Skip forms that acquire a new requirement or forbid the action.",
        "",
        "## Receipt and public evidence",
        "",
        "`{host}` is the normalized host and `{url}` is the URL-encoded canonical homepage. The receipt patterns describe positive signals. A prior message, draft or redirect alone is insufficient.",
    ]
    for d in data:
        lines.extend(["", "### " + d["name"], "", "- Check `" + d["check"] + "`",
                      "- Receipt signal `" + d["receipt"] + "`", "- " + d["verification"]])
    return "\n".join(lines) + "\n"


def package():
    version = json.loads((SKILL / "package.json").read_text(encoding="utf-8"))["version"]
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        raise ValueError("Invalid version")
    files = {name: SKILL / name for name in [
        "SKILL.md", "agents/openai.yaml", "package.json", "package-lock.json",
        "references/directories.json", "references/directories.md",
        *[f"scripts/{s}.mjs" for s in SCRIPTS]]}
    files["LICENSE"] = ROOT / "LICENSE"
    out = ROOT / "dist"
    out.mkdir(exist_ok=True)
    archive = out / f"seo-directory-submit-v{version}.zip"
    with zipfile.ZipFile(archive, "w") as z:
        for name, source in sorted(files.items()):
            if source.is_symlink() or ROOT not in source.resolve().parents:
                raise ValueError("Unexpected file source")
            info = zipfile.ZipInfo(name, (2026, 12, 18, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, source.read_text(encoding="utf-8").encode("utf-8"))
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    line = f"{digest}  {archive.name}\n"
    archive.with_suffix(".zip.sha256").write_bytes(line.encode("ascii"))
    print(line, end="")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", action="store_true", help="regenerate the public catalog first")
    options = parser.parse_args()
    index = render()
    if options.render:
        INDEX.write_bytes(index.encode("utf-8"))
    elif INDEX.read_text(encoding="utf-8") != index:
        raise SystemExit("Catalog changed. Run python scripts/package.py --render")
    package()
