#!/usr/bin/env python3
"""Hantar video MP4 siap ke Telegram Bot API dan maklumkan callback kepada MIAMS Web App."""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from urllib.parse import urlencode

import requests

ROOT = Path(__file__).resolve().parent.parent
VIDEO_PATH = ROOT / "out" / "video.mp4"
THUMB_PATH = ROOT / "out" / "thumb.jpg"
PROPS_PATH = ROOT / "build" / "resolved-props.json"


def build_run_url() -> str:
    server = os.environ.get("GITHUB_SERVER_URL", "https://github.com").rstrip("/")
    repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    run_id = os.environ.get("GITHUB_RUN_ID", "").strip()
    if repo and run_id:
        return f"{server}/{repo}/actions/runs/{run_id}"
    return ""


def send_telegram_text(bot_token: str, chat_id: str, text: str) -> None:
    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    try:
        resp = requests.post(
            url,
            json={"chat_id": chat_id, "text": text[:3900], "parse_mode": "Markdown"},
            timeout=30,
        )
        if resp.status_code != 200:
            requests.post(
                url,
                json={"chat_id": chat_id, "text": text.replace("*", "").replace("_", "").replace("`", "")[:3900]},
                timeout=30,
            )
    except Exception as exc:
        print(f"Amaran: gagal hantar mesej Telegram ({type(exc).__name__})", file=sys.stderr)


def send_callback_miams(payload: dict) -> None:
    webapp_url = os.environ.get("MIAMS_WEBAPP_URL", "").strip()
    secret = os.environ.get("MIAMS_WEBHOOK_SECRET", "").strip()
    if not webapp_url:
        print("MIAMS_WEBAPP_URL belum ditetapkan — callback dilangkau.")
        return
    target = webapp_url
    if secret:
        sep = "&" if "?" in target else "?"
        target = f"{target}{sep}{urlencode({'secret': secret})}"
    try:
        resp = requests.post(target, json=payload, timeout=30, allow_redirects=True)
        print(f"Callback MIAMS dihantar (HTTP {resp.status_code}).")
    except Exception as exc:
        print(f"Amaran: callback MIAMS gagal ({type(exc).__name__})", file=sys.stderr)


def main() -> None:
    notify_failure = "--notify-failure" in sys.argv
    bot_token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    run_url = build_run_url()

    meta = {}
    if PROPS_PATH.is_file():
        try:
            meta = json.loads(PROPS_PATH.read_text(encoding="utf-8"))
        except Exception:
            meta = {}
    elif (ROOT / "build" / "input-script.json").is_file():
        try:
            meta = json.loads((ROOT / "build" / "input-script.json").read_text(encoding="utf-8"))
        except Exception:
            meta = {}

    job_id = str(meta.get("jobId") or "")
    tajuk = str(meta.get("tajuk") or "Video Pendidikan MIAMS")
    kategori = str(meta.get("kategori") or "BM_SPM")
    kapsyen = str(meta.get("kapsyenTikTok") or "")
    durasi_saat = round(float(meta.get("totalDurationInFrames") or 0) / 30.0, 1)

    if notify_failure:
        if bot_token and chat_id:
            msg = (
                f"⚠️ *MIAMS Video Remotion Gagal Render*\n"
                f"• Job ID: `{job_id or '-'}`\n"
                f"• Tajuk: *{tajuk}*\n"
                + (f"🔗 Log GitHub Actions: {run_url}" if run_url else "")
            )
            send_telegram_text(bot_token, chat_id, msg)
        send_callback_miams(
            {
                "miams_callback": "REMOTION_FAILED",
                "jobId": job_id,
                "tajuk": tajuk,
                "kategori": kategori,
                "status": "GAGAL",
                "runUrl": run_url,
            }
        )
        return

    if not VIDEO_PATH.is_file():
        print("Ralat: out/video.mp4 tidak ditemui.", file=sys.stderr)
        sys.exit(1)

    tg_file_id = ""
    if bot_token and chat_id:
        caption = f"🎬 *{tajuk}*\n"
        if job_id:
            caption += f"🆔 `{job_id}` | ⏱️ {durasi_saat}s\n"
        if kapsyen:
            caption += f"\n📝 *Kapsyen TikTok:*\n{kapsyen}\n"
        if run_url:
            caption += f"\n🔗 Actions: {run_url}"
        caption = caption[:1020]

        url = f"https://api.telegram.org/bot{bot_token}/sendVideo"
        files = {}
        opened = []
        try:
            vf = open(VIDEO_PATH, "rb")
            opened.append(vf)
            files["video"] = ("miams-video.mp4", vf, "video/mp4")
            if THUMB_PATH.is_file():
                tf = open(THUMB_PATH, "rb")
                opened.append(tf)
                files["thumbnail"] = ("thumb.jpg", tf, "image/jpeg")

            resp = requests.post(
                url,
                data={
                    "chat_id": chat_id,
                    "caption": caption,
                    "parse_mode": "Markdown",
                    "width": "1080",
                    "height": "1920",
                    "supports_streaming": "true",
                },
                files=files,
                timeout=120,
            )
            if resp.status_code != 200:
                # Cuba semula tanpa parse_mode jika ada aksara Markdown istimewa
                vf.seek(0)
                if "thumbnail" in files:
                    files["thumbnail"][1].seek(0)
                resp = requests.post(
                    url,
                    data={
                        "chat_id": chat_id,
                        "caption": caption.replace("*", "").replace("_", "").replace("`", ""),
                        "width": "1080",
                        "height": "1920",
                        "supports_streaming": "true",
                    },
                    files=files,
                    timeout=120,
                )

            if resp.status_code == 200:
                data_tg = resp.json()
                video_obj = ((data_tg.get("result") or {}).get("video")) or {}
                tg_file_id = str(video_obj.get("file_id") or "")
                print(f"Video berjaya dihantar ke Telegram (HTTP 200, file_id_ada={bool(tg_file_id)}).")
            else:
                print(f"Amaran: Telegram sendVideo memulangkan HTTP {resp.status_code}.", file=sys.stderr)
        finally:
            for f in opened:
                f.close()
    else:
        print("TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID belum ditetapkan — penghantaran Telegram dilangkau.")

    send_callback_miams(
        {
            "miams_callback": "REMOTION_DONE",
            "jobId": job_id,
            "tajuk": tajuk,
            "kategori": kategori,
            "status": "SELESAI",
            "telegramFileId": tg_file_id,
            "runUrl": run_url,
            "durasiSaat": durasi_saat,
            "kapsyenTikTok": kapsyen,
        }
    )


if __name__ == "__main__":
    main()
