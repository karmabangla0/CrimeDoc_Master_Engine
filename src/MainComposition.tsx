import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
} from 'remotion';
import { AUDIO_LEVELS, THEME, VIDEO_CONFIG } from './config';
import { TileLayer, MapSpec } from './components/TileLayer';
import { BengaliOverlay } from './components/BengaliOverlay';
import {
  HandheldGrainWrapper,
  MotionGraphicsLayer,
  MotionSpec,
} from './components/MotionGraphics';

export interface SceneItem {
  id: string;
  mode: 'STYLE_2D' | 'STYLE_VOX' | 'STYLE_MAP';
  startSec: number;
  endSec: number;
  videoFile?: string; // e.g., "scenes/Scene_01.mp4"
  imageFile?: string; // e.g., "scenes/Scene_01.jpg"
  cropWatermark?: boolean;
  keyword?: string;
  accentColor?: string;
  sfxFile?: string; // e.g., "sfx/whoosh.mp3"
  mapSpec?: MapSpec;
  motionSpec?: MotionSpec;
}

export interface TimelineData {
  title: string;
  totalDurationSeconds: number;
  voiceoverFile?: string; // e.g., "audio/voiceover.mp3"
  bgmFile?: string; // e.g., "audio/bgm.mp3"
  scenes: SceneItem[];
}

export const MainComposition: React.FC<{
  timelineUrl: string;
  srtUrl: string;
}> = ({ timelineUrl }) => {
  const [data, setData] = useState<TimelineData | null>(null);
  const [handle] = useState(() => delayRender('Loading timeline.json'));

  useEffect(() => {
    fetch(staticFile(timelineUrl))
      .then((res) => res.json())
      .then((json: TimelineData) => {
        setData(json);
        continueRender(handle);
      })
      .catch(() => {
        continueRender(handle);
      });
  }, [timelineUrl, handle]);

  if (!data) {
    return <AbsoluteFill style={{ backgroundColor: THEME.charcoalBg }} />;
  }

  const fps = VIDEO_CONFIG.fps;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.charcoalBg }}>
      {/* Primary Voiceover Track (0dB) */}
      {data.voiceoverFile && (
        <Audio src={staticFile(data.voiceoverFile)} volume={AUDIO_LEVELS.voiceover} />
      )}

      {/* Looping Auto-Ducked BGM (-24dB) */}
      {data.bgmFile && (
        <Audio src={staticFile(data.bgmFile)} volume={AUDIO_LEVELS.bgmDucked} loop />
      )}

      {/* Scene Timeline */}
      {data.scenes.map((scene) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const durationInFrames = Math.max(
          15,
          Math.round((scene.endSec - scene.startSec) * fps)
        );
        const scale = scene.cropWatermark ? VIDEO_CONFIG.watermarkCropScale : 1;

        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            <HandheldGrainWrapper intensity={scene.mode === 'STYLE_MAP' ? 2 : 5}>
              {scene.mode === 'STYLE_MAP' && scene.mapSpec ? (
                <TileLayer spec={scene.mapSpec} durationFrames={durationInFrames} />
              ) : scene.videoFile ? (
                <AbsoluteFill style={{ overflow: 'hidden' }}>
                  <OffthreadVideo
                    src={staticFile(scene.videoFile)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `scale(${scale})`,
                    }}
                  />
                </AbsoluteFill>
              ) : scene.imageFile ? (
                <Img
                  src={staticFile(scene.imageFile)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${scale})`,
                  }}
                />
              ) : (
                <AbsoluteFill
                  style={{
                    backgroundColor: THEME.navyBoard,
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: THEME.offWhite,
                    fontSize: 42,
                    fontWeight: 700,
                  }}
                >
                  {scene.id} — {scene.mode}
                </AbsoluteFill>
              )}

              {/* Motion Graphics Overlay */}
              <MotionGraphicsLayer spec={scene.motionSpec} />

              {/* Grapheme-Safe Bengali Keyword Badge */}
              <BengaliOverlay
                keyword={scene.keyword}
                accentColor={scene.accentColor || THEME.hotRed}
              />
            </HandheldGrainWrapper>

            {/* Scene SFX Cue */}
            {scene.sfxFile && (
              <Audio src={staticFile(scene.sfxFile)} volume={AUDIO_LEVELS.sfx} />
            )}
          </Sequence>
        );
      })}

      {/* Subtle Map Attribution Watermark */}
      <div
        style={{
          position: 'absolute',
          right: 24,
          bottom: 16,
          fontSize: 16,
          color: 'rgba(242,239,233,0.45)',
          letterSpacing: '0.03em',
        }}
      >
        Imagery: Esri | Borders: Natural Earth
      </div>
    </AbsoluteFill>
  );
};
