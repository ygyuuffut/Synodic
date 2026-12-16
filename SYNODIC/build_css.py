#!/usr/bin/env python3
"""Assemble ordered, byte-preserved MOONSHINE CSS for the existing injector."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath

LAYOUT_TARGET = "runtime-layout"
LAYOUT_MODULE = "moonshine/moonshine.view.layout.cjs"
LAYOUT_TOKEN = "/* SYNODIC-CSS:runtime-layout */"


def _relative(name: str, suffix: str | None = None) -> str:
    path = PurePosixPath(name)
    if (not name or path.is_absolute() or "\\" in name or ":" in name
            or any(part in ("", ".", "..") for part in name.split("/"))
            or suffix and path.suffix != suffix):
        raise ValueError("Unsafe CSS path: " + name)
    return name


def css_sources(root: Path, manifest: dict | None = None) -> dict[str, list[str]]:
    """Return injection targets and their ordered canonical source fragments."""
    manifest = manifest or json.loads((root / "modules.json").read_text())
    order = manifest["css"]["order"]
    if manifest["css"].get("layoutModule") != LAYOUT_MODULE:
        raise ValueError("Unsupported runtime layout module")
    if order != "css/css-order.txt":
        raise ValueError("Unsupported CSS order manifest: " + order)
    css_root = root / "css"
    if css_root.is_symlink() or (root / order).is_symlink():
        raise ValueError("CSS source root/order must not be symlinks")
    groups: dict[str, list[str]] = {}
    seen: set[str] = set()
    target = None
    for line_no, raw in enumerate((root / order).read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("[") and line.endswith("]"):
            target = line[1:-1]
            if target != LAYOUT_TARGET:
                _relative(target, ".css")
            if target in groups:
                raise ValueError("Duplicate CSS target: " + target)
            groups[target] = []
            continue
        if target is None:
            raise ValueError(f"{order}:{line_no}: fragment without target")
        _relative(line, ".css")
        source = css_root / line
        if (source.is_symlink() or not source.is_file()
                or not source.resolve().is_relative_to(root.resolve() / "css")):
            raise ValueError("Missing/unsafe CSS source: " + line)
        if line in seen:
            raise ValueError("Duplicate CSS source: " + line)
        seen.add(line)
        groups[target].append("css/" + line)
    expected = [manifest["bootstrap"]["style"], *manifest["styles"], LAYOUT_TARGET]
    if list(groups) != expected:
        raise ValueError("CSS target order differs from bootstrap / modules.json / runtime-layout")
    if any(not paths for paths in groups.values()):
        raise ValueError("Empty CSS target")
    actual = {p.relative_to(css_root).as_posix() for p in css_root.rglob("*.css")}
    if actual != seen:
        raise ValueError("Unlisted CSS sources: " + ", ".join(sorted(actual - seen)))
    return groups


def _balanced(text: str, name: str) -> None:
    """Catch broken fragment boundaries; browser CSSOM remains the syntax oracle."""
    stack: list[str] = []
    quote = None
    index = 0
    while index < len(text):
        char = text[index]
        if quote:
            if char == "\\":
                index += 2
                continue
            if char == quote:
                quote = None
        elif text.startswith("/*", index):
            end = text.find("*/", index + 2)
            if end < 0:
                raise ValueError("Unclosed CSS comment: " + name)
            index = end + 2
            continue
        elif char in ("'", '"'):
            quote = char
        elif char == "\\":
            index += 2
            continue
        elif char in "{([":
            stack.append(char)
        elif char in "})]":
            if not stack or stack.pop() != {"}": "{", ")": "(", "]": "["}[char]:
                raise ValueError("Unbalanced CSS fragment: " + name)
        index += 1
    if stack or quote:
        raise ValueError("Unclosed CSS fragment: " + name)


def assemble_css(root: Path, manifest: dict | None = None) -> dict[str, str]:
    result = {}
    for target, sources in css_sources(root, manifest).items():
        chunks = []
        for name in sources:
            data = (root / name).read_bytes().decode("utf-8")
            _balanced(data, name)
            chunks.append(data)
        result[target] = "".join(chunks)
    layout = result[LAYOUT_TARGET]
    if "`" in layout or "${" in layout or "</script" in layout.lower():
        raise ValueError("Runtime layout CSS is unsafe in its existing template literal")
    return result


def compile_layout(code: str, styles: dict[str, str]) -> str:
    if code.count(LAYOUT_TOKEN) != 1:
        raise ValueError("Runtime layout module must contain exactly one CSS build token")
    return code.replace(LAYOUT_TOKEN, styles[LAYOUT_TARGET])


def build(root: Path, output: Path) -> dict:
    """Write review artifacts only; injection compiles directly from sources."""
    root = root.resolve()
    output = output.resolve()
    if not output.is_relative_to(root / "builds"):
        raise ValueError("CSS review output must stay under SYNODIC/builds/")
    groups, compiled = css_sources(root), assemble_css(root)
    report = {"schema": 1, "order": "css/css-order.txt", "outputs": []}
    pending = []
    for target, text in compiled.items():
        relative = "runtime-layout.css" if target == LAYOUT_TARGET else target
        path = output / relative
        data = text.encode("utf-8")
        pending.append((path, data))
        report["outputs"].append({"target": target, "file": relative, "bytes": len(data),
                                  "sha256": hashlib.sha256(data).hexdigest(), "sources": groups[target]})
    pending.append((output / LAYOUT_MODULE, compile_layout((root / LAYOUT_MODULE).read_text(), compiled).encode("utf-8")))
    pending.append((output / "css-build.json", (json.dumps(report, indent=2) + "\n").encode("utf-8")))
    # Validate every source before writing any output; never write canonical CSS.
    for path, data in pending:
        if path.is_symlink() or not path.resolve().is_relative_to(output):
            raise ValueError("Unsafe CSS output: " + str(path))
    for path, data in pending:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return report


def main() -> int:
    root = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="validate canonical sources without writing")
    parser.add_argument("--output", type=Path, default=root / "builds/css")
    args = parser.parse_args()
    try:
        if args.check:
            values = assemble_css(root)
            print(f"PASS {len(values)} ordered CSS targets; {sum(len(s.encode('utf-8')) for s in values.values())} bytes")
        else:
            result = build(root, args.output)
            print(f"Built {len(result['outputs'])} CSS targets in {args.output.resolve()}")
    except (OSError, ValueError, KeyError) as error:
        parser.exit(1, f"CSS assembly failed: {error}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
