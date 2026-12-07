export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export class SolveTimer {
  private status: TimerStatus = 'idle';
  private accumulatedMs = 0;
  private startedAt: number | null = null;
  private rafId: number | null = null;
  private onTick: (elapsedMs: number, status: TimerStatus) => void;

  constructor(onTick: (elapsedMs: number, status: TimerStatus) => void) {
    this.onTick = onTick;
  }

  getStatus(): TimerStatus {
    return this.status;
  }

  getElapsedMs(): number {
    if (this.status === 'running' && this.startedAt !== null) {
      return this.accumulatedMs + (performance.now() - this.startedAt);
    }
    return this.accumulatedMs;
  }

  start(): void {
    if (this.status === 'running') return;
    if (this.status === 'finished') {
      this.accumulatedMs = 0;
    }
    this.startedAt = performance.now();
    this.status = 'running';
    this.emit();
    this.scheduleLoop();
  }

  pause(): void {
    if (this.status !== 'running') return;
    this.accumulatedMs = this.getElapsedMs();
    this.startedAt = null;
    this.status = 'paused';
    this.stopLoop();
    this.emit();
  }

  resume(): void {
    if (this.status !== 'paused') return;
    this.startedAt = performance.now();
    this.status = 'running';
    this.emit();
    this.scheduleLoop();
  }

  finish(): number {
    const finalMs = this.getElapsedMs();
    this.accumulatedMs = finalMs;
    this.startedAt = null;
    this.status = 'finished';
    this.stopLoop();
    this.emit();
    return finalMs;
  }

  reset(): void {
    this.accumulatedMs = 0;
    this.startedAt = null;
    this.status = 'idle';
    this.stopLoop();
    this.emit();
  }

  private scheduleLoop(): void {
    this.stopLoop();
    const tick = () => {
      if (this.status !== 'running') return;
      this.emit();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private emit(): void {
    this.onTick(this.getElapsedMs(), this.status);
  }
}
