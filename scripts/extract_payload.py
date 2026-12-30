#!/usr/bin/env python3
"""Ekstrak payload skrip JSON daripada repository_dispatch, workflow_dispatch, atau fail sampel."""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAMPLE_PATH = ROOT / "sample" / "demo-bm-spm.json"
OUT_PATH = ROOT / "build" / "input-script.json"


def build_fallback_from_title(tajuk: str, kategori: str, tema: str, suara: str) -> dict:
    tajuk_bersih = tajuk.strip() or "Tip Pantas Pembelajaran Cikgu MIA"
    return {
        "jobId": f"VID-MANUAL-{os.environ.get('GITHUB_RUN_ID', 'LOCAL')}",
        "tajuk": tajuk_bersih,
        "kategori": kategori or "BM_SPM",
        "temaWarna": tema or "indigo",
        "suara": suara or "ms-MY-OsmanNeural",
        "kadarSuara": "+6%",
        "jenama": "Cikgu MIA",
        "tandaAir": "MIA",
        "kapsyenTikTok": f"{tajuk_bersih} — Ringkasan pantas untuk ulang kaji! #CikguMIA #Pendidikan #BelajarDiTikTok",
        "adegan": [
            {
                "jenis": "HOOK",
                "lencana": "TIP PANTAS",
                "tajukSkrin": tajuk_bersih,
                "subteks": "Faham dalam masa kurang daripada 1 minit.",
                "suaraLatar": f"Jom fahami topik penting hari ini: {tajuk_bersih}.",
                "ikon": "⚡",
            },
            {
                "jenis": "POIN",
                "lencana": "ISI UTAMA",
                "tajukSkrin": "Perkara Penting Yang Perlu Diingat",
                "isi": [
                    "Fokus pada kata kunci utama soalan",
                    "Susun idea secara ringkas dan tepat",
                    "Semak ejaan baku mengikut DBP",
                ],
                "suaraLatar": "Ingat tiga perkara ini: fokus pada kata kunci soalan, susun idea dengan tepat, dan semak ejaan baku mengikut Kamus Dewan.",
                "ikon": "📌",
            },
            {
                "jenis": "CTA",
                "lencana": "TERUSKAN USAHA",
                "tajukSkrin": "Simpan & Kongsi Video Ini!",
                "subteks": "Ikuti Cikgu MIA untuk nota ringkas & permainan pembelajaran.",
                "suaraLatar": "Simpan video ini untuk rujukan pantas. Ikuti Cikgu Mia untuk lebih banyak ilmu menarik!",
                "ikon": "🚀",
            },
        ],
    }


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload_obj = None

    event_path = os.environ.get("GITHUB_EVENT_PATH", "").strip()
    event_name = os.environ.get("GITHUB_EVENT_NAME", "").strip()

    if event_name == "repository_dispatch" and event_path and Path(event_path).is_file():
        event_data = json.loads(Path(event_path).read_text(encoding="utf-8"))
        cp = event_data.get("client_payload") or {}
        raw_script = cp.get("script_json")
        if isinstance(raw_script, dict):
            payload_obj = raw_script
        elif isinstance(raw_script, str) and raw_script.strip():
            payload_obj = json.loads(raw_script)
        if payload_obj is not None and cp.get("job_id") and not payload_obj.get("jobId"):
            payload_obj["jobId"] = str(cp["job_id"])

    if payload_obj is None:
        env_script = os.environ.get("INPUT_SCRIPT_JSON", "").strip()
        if env_script:
            payload_obj = json.loads(env_script)

    sumber_pdf_url = os.environ.get("INPUT_SUMBER_PDF_URL", "").strip()

    if payload_obj is None:
        tajuk = os.environ.get("INPUT_TAJUK", "").strip()
        if sumber_pdf_url:
            tajuk_bersih = tajuk or "Ringkasan Slaid Visual Cikgu MIA"
            payload_obj = {
                "jobId": f"VID-SLAID-{os.environ.get('GITHUB_RUN_ID', 'LOCAL')}",
                "tajuk": tajuk_bersih,
                "kategori": os.environ.get("INPUT_KATEGORI", "BM_SPM").strip() or "BM_SPM",
                "temaWarna": os.environ.get("INPUT_TEMA_WARNA", "indigo").strip() or "indigo",
                "suara": os.environ.get("INPUT_SUARA", "ms-MY-OsmanNeural").strip() or "ms-MY-OsmanNeural",
                "kadarSuara": "+6%",
                "jenama": "Cikgu MIA",
                "tandaAir": "MIA",
                "sumberPdfUrl": sumber_pdf_url,
                "kapsyenTikTok": f"{tajuk_bersih} — Nota visual pantas! #CikguMIA #Pendidikan #BelajarDiTikTok",
                "adegan": [
                    {
                        "jenis": "GRAFIK",
                        "lencana": "SLAID 1",
                        "tajukSkrin": tajuk_bersih,
                        "subteks": "Gambaran keseluruhan topik penting.",
                        "suaraLatar": f"Jom kita lihat ringkasan visual bagi topik {tajuk_bersih}.",
                        "halamanPdf": 1,
                        "ikon": "📽️",
                    },
                    {
                        "jenis": "GRAFIK",
                        "lencana": "SLAID 2",
                        "tajukSkrin": "Konsep & Isi Utama",
                        "subteks": "Fahami poin teras daripada slaid.",
                        "suaraLatar": "Perhatikan isi utama pada paparan ini supaya mudah diingat ketika ulang kaji.",
                        "halamanPdf": 2,
                        "ikon": "✨",
                    },
                    {
                        "jenis": "GRAFIK",
                        "lencana": "SLAID 3",
                        "tajukSkrin": "Huraian & Contoh",
                        "subteks": "Aplikasi pantas dalam pembelajaran.",
                        "suaraLatar": "Seterusnya, lihat contoh dan huraian ringkas yang membantu pemahaman lebih mendalam.",
                        "halamanPdf": 3,
                        "ikon": "📌",
                    },
                    {
                        "jenis": "CTA",
                        "lencana": "TERUSKAN USAHA",
                        "tajukSkrin": "Simpan & Kongsi Video Ini!",
                        "subteks": "Ikuti Cikgu MIA untuk nota visual & slaid interaktif.",
                        "suaraLatar": "Simpan video ini untuk rujukan pantas dan kongsikan bersama rakan!",
                        "ikon": "🚀",
                    },
                ],
            }
        elif tajuk:
            payload_obj = build_fallback_from_title(
                tajuk=tajuk,
                kategori=os.environ.get("INPUT_KATEGORI", "BM_SPM").strip(),
                tema=os.environ.get("INPUT_TEMA_WARNA", "indigo").strip(),
                suara=os.environ.get("INPUT_SUARA", "ms-MY-OsmanNeural").strip(),
            )

    if payload_obj is None:
        payload_obj = json.loads(SAMPLE_PATH.read_text(encoding="utf-8"))

    if sumber_pdf_url and not payload_obj.get("sumberPdfUrl"):
        payload_obj["sumberPdfUrl"] = sumber_pdf_url

    # Pastikan medan asas wujud
    payload_obj.setdefault("jobId", f"VID-{os.environ.get('GITHUB_RUN_ID', 'LOCAL')}")
    payload_obj.setdefault("kategori", "BM_SPM")
    payload_obj.setdefault("temaWarna", "indigo")
    payload_obj.setdefault("suara", "ms-MY-OsmanNeural")
    payload_obj.setdefault("kadarSuara", "+6%")
    payload_obj.setdefault("jenama", "Cikgu MIA")
    payload_obj.setdefault("tandaAir", "MIA")

    if not payload_obj.get("adegan"):
        print("Ralat: Tiada senarai 'adegan' dalam skrip JSON.", file=sys.stderr)
        sys.exit(1)

    OUT_PATH.write_text(json.dumps(payload_obj, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Skrip berjaya diekstrak ke {OUT_PATH} (jobId={payload_obj['jobId']}, adegan={len(payload_obj['adegan'])})")


if __name__ == "__main__":
    main()
