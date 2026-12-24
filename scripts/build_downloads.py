#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني downloads.json من عدّاد تحميلات GitHub releases لريبو كينج التكنولوجيا.

بيتحسب عدد تحميلات كل نسخة من الـAPK assets بس (مش ملفات المكتبات أو الأصوات).
بيشتغل من غير أي مفتاح، ولو فيه GITHUB_TOKEN في البيئة بيستخدمه عشان حد الـrate limit.
"""
import json
import os
import urllib.request
from datetime import datetime, timezone

REPO = "Ahmouuuy/kingoftechnology"

# (المفتاح في downloads.json, بادئة الوسم)
APPS = [
    ("nexusagent", "nexusagent-"),
    ("noor-quran", "noor-quran-"),
    ("share-flash", "share-flash-"),
    ("baseera", "baseera-"),
]

# وسوم مش تطبيقات (مكتبات بناء، ملفات موديلات)
SKIP_TAGS = {"baseera-libs"}


def fetch_releases():
    releases = []
    page = 1
    while True:
        url = "https://api.github.com/repos/%s/releases?per_page=100&page=%d" % (REPO, page)
        req = urllib.request.Request(url, headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "king-technology-downloads",
        })
        token = os.environ.get("GITHUB_TOKEN")
        if token:
            req.add_header("Authorization", "Bearer " + token)
        with urllib.request.urlopen(req, timeout=30) as resp:
            batch = json.load(resp)
        if not batch:
            break
        releases.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return releases


def build():
    apps = {key: {"total": 0, "versions": []} for key, _ in APPS}

    for rel in fetch_releases():
        tag = rel.get("tag_name") or ""
        if not tag or tag in SKIP_TAGS:
            continue
        for key, prefix in APPS:
            if not tag.startswith(prefix):
                continue
            apk_downloads = sum(
                asset.get("download_count", 0)
                for asset in rel.get("assets", [])
                if asset.get("name", "").lower().endswith(".apk")
            )
            apps[key]["versions"].append({"tag": tag, "downloads": apk_downloads})
            apps[key]["total"] += apk_downloads
            break

    for key in apps:
        apps[key]["versions"].sort(key=lambda v: v["tag"], reverse=True)

    return {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "note": "عدد مرات تحميل الـAPK من صفحات الـreleases على جيتهاب. مش عدد أشخاص، ومش بيشمل لينكات درايف.",
        "source": "https://github.com/%s/releases" % REPO,
        "apps": apps,
    }


def main():
    data = build()
    with open("downloads.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("downloads.json:", ", ".join(
        "%s=%d" % (k, v["total"]) for k, v in data["apps"].items()
    ))


if __name__ == "__main__":
    main()
