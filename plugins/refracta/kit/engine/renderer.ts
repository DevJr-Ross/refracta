/** What each effect implements. The stage handles time, size, pausing and failures. */
export interface Renderer {
  resize(width: number, height: number): void;
  draw(seconds: number): void;
  dispose(): void;
  /** Resolves when the graphics context is lost. */
  readonly lost: Promise<unknown>;
}

export type CreateRenderer = (canvas: HTMLCanvasElement) => Promise<Renderer>;
export type LoadRenderer = () => Promise<{ readonly create: CreateRenderer }>;
