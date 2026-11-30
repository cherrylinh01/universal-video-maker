export type Word = {w: string; s: number; e: number; lang?: string};
export type SfxCue = {t: number; name: string; vol?: number};
export type Scene = {
  id: string; start: number; dur: number; lead: number; speech: number;
  audio?: string; speaker?: string | null; lang: string; text: string; words: Word[];
  visual: any; sfx?: SfxCue[]; preset?: string;
};
export type Aspect = '16:9' | '9:16';
export type Meta = {
  preset: string; aspect: Aspect; fps: number; title?: string; lang?: string;
  subtitles?: boolean; autoSfx?: boolean; debugSafe?: boolean; music?: string; musicVol?: number; bpm?: number;
};
export type Data = {meta: Meta; totalSec: number; scenes: Scene[]};
export type PresetProps = {meta?: Meta; scene: Scene; t: number; w: number; h: number; aspect: Aspect; safe: Safe};
export type Safe = {left: number; right: number; top: number; bottom: number; subY: number; subMax: number; subSize: number};
