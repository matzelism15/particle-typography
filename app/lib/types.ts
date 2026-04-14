export interface ParticleConfig {
  driftRadius: number;
  strength: number;
  patternDetail: number;
  bounce: number;
  returnSpeed: number;
  noiseSpeed: number;
  animation: number; // 0 = still, 1 = full continuous movement
}

export interface ParticleData {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
}

export type InteractionMode = 'mouse' | 'fullText';
export type SourceMode = 'text' | 'image';

export interface SystemState {
  config: ParticleConfig;
  mouseX: number;
  mouseY: number;
  interactionMode: InteractionMode;
  sourceMode: SourceMode;
  text: string;
  imageData: string | null; // base64 data URL
  needsResample: boolean;
  needsReset: boolean;
}

export const DEFAULT_CONFIG: ParticleConfig = {
  driftRadius: 50,
  strength: 30,
  patternDetail: 0.003,
  bounce: 0.7,
  returnSpeed: 0.05,
  noiseSpeed: 0.0003,
  animation: 0.5,
};
