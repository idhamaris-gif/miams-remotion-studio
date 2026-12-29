#!/usr/bin/env python3
"""Jana audio suara latar BM (Edge TTS), sarikata berdetik (WordBoundary), muzik latar WAV, dan resolved-props.json."""

from __future__ import annotations

import asyncio
import json
import math
import shutil
import struct
import sys
import wave
from pathlib import Path

FPS = 30
PADDING_START_FRAMES = 6
PADDING_END_FRAMES = 14
WORDS_PER_CHUNK = 3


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

    # Jana muzik latar
    bgm_path = audio_dir / "bgm.wav"
    generate_ambient_bgm(bgm_path, duration_sec=12.0)

    voice = str(data.get("suara") or "ms-MY-OsmanNeural")
    rate = str(data.get("kadarSuara") or "+6%")
    adegan_list = data.get("adegan") or []

    resolved_scenes = []
    total_frames = 0
    tts_modes = set()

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
        if str(sc.get("jenis", "")).upper() == "KUIZ":
            sc_resolved["revealFrame"] = int(round(scene_frames * 0.56))

        resolved_scenes.append(sc_resolved)
        total_frames += scene_frames
        print(
            f"Adegan {idx + 1}/{len(adegan_list)} [{sc.get('jenis')}] "
            f"mode={mode}, dur={dur_sec:.2f}s ({scene_frames} frames), chunks={len(captions)}"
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
