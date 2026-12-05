import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { noise2D } from '@remotion/noise';
import { loadFont } from '@remotion/google-fonts/HindSiliguri';
import { THEME } from '../config';

const { fontFamily } = loadFont();

export type MotionEffectType =
  | 'Marker_Highlighter_Sweep'
  | 'Redaction_Bar_Reveal'
  | 'Parallax_Cutout_PopIn'
  | 'Evidence_Spotlight'
  | 'Animated_Stat_Counter'
  | 'Calendar_3D_Flip';

export interface MotionSpec {
  type: MotionEffectType;
  label?: string;
  value?: number;
  suffix?: string;
  imageUrl?: string;
  color?: string;
  x?: number;
  y?: number;
  width?: number;
  month?: string;
  day?: string;
}

export const HandheldGrainWrapper: React.FC<{
  children: React.ReactNode;
  intensity?: number;
}> = ({ children, intensity = 6 }) => {
  const frame = useCurrentFrame();
  const dx = noise2D('cam-x', frame * 0.025, 0) * intensity;
  const dy = noise2D('cam-y', 0, frame * 0.025) * intensity;
  const grainOpacity = 0.045 + Math.abs(noise2D('grain', frame * 0.5, 1)) * 0.03;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily }}>
      <AbsoluteFill
        style={{
          transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(1.03)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {/* Subtle 35mm Film Grain Overlay */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: grainOpacity,
          backgroundImage:
            'repeating-radial-gradient(circle at 0 0, rgba(255,255,255,0.12) 0, rgba(0,0,0,0.15) 2px, transparent 4px)',
          mixBlendMode: 'overlay',
        }}
      />
    </AbsoluteFill>
  );
};

export const MotionGraphicsLayer: React.FC<{ spec?: MotionSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!spec) return null;

  const accent = spec.color || THEME.mustard;
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });

  if (spec.type === 'Marker_Highlighter_Sweep') {
    const sweep = interpolate(frame, [0, 14], [0, 100], { extrapolateRight: 'clamp' });
    return (
      <div
        style={{
          position: 'absolute',
          left: spec.x ?? 180,
          top: spec.y ?? 420,
          width: spec.width ?? 680,
          padding: '12px 24px',
          background: `linear-gradient(90deg, ${accent}E6 ${sweep}%, transparent ${sweep}%)`,
          color: THEME.inkBlack,
          fontFamily,
          fontSize: 40,
          fontWeight: 700,
          borderRadius: 4,
          boxShadow: '0 6px 20px rgba(0,0,0,0.45)',
        }}
      >
        {spec.label || 'গুরুত্বপূর্ণ প্রমাণ'}
      </div>
    );
  }

  if (spec.type === 'Redaction_Bar_Reveal') {
    const slide = interpolate(frame, [0, 16], [100, 0], { extrapolateRight: 'clamp' });
    return (
      <div
        style={{
          position: 'absolute',
          left: spec.x ?? 180,
          top: spec.y ?? 340,
          padding: '14px 28px',
          backgroundColor: THEME.offWhite,
          color: THEME.inkBlack,
          fontFamily,
          fontSize: 38,
          fontWeight: 700,
          overflow: 'hidden',
          boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        }}
      >
        {spec.label || 'গোপন নথি'}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: THEME.inkBlack,
            transform: `translateX(${100 - slide}%)`,
          }}
        />
      </div>
    );
  }

  if (spec.type === 'Parallax_Cutout_PopIn' && spec.imageUrl) {
    const scale = interpolate(pop, [0, 0.75, 1], [0, 1.06, 1]);
    return (
      <div
        style={{
          position: 'absolute',
          right: 110,
          bottom: 120,
          transform: `scale(${scale})`,
          filter: 'drop-shadow(0 20px 35px rgba(0,0,0,0.85))',
        }}
      >
        <Img
          src={spec.imageUrl.startsWith('http') ? spec.imageUrl : staticFile(spec.imageUrl)}
          style={{ maxHeight: 540, borderRadius: 12, border: `4px solid ${THEME.offWhite}` }}
        />
      </div>
    );
  }

  if (spec.type === 'Evidence_Spotlight') {
    const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity,
          background: `radial-gradient(circle at ${spec.x ?? 960}px ${spec.y ?? 540}px, transparent 180px, rgba(0,0,0,0.68) 460px)`,
        }}
      />
    );
  }

  if (spec.type === 'Animated_Stat_Counter') {
    const target = spec.value ?? 100;
    const current = Math.round(
      interpolate(frame, [0, 24], [0, target], { extrapolateRight: 'clamp' })
    );
    return (
      <div
        style={{
          position: 'absolute',
          right: 100,
          top: 100,
          backgroundColor: 'rgba(13,15,18,0.92)',
          borderTop: `6px solid ${accent}`,
          padding: '20px 36px',
          color: THEME.offWhite,
          fontFamily,
          boxShadow: '0 14px 36px rgba(0,0,0,0.75)',
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700, color: accent }}>
          {current.toLocaleString('en-IN')}
          {spec.suffix || ''}
        </div>
        {spec.label && <div style={{ fontSize: 28, opacity: 0.95 }}>{spec.label}</div>}
      </div>
    );
  }

  if (spec.type === 'Calendar_3D_Flip') {
    const rotX = interpolate(pop, [0, 1], [-85, 0]);
    return (
      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 110,
          width: 210,
          perspective: 900,
          fontFamily,
        }}
      >
        <div
          style={{
            transform: `rotateX(${rotX}deg)`,
            transformOrigin: 'top center',
            backgroundColor: THEME.offWhite,
            borderRadius: 10,
            overflow: 'hidden',
            boxShadow: '0 18px 40px rgba(0,0,0,0.75)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: THEME.hotRed,
              color: '#FFF',
              padding: '10px 0',
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {spec.month || 'NOV 2026'}
          </div>
          <div
            style={{
              padding: '22px 0',
              fontSize: 68,
              fontWeight: 700,
              color: THEME.inkBlack,
              border: `4px solid ${THEME.gold}`,
              margin: 10,
              borderRadius: '50%',
            }}
          >
            {spec.day || '14'}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
