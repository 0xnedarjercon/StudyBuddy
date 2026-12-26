import re
from collections import defaultdict
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DOCS_DIR = PROJECT_ROOT / "docs"
EXCLUDE_FILES = {"06_implementations.rst", "07_tests.rst", "08_tracability_report.rst"}


def parse_requirements(docs_dir: Path) -> list[dict]:
    reqs = []
    for rst_file in sorted(docs_dir.rglob("*.rst")):
        if rst_file.name in EXCLUDE_FILES:
            continue

        # Infer requirement level from the filename.
        level = (
            "L1"
            if "L1" in rst_file.name
            else (
                "L2"
                if "L2" in rst_file.name
                else "L3" if "L3" in rst_file.name else "OTHER"
            )
        )

        lines = rst_file.read_text(encoding="utf-8", errors="ignore").splitlines()
        current_req = None
        active_option = None
        option_indent = 0
        chunks: list[str] = []

        def flush_option() -> None:
            nonlocal active_option
            if current_req and active_option and chunks:
                raw = ",".join(chunks)
                if active_option in {"satisfied_by", "verified_by", "links"}:
                    current_req[active_option].extend(
                        item.strip() for item in raw.split(",") if item.strip()
                    )
                else:
                    current_req[active_option] = raw.strip()
            chunks.clear()
            active_option = None

        for line in lines:
            stripped = line.lstrip(" \t")
            indent = len(line) - len(stripped)

            if stripped.startswith(".. req::"):
                flush_option()
                if current_req:
                    reqs.append(current_req)
                title = stripped[len(".. req::") :].strip()
                current_req = {
                    "file": rst_file.name,
                    "level": level,
                    "id": "",
                    "title": title,
                    "status": "unset",
                    "satisfied_by": [],
                    "verified_by": [],
                }
                continue

            if current_req is None:
                continue

            # New directive or unindented body ends option parsing
            if indent == 0 and stripped:
                flush_option()
                reqs.append(current_req)
                current_req = None
                continue

            if stripped.startswith(":") and ":" in stripped[1:]:
                flush_option()
                opt_end = stripped.index(":", 1)
                opt_name = stripped[1:opt_end].strip()
                opt_val = stripped[opt_end + 1 :].strip()
                active_option = opt_name
                option_indent = indent
                if opt_val:
                    chunks.append(opt_val)
            elif active_option and stripped and indent > option_indent:
                chunks.append(stripped)
            elif not stripped:
                flush_option()

        flush_option()
        if current_req:
            reqs.append(current_req)

    return reqs


def pct(part: int, total: int) -> str:
    return f"{(part / total * 100):.1f}%" if total else "0.0%"


def main() -> None:
    reqs = parse_requirements(DOCS_DIR.resolve())
    total = len(reqs)

    by_level = defaultdict(list)
    for r in reqs:
        by_level[r["level"]].append(r)

    satisfied = [r for r in reqs if r["satisfied_by"]]
    verified = [r for r in reqs if r["verified_by"]]
    fully_covered = [r for r in reqs if r["satisfied_by"] and r["verified_by"]]

    print("==========================================")
    print("      REQUIREMENTS COVERAGE SUMMARY       ")
    print("==========================================")
    print(f"Total Requirements : {total}")
    print(
        f"Satisfied (IMPL)   : {len(satisfied)}/{total} ({pct(len(satisfied), total)})"
    )
    print(f"Verified  (TEST)   : {len(verified)}/{total} ({pct(len(verified), total)})")
    print(
        f"Full Coverage      : {len(fully_covered)}/{total} ({pct(len(fully_covered), total)})\n"
    )

    print("--- Breakdown by Level & Status ---")
    for level in sorted(by_level.keys()):
        group = by_level[level]
        status_counts = defaultdict(int)
        for r in group:
            status_counts[r["status"]] += 1
        sat_cnt = sum(1 for r in group if r["satisfied_by"])
        ver_cnt = sum(1 for r in group if r["verified_by"])
        status_str = ", ".join(f"{k}: {v}" for k, v in sorted(status_counts.items()))
        print(
            f"[{level}] Total: {len(group)} | Satisfied: {sat_cnt}/{len(group)} ({pct(sat_cnt, len(group))}) "
            f"| Verified: {ver_cnt}/{len(group)} ({pct(ver_cnt, len(group))}) | Statuses -> {status_str}"
        )

    print("\n--- Missing Satisfaction (:satisfied_by:) ---")
    for r in reqs:
        if not r["satisfied_by"]:
            print(f"  [NO IMPL] {r['id']} ({r['file']}): {r['title']}")

    print("\n--- Missing Verification (:verified_by:) ---")
    for r in reqs:
        if not r["verified_by"]:
            print(f"  [NO TEST] {r['id']} ({r['file']}): {r['title']}")


if __name__ == "__main__":
    main()
