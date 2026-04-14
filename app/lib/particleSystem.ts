import { SimplexNoise } from './noise';
import { sampleText } from './textSampler';
import { sampleImage } from './imageSampler';
import type { ParticleData, SystemState } from './types';

export class ParticleSystem {
  private particles: ParticleData[] = [];
  private noise: SimplexNoise;
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private animationId = 0;
  private time = 0;
  private stateRef: { current: SystemState };
  private dpr: number;

  constructor(
    canvas: HTMLCanvasElement,
    stateRef: { current: SystemState }
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.stateRef = stateRef;
    this.noise = new SimplexNoise();
    this.dpr = window.devicePixelRatio || 1;
    this.resize();
  }

  resize() {
    this.dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    this.resample();
  }

  resample() {
    const state = this.stateRef.current;
    if (state.sourceMode === 'image' && state.imageData) {
      this.resampleImage();
    } else {
      this.resampleText();
    }
  }

  resampleText() {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const text = this.stateRef.current.text;

    const points = sampleText(text, w, h);

    this.particles = points.map(p => ({
      x: p.originX,
      y: p.originY,
      originX: p.originX,
      originY: p.originY,
      vx: 0,
      vy: 0,
    }));
  }

  async resampleImage() {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const imageData = this.stateRef.current.imageData;

    if (!imageData) return;

    const points = await sampleImage(imageData, w, h);

    this.particles = points.map(p => ({
      x: p.originX,
      y: p.originY,
      originX: p.originX,
      originY: p.originY,
      vx: 0,
      vy: 0,
    }));
  }

  reset() {
    for (const p of this.particles) {
      p.x = p.originX;
      p.y = p.originY;
      p.vx = 0;
      p.vy = 0;
    }
  }

  start() {
    const frame = () => {
      this.animationId = requestAnimationFrame(frame);
      this.update();
      this.draw();
    };
    this.animationId = requestAnimationFrame(frame);
  }

  stop() {
    cancelAnimationFrame(this.animationId);
  }

  private update() {
    const state = this.stateRef.current;

    if (state.needsResample) {
      this.resample();
      state.needsResample = false;
    }

    if (state.needsReset) {
      this.reset();
      state.needsReset = false;
    }

    const { driftRadius, strength, patternDetail, bounce, returnSpeed, noiseSpeed, animation } = state.config;
    const { mouseX, mouseY, interactionMode } = state;

    this.time += 1;

    const mouseRadius = 150;

    for (const p of this.particles) {
      // Noise-based drift force — scaled by animation intensity
      const noiseVal = this.noise.noise3D(
        p.x * patternDetail,
        p.y * patternDetail,
        this.time * noiseSpeed
      );
      const angle = noiseVal * Math.PI * 2;
      const driftForce = driftRadius * 0.002 * animation;
      p.vx += Math.cos(angle) * driftForce;
      p.vy += Math.sin(angle) * driftForce;

      // Mouse/interaction repulsion
      if (interactionMode === 'mouse') {
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const distSq = dx * dx + dy * dy;
        if (distSq < mouseRadius * mouseRadius && distSq > 0) {
          const dist = Math.sqrt(distSq);
          const force = (strength * 2) / dist;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      } else {
        // Full text mode: stronger noise-driven movement — scaled by animation
        const noise2 = this.noise.noise3D(
          p.originX * patternDetail * 2,
          p.originY * patternDetail * 2,
          this.time * noiseSpeed * 3
        );
        const angle2 = noise2 * Math.PI * 2;
        const extraForce = strength * 0.05 * animation;
        p.vx += Math.cos(angle2) * extraForce;
        p.vy += Math.sin(angle2) * extraForce;
      }

      // Return spring force toward origin
      const dxOrigin = p.originX - p.x;
      const dyOrigin = p.originY - p.y;
      p.vx += dxOrigin * returnSpeed * 0.1;
      p.vy += dyOrigin * returnSpeed * 0.1;

      // Velocity damping
      p.vx *= bounce;
      p.vy *= bounce;

      // Integrate position
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  private draw() {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    this.ctx.save();
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Clear to black
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, w, h);

    // Draw particles
    this.ctx.fillStyle = '#fff';
    const particleSize = 1.2;

    for (const p of this.particles) {
      this.ctx.fillRect(
        p.x - particleSize / 2,
        p.y - particleSize / 2,
        particleSize,
        particleSize
      );
    }

    this.ctx.restore();
  }
}
