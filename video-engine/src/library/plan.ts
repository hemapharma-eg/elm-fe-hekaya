import type { Footage } from './Documentary';
import type { AnimatedScene } from './groups';

export type Shot = AnimatedScene | Footage | { custom: string; from: number; to: number };

// The episode renderer uses 25 fps. Round up the final frame to keep the end of the recording.
export const endOfAudio = (duration: number) => Math.ceil(duration * 25) / 25;
export const frameTime = (time: number) => Math.round(time * 25) / 25;
export function exportPlan(shots: Shot[], audio: string, audioDuration: number) {
  const duration = shots.at(-1)?.to ?? 0;
  const unfinished =
    shots.some((s) => 'custom' in s) ||
    duration < 1.6 ||
    (audio !== '' && (!audioDuration || endOfAudio(audioDuration) !== duration));
  return unfinished
    ? { storyboard: shots, audio, duration, recordingSeconds: audioDuration }
    : {
        data: {
          brand: 'العلم في حكاية',
          chapter: '',
          cinematic: true,
          audio,
          duration,
          scenes: shots,
          overlays: [],
        },
      };
}
