'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import ParticleCanvas from './components/ParticleCanvas';
import type { ParticleCanvasHandle } from './components/ParticleCanvas';
import ControlPanel from './components/ControlPanel';
import TextInput from './components/TextInput';
import type { ParticleConfig, InteractionMode, SourceMode, SystemState } from './lib/types';
import { DEFAULT_CONFIG } from './lib/types';

export default function Home() {
  const stateRef = useRef<SystemState>({
    config: { ...DEFAULT_CONFIG },
    mouseX: 0,
    mouseY: 0,
    interactionMode: 'mouse',
    sourceMode: 'text',
    text: 'A',
    imageData: null,
    needsResample: true,
    needsReset: false,
  });

  const canvasHandle = useRef<ParticleCanvasHandle>(null);
  const [config, setConfig] = useState<ParticleConfig>({ ...DEFAULT_CONFIG });
  const [mode, setMode] = useState<InteractionMode>('mouse');
  const [sourceMode, setSourceMode] = useState<SourceMode>('text');

  useEffect(() => {
    stateRef.current.config = config;
  }, [config]);

  const handleTextChange = useCallback((text: string) => {
    stateRef.current.text = text;
    stateRef.current.sourceMode = 'text';
    stateRef.current.needsResample = true;
    setSourceMode('text');
  }, []);

  const handleImageUpload = useCallback((dataUrl: string) => {
    stateRef.current.imageData = dataUrl;
    stateRef.current.sourceMode = 'image';
    stateRef.current.needsResample = true;
    setSourceMode('image');
  }, []);

  const handleClearImage = useCallback(() => {
    stateRef.current.imageData = null;
    stateRef.current.sourceMode = 'text';
    stateRef.current.needsResample = true;
    setSourceMode('text');
  }, []);

  const handleModeToggle = useCallback(() => {
    setMode(prev => {
      const next = prev === 'mouse' ? 'fullText' : 'mouse';
      stateRef.current.interactionMode = next;
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    stateRef.current.needsReset = true;
  }, []);

  const handleDownloadPNG = useCallback(() => {
    const canvas = canvasHandle.current?.getCanvas();
    if (!canvas) return;

    // Create a clean export canvas without UI overlays
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const exportCtx = exportCanvas.getContext('2d')!;
    exportCtx.drawImage(canvas, 0, 0);

    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const label = stateRef.current.sourceMode === 'image' ? 'image' : stateRef.current.text.slice(0, 20).replace(/\s+/g, '_');
    link.download = `particle-${label}-${timestamp}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  }, []);

  return (
    <div className="h-screen w-screen bg-black relative overflow-hidden">
      <TextInput
        initialText="A"
        sourceMode={sourceMode}
        onTextChange={handleTextChange}
        onImageUpload={handleImageUpload}
        onClearImage={handleClearImage}
      />
      <ParticleCanvas ref={canvasHandle} stateRef={stateRef} />
      <ControlPanel
        config={config}
        mode={mode}
        onConfigChange={setConfig}
        onModeToggle={handleModeToggle}
        onReset={handleReset}
        onDownloadPNG={handleDownloadPNG}
      />
    </div>
  );
}
