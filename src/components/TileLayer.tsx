import React from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { easeInOutCubic, latLngToWorld, makeProjector } from '../math';
import { THEME, VIDEO_CONFIG } from '../config';

export interface MapSpec {
  fromLat: number;
  fromLng: number;
  fromZoom: number;
  toLat: number;
  toLng: number;
  toZoom: number;
  tiltDeg?: number;
  rotateDeg?: number;
  pinLabel?: string;
  accentColor?: string;
  routePoints?: Array<{ lat: number; lng: number }>;
  characterCutout?: string;
}

export const TileLayer: React.FC<{ spec: MapSpec; durationFrames: number }> = ({
  spec,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const progress = easeInOutCubic(
    interpolate(frame, [0, Math.max(1, durationFrames - 6)], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const lat = spec.fromLat + (spec.toLat - spec.fromLat) * progress;
  const lng = spec.fromLng + (spec.toLng - spec.fromLng) * progress;
  const zoomFloat = spec.fromZoom + (spec.toZoom - spec.fromZoom) * progress;
  const z = Math.round(zoomFloat);
  const scaleFactor = Math.pow(2, zoomFloat - z);

  const tileSize = 256;
  const centerWorld = latLngToWorld(lat, lng, z);
  const centerTileX = Math.floor(centerWorld.x / tileSize);
  const centerTileY = Math.floor(centerWorld.y / tileSize);

  const cols = Math.ceil(VIDEO_CONFIG.width / tileSize / 2) + 2;
  const rows = Math.ceil(VIDEO_CONFIG.height / tileSize / 2) + 2;
  const maxTile = Math.pow(2, z);

  const tiles: Array<{ key: string; url: string; left: number; top: number }> = [];
  for (let dx = -cols; dx <= cols; dx++) {
    for (let dy = -rows; dy <= rows; dy++) {
      const tx = (((centerTileX + dx) % maxTile) + maxTile) % maxTile;
      const ty = centerTileY + dy;
      if (ty < 0 || ty >= maxTile) continue;
      tiles.push({
        key: `${z}-${tx}-${ty}`,
        url: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`,
        left: VIDEO_CONFIG.width / 2 + ((centerTileX + dx) * tileSize - centerWorld.x),
        top: VIDEO_CONFIG.height / 2 + ((centerTileY + dy) * tileSize - centerWorld.y),
      });
    }
  }

  const project = makeProjector(lat, lng, zoomFloat);
  const targetPt = project(spec.toLat, spec.toLng);
  const accent = spec.accentColor || THEME.hotRed;

  let routeD = '';
  if (spec.routePoints && spec.routePoints.length > 1) {
    routeD = spec.routePoints
      .map((p, i) => {
        const pt = project(p.lat, p.lng);
        return `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(' ');
  }
  const evolved = routeD
    ? evolvePath(interpolate(frame, [0, durationFrames * 0.85], [0, 1], { extrapolateRight: 'clamp' }), routeD)
    : null;

  const pulseRadius = 18 + ((frame % 30) / 30) * 55;
  const pulseOpacity = 1 - (frame % 30) / 30;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.charcoalBg, overflow: 'hidden' }}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `perspective(1200px) rotateX(${spec.tiltDeg ?? 22}deg) rotateZ(${spec.rotateDeg ?? -4}deg) scale(${scaleFactor * 1.18})`,
          transformOrigin: 'center center',
        }}
      >
        {tiles.map((t) => (
          <Img
            key={t.key}
            src={t.url}
            style={{
              position: 'absolute',
              left: t.left,
              top: t.top,
              width: tileSize,
              height: tileSize,
              filter: 'contrast(1.15) saturate(0.75) brightness(0.82)',
            }}
          />
        ))}
      </div>

      {/* Dark Vignette Spotlight */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at center, rgba(13,15,18,0.15) 35%, rgba(13,15,18,0.88) 100%)',
        }}
      />

      {/* SVG Route & Radar Pulse Layer */}
      <svg width={VIDEO_CONFIG.width} height={VIDEO_CONFIG.height} style={{ position: 'absolute' }}>
        {evolved && (
          <path
            d={routeD}
            fill="none"
            stroke={accent}
            strokeWidth={5}
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
            strokeLinecap="round"
          />
        )}
        <circle
          cx={targetPt.x}
          cy={targetPt.y}
          r={pulseRadius}
          fill="none"
          stroke={accent}
          strokeWidth={3}
          opacity={pulseOpacity}
        />
        <circle cx={targetPt.x} cy={targetPt.y} r={9} fill={accent} stroke="#FFF" strokeWidth={2.5} />
      </svg>

      {spec.pinLabel && (
        <div
          style={{
            position: 'absolute',
            left: targetPt.x + 18,
            top: targetPt.y - 22,
            backgroundColor: 'rgba(13,15,18,0.92)',
            borderLeft: `4px solid ${accent}`,
            color: THEME.offWhite,
            padding: '8px 16px',
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '0.04em',
            boxShadow: '0 8px 24px rgba(0,0,0,0.65)',
          }}
        >
          {spec.pinLabel}
        </div>
      )}
    </AbsoluteFill>
  );
};
