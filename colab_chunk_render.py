import json
import math
import os
import subprocess

FPS = 30
CHUNK_SECONDS = 60
CHUNK_FRAMES = FPS * CHUNK_SECONDS  # 1800 frames per 1-minute chunk
TIMELINE_PATH = "public/data/timeline.json"
OUT_DIR = "render_chunks"
FINAL_OUT = "CrimeDoc_Final_Master.mp4"

os.makedirs(OUT_DIR, exist_ok=True)

with open(TIMELINE_PATH, "r", encoding="utf-8") as f:
    data = json.load(f)

max_end = max([s["endSec"] for s in data.get("scenes", [])] + [0])
total_sec = max(data.get("totalDurationSeconds", 0), max_end) + 2
total_frames = max(30, math.ceil(total_sec * FPS))

print(f"Total Duration: {total_sec}s | Total Frames: {total_frames}")

chunk_files = []
chunk_idx = 0

for start in range(0, total_frames, CHUNK_FRAMES):
    end = min(start + CHUNK_FRAMES - 1, total_frames - 1)
    chunk_path = os.path.join(OUT_DIR, f"chunk_{chunk_idx:03d}.mp4")
    chunk_files.append(chunk_path)

    if os.path.exists(chunk_path) and os.path.getsize(chunk_path) > 10000:
        print(f"[SKIP] Chunk {chunk_idx} already rendered: {chunk_path}")
    else:
        print(f"[RENDER] Chunk {chunk_idx}: frames {start}-{end}")
        cmd = [
            "npx", "remotion", "render", "CrimeDocMain", chunk_path,
            f"--frames={start}-{end}",
            "--concurrency=1",
            "--timeout=120000"
        ]
        subprocess.run(cmd, check=True)
    chunk_idx += 1

concat_list = os.path.join(OUT_DIR, "concat_list.txt")
with open(concat_list, "w", encoding="utf-8") as f:
    for cp in chunk_files:
        f.write(f"file '{os.path.abspath(cp)}'\n")

print("Concatenating chunks losslessly via FFmpeg...")
subprocess.run([
    "ffmpeg", "-y", "-f", "concat", "-safe", "0",
    "-i", concat_list, "-c", "copy", FINAL_OUT
], check=True)

print(f"SUCCESS! Final video saved as: {FINAL_OUT}")
