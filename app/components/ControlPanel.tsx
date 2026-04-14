'use client';

import type { ParticleConfig, InteractionMode } from '../lib/types';

interface SliderDef {
  key: keyof ParticleConfig;
  label: string;
  min: number;
  max: number;
  step: number;
}

const SLIDERS: SliderDef[] = [
  { key: 'driftRadius', label: 'Drift Radius', min: 0, max: 500, step: 1 },
  { key: 'strength', label: 'Strength', min: 0, max: 100, step: 0.5 },
  { key: 'patternDetail', label: 'Pattern Detail', min: 0, max: 0.01, step: 0.0001 },
  { key: 'bounce', label: 'Bounce', min: 0, max: 1, step: 0.01 },
  { key: 'returnSpeed', label: 'Return Speed', min: 0, max: 1, step: 0.005 },
  { key: 'noiseSpeed', label: 'Noise Speed', min: 0, max: 0.001, step: 0.00001 },
  { key: 'animation', label: 'Animation', min: 0, max: 1, step: 0.01 },
];

interface Props {
  config: ParticleConfig;
  mode: InteractionMode;
  onConfigChange: (config: ParticleConfig) => void;
  onModeToggle: () => void;
  onReset: () => void;
  onDownloadPNG: () => void;
}

export default function ControlPanel({
  config,
  mode,
  onConfigChange,
  onModeToggle,
  onReset,
  onDownloadPNG,
}: Props) {
  const handleSliderChange = (key: keyof ParticleConfig, value: number) => {
    onConfigChange({ ...config, [key]: value });
  };

  const formatValue = (def: SliderDef, value: number): string => {
    if (def.step >= 1) return value.toString();
    if (def.step >= 0.01) return value.toFixed(2);
    if (def.step >= 0.001) return value.toFixed(3);
    return value.toFixed(4);
  };

  return (
    <div className="absolute bottom-4 left-4 z-10 bg-black/80 backdrop-blur-sm
      border border-white/10 rounded-lg p-4 min-w-[280px]">
      <div className="space-y-3">
        {SLIDERS.map(def => (
          <div key={def.key} className="flex items-center gap-3">
            <input
              type="range"
              min={def.min}
              max={def.max}
              step={def.step}
              value={config[def.key]}
              onChange={e => handleSliderChange(def.key, parseFloat(e.target.value))}
              className="flex-1 h-1 appearance-none bg-white/20 rounded-full
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:cursor-pointer"
            />
            <span className="text-white/60 text-xs font-mono w-14 text-right">
              {formatValue(def, config[def.key])}
            </span>
            <span className="text-white/80 text-xs w-24">{def.label}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={onReset}
          className="flex-1 text-white text-xs border border-white/30 px-3 py-1.5
            hover:bg-white hover:text-black transition-colors"
        >
          Reset
        </button>
        <button
          onClick={onModeToggle}
          className="flex-1 text-white text-xs border border-white/30 px-3 py-1.5
            hover:bg-white hover:text-black transition-colors"
        >
          {mode === 'mouse' ? 'Mouse Interaction' : 'Full Text Interaction'}
        </button>
      </div>

      <button
        onClick={onDownloadPNG}
        className="w-full mt-2 text-white text-xs border border-white/30 px-3 py-1.5
          hover:bg-white hover:text-black transition-colors flex items-center justify-center gap-2"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Download PNG
      </button>
    </div>
  );
}
