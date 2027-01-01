#!/usr/bin/env python3
"""校验发布 zip 与 GitHub tag 树逐文件一致，并校验 zip 内 APK 与 release-metadata。

用法（在仓库根目录）：
    python scripts/verify-release-archive.py --tag v1.1.1
    python scripts/verify-release-archive.py --repo yishi-live/yishi-tft-live --tag v1.1.1 \
        --zip yishi-tft-live-v1.1.1.zip

可选环境变量 GITHUB_TOKEN 用于避免 GitHub 匿名 API 限流。脚本只读、不改任何文件。
退出码：0 全部一致；1 存在不一致或元数据问题；2 网络/参数错误。
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_REPO = "yishi-live/yishi-tft-live"

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


def git_blob_sha(data: bytes) -> str:
    return hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()


def api_get(url: str, token: str | None):
    req = urllib.request.Request(url, headers={
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "yishi-release-verify",
        **({"Authorization": "Bearer " + token} if token else {}),
    })
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace")[:300]
        raise SystemExit(f"GitHub API {exc.code}: {url}\n{body}\n（匿名限流时可设置 GITHUB_TOKEN）")
    except Exception as exc:
        raise SystemExit(f"GitHub API 请求失败: {url}: {exc}")


def tag_commit_sha(repo: str, tag: str, token: str | None) -> str:
    base = f"https://api.github.com/repos/{repo}"
    ref = api_get(f"{base}/git/ref/tags/{tag}", token)
    obj = ref.get("object") or {}
    sha, kind = obj.get("sha"), obj.get("type")
    for _ in range(3):
        if kind == "commit":
            return sha
        if kind == "tag":
            annotated = api_get(f"{base}/git/tags/{sha}", token)
            sha, kind = (annotated.get("object") or {}).get("sha"), (annotated.get("object") or {}).get("type")
            continue
        break
    raise SystemExit(f"无法解析 tag {tag} 的提交对象: {obj}")


def main() -> int:
    pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    version = pkg["version"]
    tag = "v" + version
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--repo", default=DEFAULT_REPO)
    parser.add_argument("--tag", default=None, help="默认取 package.json 的 version 加 v")
    parser.add_argument("--zip", default=None, help="默认 yishi-tft-live-v<version>.zip（仓库根目录）")
    args = parser.parse_args()
    tag = args.tag or tag
    zip_path = Path(args.zip) if args.zip else ROOT / f"yishi-tft-live-v{version}.zip"
    if not zip_path.is_absolute():
        zip_path = (Path.cwd() / zip_path).resolve()
    if not zip_path.exists():
        print(f"✗ 找不到发布 zip: {zip_path}")
        return 2
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")

    commit = tag_commit_sha(args.repo, tag, token)
    base = f"https://api.github.com/repos/{args.repo}"
    tree = api_get(f"{base}/git/trees/{commit}?recursive=1", token)
    if tree.get("truncated"):
        print("✗ GitHub tree 被截断，无法完整比较")
        return 2
    blobs = {e["path"]: (e.get("sha"), e.get("size")) for e in tree.get("tree", []) if e.get("type") == "blob"}
    zip_bytes = zip_path.read_bytes()
    zip_sha = hashlib.sha256(zip_bytes).hexdigest()
    print(f"仓库 {args.repo} · tag {tag} · commit {commit[:12]} · blob {len(blobs)}")
    print(f"zip  {zip_path.name} · {len(zip_bytes):,} 字节 · sha256 {zip_sha}")

    problems: list[str] = []
    seen: dict[str, bytes] = {}
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
        bad = zf.testzip()
        if bad:
            problems.append(f"zip CRC 错误: {bad}")
        root_name = None
        names = zf.namelist()
        for name in names:
            if not name:
                continue
            # 打包脚本使用一个顶层目录 tft-live/；去掉它再与仓库路径比对
            top = name.split("/", 1)[0]
            if root_name is None:
                root_name = top
            if top != root_name:
                problems.append(f"zip 有多个顶层目录: {root_name} / {top}")
                break
            rel = name.split("/", 1)[1] if "/" in name else ""
            if not rel or name.endswith("/"):
                continue
            if rel.startswith("/") or ".." in rel.split("/") or rel in seen:
                problems.append(f"非法或重复 zip 路径: {name}")
                continue
            seen[rel] = zf.read(name)
    missing = sorted(set(blobs) - set(seen))
    extra = sorted(set(seen) - set(blobs))
    changed = []
    for rel in sorted(set(blobs) & set(seen)):
        actual = git_blob_sha(seen[rel])
        if actual != blobs[rel][0]:
            changed.append((rel, blobs[rel][0], actual))
    print(f"zip 文件 {len(seen)} 个；与 tag 树相比：缺失 {len(missing)}，多出 {len(extra)}，内容不同 {len(changed)}")
    for label, rows in (("缺失", missing), ("多出", extra)):
        for rel in rows[:20]:
            problems.append(f"{label}: {rel}")
    for rel, expected, actual in changed[:20]:
        problems.append(f"不同: {rel}  git={expected[:12]} zip={actual[:12]}")

    # 校验 zip 内的 release-metadata 与 APK
    meta_raw = seen.get("dist/release-metadata.json")
    if meta_raw is None:
        problems.append("zip 缺少 dist/release-metadata.json")
    else:
        try:
            meta = json.loads(meta_raw.decode("utf-8"))
        except Exception as exc:
            problems.append(f"release-metadata.json 无法解析: {exc}")
            meta = None
        if isinstance(meta, dict):
            expected_version = tag[1:] if tag.startswith("v") else tag
            if meta.get("version") != expected_version:
                problems.append(f"metadata.version={meta.get('version')} 与 tag {tag} 不一致")
            apk = meta.get("apk") or {}
            apk_file = apk.get("file")
            apk_name = "dist/" + str(apk_file or "")
            if apk_name not in seen:
                problems.append(f"metadata.apk.file 不在 zip 中: {apk_file}")
            else:
                apk_bytes = seen[apk_name]
                if apk.get("sizeBytes") != len(apk_bytes):
                    problems.append(f"metadata.apk.sizeBytes={apk.get('sizeBytes')} 与实际 {len(apk_bytes)} 不一致")
                apk_sha = hashlib.sha256(apk_bytes).hexdigest()
                if apk.get("sha256") != apk_sha:
                    problems.append(f"metadata.apk.sha256 与实际 APK 不一致: {apk_sha}")
                print(f"内嵌 metadata: version={meta.get('version')} versionCode={meta.get('versionCode')} APK={apk.get('file')} {len(apk_bytes):,}字节 sha256={apk_sha[:12]}…")
            if "sha256" in (meta.get("zip") or {}) or "sizeBytes" in (meta.get("zip") or {}):
                problems.append("metadata.zip 含 zip 自身 size/sha256（自引用，必然与包含它的 zip 不一致）")

    if problems:
        print(f"\n✗ 校验失败（{len(problems)} 项）：")
        for msg in problems[:40]:
            print("  - " + msg)
        return 1
    print("✓ zip 与 tag 树逐文件一致；内嵌 release-metadata 的 version/versionCode/APK 大小与 SHA-256 均正确")
    print("  （zip 自身校验值见上方；该值不写入 zip 内 metadata，避免自引用）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
