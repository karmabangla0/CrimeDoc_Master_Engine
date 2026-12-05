import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/HindSiliguri';
import { THEME } from '../config';
import { latLngToTile } from '../math';

const { fontFamily } = loadFont();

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
}

export const TileLayer: React.FC<{
  spec: MapSpec;
  durationFrames: number;
}> = ({ spec, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationFrames - 10)], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const lat = interpolate(progress, [0, 1], [spec.fromLat, spec.toLat]);
  const lng = interpolate(progress, [0, 1], [spec.fromLng, spec.toLng]);
  const zoomFloat = interpolate(progress, [0, 1], [spec.fromZoom, spec.toZoom]);
  const baseZoom = Math.min(18, Math.max(2, Math.floor(zoomFloat)));
  const scaleFactor = Math.pow(2, zoomFloat - baseZoom);

  const { x: tileXFloat, y: tileYFloat } = latLngToTile(lat, lng, baseZoom);
  const centerTileX = Math.floor(tileXFloat);
  const centerTileY = Math.floor(tileYFloat);
  const offsetX = (tileXFloat - centerTileX) * 256;
  const offsetY = (tileYFloat - centerTileY) * 256;

  const tilt = interpolate(progress, [0, 1], [0, spec.tiltDeg ?? 22]);
  const rotate = interpolate(progress, [0, 1], [0, spec.rotateDeg ?? -4]);
  const pinPop = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 12 } });
  const accent = spec.accentColor || THEME.hotRed;

  const gridOffsets = [-2, -1, 0, 1, 2];
  const maxTile = Math.pow(2, baseZoom);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0A0E14',
        overflow: 'hidden',
        perspective: 1100,
        fontFamily,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 1280,
          height: 1280,
          transform: `translate(-50%, -50%) rotateX(${tilt}deg) rotateZ(${rotate}deg) scale(${(scaleFactor * 1.45).toFixed(4)})`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 640 - offsetX,
            top: 640 - offsetY,
          }}
        >
          {gridOffsets.map((dy) =>
            gridOffsets.map((dx) => {
              const tx = (((centerTileX + dx) % maxTile) + maxTile) % maxTile;
              const ty = centerTileY + dy;
              if (ty < 0 || ty >= maxTile) return null;

              const tileUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${baseZoom}/${ty}/${tx}`;

              return (
                <Img
                  key={`${baseZoom}-${tx}-${ty}`}
                  src={tileUrl}
                  style={{
                    position: 'absolute',
                    left: dx * 256,
                    top: dy * 256,
                    width: 256,
                    height: 256,
                    filter: 'contrast(1.12) saturate(0.82) brightness(0.88)',
                  }}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Dark Tactical Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at center, transparent 42%, rgba(8,10,14,0.78) 100%)',
        }}
      />

      {/* Target Location Pin & Bengali Label */}
      {spec.pinLabel && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -100%) scale(${pinPop})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(13, 15, 18, 0.94)',
              borderLeft: `6px solid ${accent}`,
              color: THEME.offWhite,
              padding: '10px 22px',
              fontSize: 30,
              fontWeight: 700,
              fontFamily,
              whiteSpace: 'nowrap',
              boxShadow: '0 12px 30px rgba(0,0,0,0.8)',
              marginBottom: 10,
            }}
          >
            {spec.pinLabel}
          </div>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              backgroundColor: accent,
              border: `4px solid ${THEME.offWhite}`,
              boxShadow: `0 0 24px ${accent}`,
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
