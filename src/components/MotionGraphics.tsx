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
  | 'Calendar_3D_Flip'
  | 'Newspaper_Clip_Zoom'
  | 'Suspect_Profile_Card'
  | 'Evidence_Timeline_Bar'
  | 'Audio_Waveform_Call';

export interface MotionSpec {
  type: MotionEffectType;
  label?: string;
  subtext?: string;
  headline?: string;
  date?: string;
  name?: string;
  role?: string;
  detail?: string;
  value?: number;
  suffix?: string;
  imageUrl?: string;
  color?: string;
  x?: number;
  y?: number;
  width?: number;
  month?: string;
  day?: string;
  items?: Array<{ date: string; title: string }>;
  activeIndex?: number;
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

  // ১. Marker Highlighter Sweep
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

  // ২. Redaction Bar Reveal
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

  // ৩. Parallax Cutout PopIn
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

  // ৪. Evidence Spotlight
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

  // ৫. Animated Stat Counter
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

  // ৬. Calendar 3D Flip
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

  // ৭. Newspaper Clip Zoom (নতুন ফ্রি ইফেক্ট)
  if (spec.type === 'Newspaper_Clip_Zoom') {
    const zoom = interpolate(frame, [0, 60], [0.94, 1.04], { extrapolateRight: 'clamp' });
    const hlSweep = interpolate(frame, [10, 26], [0, 100], { extrapolateRight: 'clamp' });
    return (
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '46%',
          width: 860,
          transform: `translate(-50%, -50%) scale(${zoom}) rotate(-1.2deg)`,
          backgroundColor: '#EAE4D7',
          color: THEME.inkBlack,
          padding: '32px 42px',
          borderTop: `8px solid ${THEME.inkBlack}`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.85)',
          fontFamily,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 20,
            fontWeight: 700,
            borderBottom: '2px solid #222',
            paddingBottom: 8,
            marginBottom: 16,
            opacity: 0.8,
          }}
        >
          <span>ARCHIVE PRESS REPORT</span>
          <span>{spec.date || '১৯৮৯'}</span>
        </div>
        <div
          style={{
            fontSize: 44,
            fontWeight: 700,
            lineHeight: 1.25,
            marginBottom: 14,
            background: `linear-gradient(90deg, ${accent}B3 ${hlSweep}%, transparent ${hlSweep}%)`,
            padding: '4px 10px',
          }}
        >
          {spec.headline || 'শহরে চাঞ্চল্যকর ঘটনার তদন্ত শুরু'}
        </div>
        {spec.subtext && (
          <div style={{ fontSize: 26, lineHeight: 1.45, color: '#2B2B2B' }}>{spec.subtext}</div>
        )}
      </div>
    );
  }

  // ৮. Suspect Profile Card (নতুন ফ্রি ইফেক্ট)
  if (spec.type === 'Suspect_Profile_Card') {
    const slideX = interpolate(pop, [0, 1], [120, 0]);
    return (
      <div
        style={{
          position: 'absolute',
          right: 90,
          top: 150,
          width: 440,
          transform: `translateX(${slideX}px)`,
          backgroundColor: 'rgba(13, 15, 18, 0.95)',
          borderLeft: `6px solid ${spec.color || THEME.hotRed}`,
          padding: 24,
          color: THEME.offWhite,
          boxShadow: '0 18px 45px rgba(0,0,0,0.8)',
          fontFamily,
        }}
      >
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          {spec.imageUrl && (
            <Img
              src={spec.imageUrl.startsWith('http') ? spec.imageUrl : staticFile(spec.imageUrl)}
              style={{
                width: 96,
                height: 96,
                objectFit: 'cover',
                borderRadius: 8,
                border: `2px solid ${THEME.gold}`,
              }}
            />
          )}
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: spec.color || THEME.hotRed,
                marginBottom: 4,
              }}
            >
              {spec.role || 'প্রধান চরিত্র / সন্দেহভাজন'}
            </div>
            <div style={{ fontSize: 34, fontWeight: 700 }}>{spec.name || 'অজ্ঞাত ব্যক্তি'}</div>
          </div>
        </div>
        {spec.detail && (
          <div
            style={{
              marginTop: 16,
              paddingTop: 12,
              borderTop: '1px solid rgba(255,255,255,0.18)',
              fontSize: 24,
              lineHeight: 1.4,
              opacity: 0.92,
            }}
          >
            {spec.detail}
          </div>
        )}
      </div>
    );
  }

  // ৯. Evidence Timeline Bar (নতুন ফ্রি ইফেক্ট)
  if (spec.type === 'Evidence_Timeline_Bar') {
    const items = spec.items || [
      { date: 'রাত ১১:৩০', title: 'শেষ দেখা যায়' },
      { date: 'রাত ২:১৫', title: 'রহস্যময় ফোন কল' },
      { date: 'ভোর ৫:৪০', title: 'প্রমাণ উদ্ধার' },
    ];
    const activeIdx = spec.activeIndex ?? 1;
    const barWidth = interpolate(frame, [0, 20], [0, 100], { extrapolateRight: 'clamp' });

    return (
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 110,
          backgroundColor: 'rgba(13,15,18,0.92)',
          padding: '22px 36px',
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.15)',
          fontFamily,
        }}
      >
        <div
          style={{
            height: 4,
            width: `${barWidth}%`,
            backgroundColor: accent,
            marginBottom: 18,
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
          {items.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  opacity: isActive ? 1 : 0.55,
                  borderLeft: `4px solid ${isActive ? THEME.hotRed : '#555'}`,
                  paddingLeft: 14,
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 700, color: accent }}>{item.date}</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: THEME.offWhite }}>
                  {item.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ১০. Audio Waveform Call (নতুন ফ্রি ইফেক্ট)
  if (spec.type === 'Audio_Waveform_Call') {
    const bars = Array.from({ length: 24 });
    return (
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          transform: 'translate(-50%, -50%)',
          width: 720,
          backgroundColor: 'rgba(13, 15, 18, 0.94)',
          border: `2px solid ${spec.color || THEME.hotRed}`,
          borderRadius: 12,
          padding: '26px 34px',
          color: THEME.offWhite,
          boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
          fontFamily,
        }}
      >
        <div style={{ fontSize: 22, color: spec.color || THEME.hotRed, fontWeight: 700 }}>
          ● {spec.label || 'অডিও কল রেকর্ডিং'}
        </div>
        {spec.subtext && (
          <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6, marginBottom: 18 }}>
            {spec.subtext}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 64 }}>
          {bars.map((_, i) => {
            const h = 14 + Math.abs(Math.sin(frame * 0.35 + i * 0.7)) * 48;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  backgroundColor: i % 3 === 0 ? THEME.hotRed : accent,
                  borderRadius: 3,
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};
