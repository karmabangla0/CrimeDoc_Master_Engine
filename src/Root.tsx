import React from 'react';
import { Composition, staticFile } from 'remotion';
import { MainComposition, TimelineData } from './MainComposition';
import { VIDEO_CONFIG } from './config';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CrimeDocMain"
      component={MainComposition}
      durationInFrames={300}
      fps={VIDEO_CONFIG.fps}
      width={VIDEO_CONFIG.width}
      height={VIDEO_CONFIG.height}
      defaultProps={{
        timelineUrl: 'data/timeline.json',
        srtUrl: 'data/subtitles.srt',
      }}
      calculateMetadata={async ({ props }) => {
        try {
          const res = await fetch(staticFile(props.timelineUrl));
          const data: TimelineData = await res.json();
          const maxSceneEnd = data.scenes.reduce(
            (max, s) => Math.max(max, s.endSec),
            0
          );
          const totalSec = Math.max(data.totalDurationSeconds || 0, maxSceneEnd) + 2;
          return {
            durationInFrames: Math.max(30, Math.ceil(totalSec * VIDEO_CONFIG.fps)),
          };
        } catch {
          return { durationInFrames: 300 };
        }
      }}
    />
  );
};
