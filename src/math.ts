import { VIDEO_CONFIG } from './config';

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function latLngToWorld(lat: number, lng: number, zoom: number) {
  const tileSize = 256;
  const scale = tileSize * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y =
    (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

export function makeProjector(
  centerLat: number,
  centerLng: number,
  zoom: number,
  width = VIDEO_CONFIG.width,
  height = VIDEO_CONFIG.height
) {
  const center = latLngToWorld(centerLat, centerLng, zoom);
  return (lat: number, lng: number) => {
    const pt = latLngToWorld(lat, lng, zoom);
    return {
      x: width / 2 + (pt.x - center.x),
      y: height / 2 + (pt.y - center.y),
    };
  };
}

export interface SrtBlock {
  index: number;
  startSec: number;
  endSec: number;
  triggerFrame: number; // 6 frames (0.2s) before spoken word
  text: string;
}

function parseSrtTime(timeStr: string): number {
  const [hms, ms] = timeStr.trim().split(',');
  const [h, m, s] = hms.split(':').map(Number);
  return h * 3600 + m * 60 + s + Number(ms || 0) / 1000;
}

export function parseMicroSrt(srtRaw: string): SrtBlock[] {
  const blocks = srtRaw.trim().split(/\r?\n\r?\n/);
  const parsed: SrtBlock[] = [];
  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    if (lines.length >= 3 && lines[1].includes('-->')) {
      const [startStr, endStr] = lines[1].split('-->');
      const startSec = parseSrtTime(startStr);
      const endSec = parseSrtTime(endStr);
      const rawStartFrame = Math.round(startSec * VIDEO_CONFIG.fps);
      parsed.push({
        index: Number(lines[0].trim()) || parsed.length + 1,
        startSec,
        endSec,
        triggerFrame: Math.max(0, rawStartFrame - VIDEO_CONFIG.preRollFrames),
        text: lines.slice(2).join(' ').trim(),
      });
    }
  }
  return parsed;
}
