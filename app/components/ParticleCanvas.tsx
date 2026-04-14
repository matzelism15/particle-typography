'use client';

import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { ParticleSystem } from '../lib/particleSystem';
import type { SystemState } from '../lib/types';

interface Props {
  stateRef: React.MutableRefObject<SystemState>;
}

export interface ParticleCanvasHandle {
  getCanvas: () => HTMLCanvasElement | null;
}

const ParticleCanvas = forwardRef<ParticleCanvasHandle, Props>(({ stateRef }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const systemRef = useRef<ParticleSystem | null>(null);

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const system = new ParticleSystem(canvas, stateRef);
    systemRef.current = system;
    system.start();

    const handleResize = () => system.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      system.stop();
      window.removeEventListener('resize', handleResize);
    };
  }, [stateRef]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    stateRef.current.mouseX = e.clientX - rect.left;
    stateRef.current.mouseY = e.clientY - rect.top;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !e.touches[0]) return;
    stateRef.current.mouseX = e.touches[0].clientX - rect.left;
    stateRef.current.mouseY = e.touches[0].clientY - rect.top;
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      className="absolute inset-0 w-full h-full block"
    />
  );
});

ParticleCanvas.displayName = 'ParticleCanvas';
export default ParticleCanvas;
