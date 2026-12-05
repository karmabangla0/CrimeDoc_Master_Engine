import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/HindSiliguri';
import { THEME } from '../config';

const { fontFamily } = loadFont('normal', {
  weights: ['500', '600', '700'],
  subsets: ['bengali'],
});

export const BengaliOverlay: React.FC<{
  keyword?: string;
  accentColor?: string;
}> = ({ keyword, accentColor = THEME.hotRed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!keyword) return null;

  // Grapheme-safe Bengali segmentation (prevents breaking conjuncts/যুক্তাক্ষর)
  const segmenter = new Intl.Segmenter('bn', { granularity: 'grapheme' });
  const graphemes = Array.from(segmenter.segment(keyword), (s) => s.segment);

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const translateY = interpolate(pop, [0, 1], [35, 0]);
  const opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 92,
        left: 96,
        opacity,
        transform: `translateY(${translateY}px)`,
        fontFamily,
        backgroundColor: 'rgba(13, 15, 18, 0.9)',
        borderLeft: `8px solid ${accentColor}`,
        padding: '14px 28px',
        boxShadow: '0 14px 36px rgba(0,0,0,0.75)',
        display: 'inline-flex',
        alignItems: 'center',
      }}
    >
      <span
        style={{
          color: THEME.offWhite,
          fontSize: 44,
          fontWeight: 700,
          lineHeight: 1.25,
          letterSpacing: 0,
        }}
      >
        {graphemes.join('')}
      </span>
    </div>
  );
};
