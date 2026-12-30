#!/usr/bin/env python3
"""Jana audio suara latar BM (Edge TTS), sarikata berdetik (WordBoundary), muzik latar WAV, dan resolved-props.json."""

from __future__ import annotations

import asyncio
import json
import math
import os
import re
import shutil
import struct
import sys
import tempfile
import wave
from pathlib import Path

FPS = 30
PADDING_START_FRAMES = 6
PADDING_END_FRAMES = 14
WORDS_PER_CHUNK = 3
MAX_PDF_PAGES = 10


def normalize_media_url(url: str) -> str:
    url = url.strip()
    m_slides = re.search(r"docs\.google\.com/presentation/d/([a-zA-Z0-9_-]+)", url)
    if m_slides and "/export/" not in url:
        return f"https://docs.google.com/presentation/d/{m_slides.group(1)}/export/pdf"
    m_drive = re.search(r"drive\.google\.com/file/d/([a-zA-Z0-9_-]+)", url)
    if m_drive:
        return f"https://drive.google.com/uc?export=download&id={m_drive.group(1)}"
    return url


def download_from_telegram(file_id: str, dest_dir: Path) -> tuple[Path | None, str]:
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token or not file_id:
        return None, ""
    try:
        import requests

        r = requests.get(
            f"https://api.telegram.org/bot{token}/getFile",
            params={"file_id": file_id},
            timeout=30,
        )
        r.raise_for_status()
        info = r.json()
        if not info.get("ok") or not info.get("result", {}).get("file_path"):
            return None, ""
        file_path = info["result"]["file_path"]
        ext = Path(file_path).suffix.lower() or ".bin"
        dl = requests.get(
            f"https://api.telegram.org/file/bot{token}/{file_path}",
            timeout=60,
        )
        dl.raise_for_status()
        out_path = dest_dir / f"source_tg{ext}"
        out_path.write_bytes(dl.content)
        ctype = dl.headers.get("Content-Type", "")
        return out_path, ctype
    except Exception as exc:
        print(f"  [Amaran muat turun Telegram gagal]: {type(exc).__name__}", file=sys.stderr)
        return None, ""


def download_from_url(url: str, dest_path: Path) -> tuple[Path | None, str]:
    try:
        import requests

        norm_url = normalize_media_url(url)
        session = requests.Session()
        r = session.get(norm_url, allow_redirects=True, timeout=60)
        r.raise_for_status()
        ctype = (r.headers.get("Content-Type") or "").lower()
        # Pengendalian halaman pengesahan muat turun Google Drive
        if "text/html" in ctype and "drive.google.com" in norm_url:
            m_tok = re.search(r"confirm=([0-9A-Za-z_]+)", r.text)
            if m_tok:
                sep = "&" if "?" in norm_url else "?"
                r = session.get(f"{norm_url}{sep}confirm={m_tok.group(1)}", allow_redirects=True, timeout=60)
                r.raise_for_status()
                ctype = (r.headers.get("Content-Type") or "").lower()
        if "text/html" in ctype and not r.content.startswith(b"%PDF"):
            print("  [Amaran]: URL memulangkan HTML (mungkin fail belum dikongsi awam).", file=sys.stderr)
            return None, ctype
        dest_path.write_bytes(r.content)
        return dest_path, ctype
    except Exception as exc:
        print(f"  [Amaran muat turun URL gagal]: {type(exc).__name__}: {exc}", file=sys.stderr)
        return None, ""


def probe_video_duration_sec(video_path: Path) -> float:
    """Ukur tempoh fail video MP4/MOV menggunakan ffprobe jika tersedia."""
    try:
        import subprocess

        res = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(video_path),
            ],
            capture_output=True,
            text=True,
            timeout=20,
            check=False,
        )
        val = float((res.stdout or "").strip())
        if val > 0.2:
            return val
    except Exception:
        pass
    return 5.0


def is_video_file(src_path: Path, mime_hint: str) -> bool:
    if not src_path or not src_path.exists():
        return False
    m = (mime_hint or "").lower()
    if m.startswith("video/"):
        return True
    if src_path.suffix.lower() in {".mp4", ".mov", ".m4v", ".webm", ".mkv"}:
        return True
    try:
        head = src_path.read_bytes()[:16]
        if b"ftyp" in head or head.startswith(b"\x1a\x45\xdf\xa3"):
            return True
    except OSError:
        pass
    return False


def ensure_mp4(src_path: Path, dest_mp4: Path) -> bool:
    """Salin atau tukar video kepada MP4 H.264 yang serasi dengan Remotion OffthreadVideo."""
    try:
        if src_path.suffix.lower() == ".mp4":
            shutil.copy2(src_path, dest_mp4)
            return True
        import subprocess

        res = subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(src_path),
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-an",
                "-movflags",
                "+faststart",
                str(dest_mp4),
            ],
            capture_output=True,
            timeout=120,
            check=False,
        )
        if res.returncode == 0 and dest_mp4.exists() and dest_mp4.stat().st_size > 1000:
            return True
        shutil.copy2(src_path, dest_mp4)
        return dest_mp4.exists()
    except Exception:
        try:
            shutil.copy2(src_path, dest_mp4)
            return dest_mp4.exists()
        except Exception:
            return False


def rasterize_source_to_media(src_path: Path, mime_hint: str, media_dir: Path) -> dict[int, str]:
    """Tukar fail PDF atau imej kepada PNG dalam public/media/page_<N>.png."""
    page_map: dict[int, str] = {}
    if not src_path or not src_path.exists():
        return page_map

    head = src_path.read_bytes()[:8]
    is_pdf = head.startswith(b"%PDF") or "pdf" in mime_hint.lower() or src_path.suffix.lower() == ".pdf"

    if is_pdf:
        try:
            import pypdfium2 as pdfium

            pdf = pdfium.PdfDocument(str(src_path))
            num_pages = min(len(pdf), MAX_PDF_PAGES)
            for p_idx in range(num_pages):
                page = pdf[p_idx]
                bitmap = page.render(scale=2.2)
                pil_img = bitmap.to_pil()
                out_name = f"page_{p_idx + 1}.png"
                pil_img.save(media_dir / out_name, format="PNG")
                page_map[p_idx + 1] = f"media/{out_name}"
                page.close()
            pdf.close()
            print(f"  [Media PDF]: {len(page_map)} halaman berjaya dijadikan grafik PNG.")
        except Exception as exc:
            print(f"  [Amaran rasterisasi PDF gagal]: {type(exc).__name__}: {exc}", file=sys.stderr)
    else:
        try:
            from PIL import Image

            with Image.open(src_path) as img:
                out_name = "page_1.png"
                img.convert("RGB").save(media_dir / out_name, format="PNG")
                page_map[1] = f"media/{out_name}"
                print("  [Media Imej]: Grafik imej berjaya disediakan (page_1.png).")
        except Exception as exc:
            print(f"  [Amaran penukaran imej gagal]: {type(exc).__name__}: {exc}", file=sys.stderr)

    return page_map


def prepare_visual_assets(data: dict, media_dir: Path) -> tuple[dict[int, str], dict | None]:
    if media_dir.exists():
        shutil.rmtree(media_dir)
    media_dir.mkdir(parents=True, exist_ok=True)

    sumber_tg = str(data.get("sumberTgFileId") or "").strip()
    sumber_pdf = str(data.get("sumberPdfUrl") or "").strip()
    sumber_mime = str(data.get("sumberMime") or "").strip()

    if not sumber_tg and not sumber_pdf:
        return {}, None

    with tempfile.TemporaryDirectory() as tmp_str:
        tmp_dir = Path(tmp_str)
        downloaded: Path | None = None
        detected_mime = sumber_mime

        if sumber_tg:
            downloaded, ctype = download_from_telegram(sumber_tg, tmp_dir)
            if ctype:
                detected_mime = detected_mime or ctype
        if downloaded is None and sumber_pdf:
            downloaded, ctype = download_from_url(sumber_pdf, tmp_dir / "source_url.bin")
            if ctype:
                detected_mime = detected_mime or ctype

        if downloaded is not None:
            if is_video_file(downloaded, detected_mime):
                out_mp4 = media_dir / "source_video.mp4"
                if ensure_mp4(downloaded, out_mp4):
                    dur_sec = probe_video_duration_sec(out_mp4)
                    dur_frames = max(30, int(round(dur_sec * FPS)))
                    print(f"  [Media Video]: Rakaman video MP4 disediakan ({dur_sec:.2f}s / {dur_frames} frames).")
                    return {}, {"file": "media/source_video.mp4", "durationFrames": dur_frames}
            return rasterize_source_to_media(downloaded, detected_mime, media_dir), None

    return {}, None


def chunk_words(words: list[tuple[str, int, int]], max_words: int = WORDS_PER_CHUNK) -> list[dict]:
    if not words:
        return []
    chunks = []
    grp: list[tuple[str, int, int]] = []
    for w in words:
        grp.append(w)
        tok = w[0].strip()
        ends_phrase = tok.endswith((".", "!", "?", ":", ";", ","))
        if len(grp) >= max_words or (ends_phrase and len(grp) >= 1):
            text = " ".join(x[0] for x in grp).strip()
            if text:
                start_f = max(0, grp[0][1])
                end_f = max(start_f + 6, grp[-1][2])
                chunks.append({"text": text, "startFrame": start_f, "endFrame": end_f})
            grp = []
    if grp:
        text = " ".join(x[0] for x in grp).strip()
        if text:
            start_f = max(0, grp[0][1])
            end_f = max(start_f + 6, grp[-1][2])
            chunks.append({"text": text, "startFrame": start_f, "endFrame": end_f})

    # Tutup jurang kecil antara frasa supaya sarikata kekal lancar di skrin
    for i in range(len(chunks) - 1):
        gap = chunks[i + 1]["startFrame"] - chunks[i]["endFrame"]
        if 0 < gap <= 18:
            chunks[i]["endFrame"] = chunks[i + 1]["startFrame"] - 1
    if chunks:
        chunks[0]["startFrame"] = min(chunks[0]["startFrame"], PADDING_START_FRAMES)
    return chunks


def even_word_timings(text: str, total_audio_frames: int) -> list[tuple[str, int, int]]:
    tokens = [t for t in text.strip().split() if t]
    if not tokens:
        return []
    usable = max(len(tokens) * 3, total_audio_frames)
    per_word = usable / len(tokens)
    result = []
    for i, tok in enumerate(tokens):
        sf = PADDING_START_FRAMES + int(round(i * per_word))
        ef = PADDING_START_FRAMES + int(round((i + 1) * per_word)) - 1
        result.append((tok, sf, max(sf + 2, ef)))
    return result


def get_mp3_duration_sec(mp3_path: Path) -> float:
    try:
        from mutagen.mp3 import MP3

        info = MP3(str(mp3_path)).info
        return float(info.length)
    except Exception:
        return 0.0


def write_silent_wav(wav_path: Path, duration_sec: float, sample_rate: int = 24000) -> None:
    num_frames = max(1, int(sample_rate * duration_sec))
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(b"\x00\x00" * num_frames)


def generate_ambient_bgm(bgm_path: Path, duration_sec: float = 12.0, sample_rate: int = 24000) -> None:
    """Jana gelung muzik latar instrumental lembut bebas hak cipta (tiada aset luaran)."""
    num_samples = int(duration_sec * sample_rate)
    # Kord lembut: Cmaj7 -> Am7 -> Fmaj7 -> G6 (3 saat setiap kord)
    chords = [
        (261.63, 329.63, 392.00, 493.88),
        (220.00, 261.63, 329.63, 392.00),
        (174.61, 220.00, 261.63, 329.63),
        (196.00, 246.94, 293.66, 329.63),
    ]
    seg_len = num_samples // len(chords)

    buf = bytearray(num_samples * 2)
    for i in range(num_samples):
        t = i / sample_rate
        chord_idx = min(len(chords) - 1, i // seg_len)
        local_pos = (i % seg_len) / seg_len
        # Envelope lancar pada setiap kord supaya tiada bunyi klik
        env = math.sin(local_pos * math.pi) ** 0.45
        freqs = chords[chord_idx]
        sig = 0.0
        for fi, f in enumerate(freqs):
            amp = 0.28 if fi == 0 else 0.16
            sig += amp * math.sin(2.0 * math.pi * f * t)
            # Harmonik halus
            sig += (amp * 0.15) * math.sin(2.0 * math.pi * (f * 2.0) * t)
        # Pulse lembut 100 BPM
        pulse = 0.78 + 0.22 * math.sin(2.0 * math.pi * (100.0 / 60.0) * t)
        val = max(-1.0, min(1.0, sig * env * pulse * 0.35))
        sample = int(val * 32767)
        struct.pack_into("<h", buf, i * 2, sample)

    with wave.open(str(bgm_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(bytes(buf))


async def synthesize_scene_edge_tts(
    text: str, voice: str, rate: str, out_mp3: Path
) -> tuple[bool, list[tuple[str, int, int]], str]:
    import edge_tts

    for attempt in range(1, 4):
        try:
            word_events: list[tuple[str, int, int]] = []
            try:
                communicate = edge_tts.Communicate(
                    text, voice, rate=rate, boundary="WordBoundary"
                )
            except TypeError:
                communicate = edge_tts.Communicate(text, voice, rate=rate)

            with open(out_mp3, "wb") as audio_file:
                async for chunk in communicate.stream():
                    ctype = chunk.get("type")
                    if ctype == "audio":
                        audio_file.write(chunk["data"])
                    elif ctype == "WordBoundary":
                        offset_sec = float(chunk.get("offset", 0)) / 10_000_000.0
                        dur_sec = float(chunk.get("duration", 0)) / 10_000_000.0
                        wtext = str(chunk.get("text", "")).strip()
                        if wtext:
                            sf = PADDING_START_FRAMES + int(round(offset_sec * FPS))
                            ef = PADDING_START_FRAMES + int(
                                round((offset_sec + max(dur_sec, 0.12)) * FPS)
                            )
                            word_events.append((wtext, sf, max(sf + 2, ef)))

            if out_mp3.exists() and out_mp3.stat().st_size > 200:
                return True, word_events, "edge-tts"
        except Exception as exc:
            print(
                f"  [TTS cubaan {attempt}/3 gagal]: {type(exc).__name__}: {exc}",
                file=sys.stderr,
            )
            if out_mp3.exists():
                try:
                    out_mp3.unlink()
                except OSError:
                    pass
            if attempt < 3:
                await asyncio.sleep(1.2 * attempt)

    return False, [], "fallback-silent"


async def process(input_json: Path, output_props: Path, audio_dir: Path) -> None:
    data = json.loads(input_json.read_text(encoding="utf-8"))

    if audio_dir.exists():
        shutil.rmtree(audio_dir)
    audio_dir.mkdir(parents=True, exist_ok=True)
    output_props.parent.mkdir(parents=True, exist_ok=True)

    # Sediakan aset grafik/video daripada Google Slides / PDF / Imej / Rakaman Skrin MP4
    media_dir = audio_dir.parent / "media"
    page_media_map, source_video_info = prepare_visual_assets(data, media_dir)

    # Jana muzik latar
    bgm_path = audio_dir / "bgm.wav"
    generate_ambient_bgm(bgm_path, duration_sec=12.0)

    voice = str(data.get("suara") or "ms-MY-OsmanNeural")
    rate = str(data.get("kadarSuara") or "+6%")
    adegan_list = data.get("adegan") or []

    resolved_scenes = []
    total_frames = 0
    tts_modes = set()
    grafik_seq = 0
    video_cursor_frame = 0

    for idx, sc in enumerate(adegan_list):
        narration = str(sc.get("suaraLatar") or sc.get("tajukSkrin") or "").strip()
        mp3_path = audio_dir / f"scene_{idx}.mp3"
        wav_path = audio_dir / f"scene_{idx}.wav"

        ok, word_events, mode = await synthesize_scene_edge_tts(narration, voice, rate, mp3_path)
        tts_modes.add(mode)

        if ok:
            audio_rel = f"audio/scene_{idx}.mp3"
            dur_sec = get_mp3_duration_sec(mp3_path)
            if dur_sec <= 0.2:
                dur_sec = max(3.0, len(narration.split()) / 2.5)
        else:
            dur_sec = max(3.5, len(narration.split()) / 2.5)
            write_silent_wav(wav_path, dur_sec)
            audio_rel = f"audio/scene_{idx}.wav"

        audio_frames = int(math.ceil(dur_sec * FPS))
        scene_frames = max(90, PADDING_START_FRAMES + audio_frames + PADDING_END_FRAMES)

        if not word_events:
            word_events = even_word_timings(narration, audio_frames)

        captions = chunk_words(word_events, max_words=WORDS_PER_CHUNK)
        sc_resolved = dict(sc)
        sc_resolved["durationInFrames"] = scene_frames
        sc_resolved["audioFile"] = audio_rel
        sc_resolved["captions"] = captions
        jenis_upper = str(sc.get("jenis", "")).upper()
        if jenis_upper == "KUIZ":
            sc_resolved["revealFrame"] = int(round(scene_frames * 0.56))

        # 1. Selesaikan klip video bergerak bagi adegan (Grok Video / MP4 Drive / Rakaman Skrin Telegram)
        scene_vid_url = str(sc.get("videoUrl") or "").strip()
        if scene_vid_url:
            raw_v = media_dir / f"raw_video_{idx}.bin"
            dl_vid, dl_ctype = download_from_url(scene_vid_url, raw_v)
            if dl_vid is not None and is_video_file(dl_vid, dl_ctype or "video/mp4"):
                out_mp4 = media_dir / f"scene_{idx}.mp4"
                if ensure_mp4(dl_vid, out_mp4):
                    clip_sec = probe_video_duration_sec(out_mp4)
                    sc_resolved["videoFile"] = f"media/scene_{idx}.mp4"
                    sc_resolved["videoDurationInFrames"] = max(30, int(round(clip_sec * FPS)))
            try:
                raw_v.unlink(missing_ok=True)
            except OSError:
                pass
        elif source_video_info:
            src_dur = max(30, int(source_video_info["durationFrames"]))
            sc_resolved["videoFile"] = source_video_info["file"]
            sc_resolved["videoStartFrame"] = int(video_cursor_frame % src_dur)
            sc_resolved["videoDurationInFrames"] = src_dur
            video_cursor_frame += scene_frames

        # 2. Selesaikan imej grafik bagi setiap adegan jika ada gambarUrl atau sumber PDF/Imej
        scene_img_url = str(sc.get("gambarUrl") or "").strip()
        if scene_img_url and not sc_resolved.get("videoFile"):
            raw_dl = media_dir / f"raw_scene_{idx}.bin"
            dl_img, _ = download_from_url(scene_img_url, raw_dl)
            if dl_img is not None:
                try:
                    from PIL import Image

                    out_png = media_dir / f"scene_{idx}.png"
                    with Image.open(dl_img) as pil_im:
                        rgb_im = pil_im.convert("RGB")
                        w_im, h_im = rgb_im.size
                        rgb_im.save(out_png, format="PNG")
                    sc_resolved["gambarFile"] = f"media/scene_{idx}.png"
                    sc_resolved["gambarWidth"] = w_im
                    sc_resolved["gambarHeight"] = h_im
                except Exception as exc_img:
                    print(f"  [Amaran imej adegan {idx + 1} tidak sah]: {type(exc_img).__name__}", file=sys.stderr)
                finally:
                    try:
                        raw_dl.unlink(missing_ok=True)
                    except OSError:
                        pass
        elif jenis_upper == "GRAFIK" and page_media_map and not sc_resolved.get("videoFile"):
            grafik_seq += 1
            req_page = int(sc.get("halamanPdf") or grafik_seq)
            max_page = max(page_media_map.keys())
            mapped_page = req_page if req_page in page_media_map else min(max(1, req_page), max_page)
            if mapped_page in page_media_map:
                sc_resolved["gambarFile"] = page_media_map[mapped_page]
                sc_resolved["halamanPdf"] = mapped_page
                try:
                    from PIL import Image

                    with Image.open(audio_dir.parent / page_media_map[mapped_page]) as p_im:
                        sc_resolved["gambarWidth"], sc_resolved["gambarHeight"] = p_im.size
                except Exception:
                    pass

        resolved_scenes.append(sc_resolved)
        total_frames += scene_frames
        print(
            f"Adegan {idx + 1}/{len(adegan_list)} [{sc.get('jenis')}] "
            f"mode={mode}, dur={dur_sec:.2f}s ({scene_frames} frames), chunks={len(captions)}, "
            f"video={sc_resolved.get('videoFile') or '-'}, gambar={sc_resolved.get('gambarFile') or '-'}"
        )

    out_data = dict(data)
    out_data["adegan"] = resolved_scenes
    out_data["totalDurationInFrames"] = max(90, total_frames)
    out_data["bgmFile"] = "audio/bgm.wav"

    output_props.write_text(json.dumps(out_data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Selesai: {output_props} | ttsMode={','.join(sorted(tts_modes))} | "
        f"totalDuration={total_frames / FPS:.2f}s ({total_frames} frames)"
    )


def main() -> None:
    if len(sys.argv) < 4:
        print("Penggunaan: prepare_video.py <input.json> <output_props.json> <audio_dir>", file=sys.stderr)
        sys.exit(1)
    asyncio.run(process(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])))


if __name__ == "__main__":
    main()
