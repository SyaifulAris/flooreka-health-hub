#!/usr/bin/env python3
"""Bina klip suara Salikin untuk laman web.

Guna:
  python3 scripts/salikin-voice-build.py <folder-klip-asal>

Folder asal mengandungi fail <key>.mp3 (dijana dengan ElevenLabs, suara "Chris",
model eleven_multilingual_v2) – satu fail bagi setiap ayat yang disenaraikan oleh
`npx tsx scripts/salikin-voice-list.ts`. Skrip ini:

  1. membuang senyap di awal/akhir, menyeragamkan kekuatan bunyi dan
     mengekod semula ke MP3 mono 64 kbps -> public/audio/salikin/<key>.mp3
  2. mengira sampul bunyi (20 bingkai sesaat) untuk gerakan mulut:
     '0' = tutup, '1' = separuh, '2' = buka
  3. menulis src/components/layout/salikin-audio.ts

Jika ayat dalam salikin-tips.ts diubah, jalankan salikin-voice-list.ts untuk
melihat kunci baharu, jana klip baharu, kemudian jalankan skrip ini semula.
Ayat tanpa klip akan kembali menggunakan suara peranti secara automatik.
"""
import json
import math
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'public', 'audio', 'salikin')
MANIFEST = os.path.join(ROOT, 'src', 'components', 'layout', 'salikin-audio.ts')
FPS = 20
SR = 16000


def current_keys():
    out = subprocess.run(['npx', 'tsx', 'scripts/salikin-voice-list.ts'], cwd=ROOT,
                         check=True, capture_output=True, text=True).stdout
    return [x['key'] for x in json.loads(out)]


def encode(src, dst):
    trim = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,'
            'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,'
            'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', trim, '-ac', '1',
                    '-codec:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', dst], check=True)


def envelope(path):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR),
                          '-f', 's16le', '-'], check=True, capture_output=True).stdout
    n = len(pcm) // 2
    samples = memoryview(pcm).cast('h')
    win = SR // FPS
    rms = []
    for i in range(0, n, win):
        chunk = samples[i:i + win]
        if len(chunk) == 0:
            break
        rms.append(math.sqrt(sum(s * s for s in chunk) / len(chunk)))
    ref = sorted(rms)[int(len(rms) * 0.95)] if rms else 1
    ref = ref or 1
    frames = []
    for r in rms:
        v = r / ref
        frames.append('2' if v > 0.5 else '1' if v > 0.16 else '0')
    # buang kelipan satu bingkai supaya mulut tidak bergetar
    for i in range(1, len(frames) - 1):
        if frames[i - 1] == frames[i + 1] != frames[i]:
            frames[i] = frames[i - 1]
    return round(n / SR, 2), ''.join(frames)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src_dir = sys.argv[1]
    os.makedirs(OUT_DIR, exist_ok=True)
    keys = current_keys()
    manifest, missing = {}, []
    for key in keys:
        src = os.path.join(src_dir, f'{key}.mp3')
        if not os.path.exists(src):
            missing.append(key)
            continue
        dst = os.path.join(OUT_DIR, f'{key}.mp3')
        encode(src, dst)
        d, m = envelope(dst)
        manifest[key] = {'d': d, 'm': m}
    # buang klip lama yang tiada lagi dalam senarai
    for f in os.listdir(OUT_DIR):
        if f.endswith('.mp3') and f[:-4] not in manifest:
            os.remove(os.path.join(OUT_DIR, f))
    lines = ['/** Dijana oleh scripts/salikin-voice-build.py – jangan sunting dengan tangan.',
             ' *  d = tempoh (saat), m = sampul mulut 20 bingkai/saat (0 tutup, 1 separuh, 2 buka). */',
             'export const SALIKIN_AUDIO: Record<string, { d: number; m: string }> = {']
    for key, v in manifest.items():
        lines.append(f"  '{key}': {{ d: {v['d']}, m: '{v['m']}' }},")
    lines.append('};')
    open(MANIFEST, 'w').write('\n'.join(lines) + '\n')
    total = sum(os.path.getsize(os.path.join(OUT_DIR, f)) for f in os.listdir(OUT_DIR))
    print(f'{len(manifest)} klip, {total // 1024} KB, tiada klip: {missing or "-"}')


if __name__ == '__main__':
    main()
