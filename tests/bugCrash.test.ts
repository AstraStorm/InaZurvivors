/** BUG-C80E7308: half-size sheets for phones and what a report says of a run cut halfway */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
vi.mock('phaser', () => ({ default: {} }));
import { crashNotes, withNotes } from '../src/systems/bugReport';
import { clearRunCheckpoint, dropRunCheckpoint, lastRunCut, noteRunCut, readRunCheckpoint, saveRunCheckpoint, stashCutRun } from '../src/systems/runCheckpoint';
import { readAsFull } from '../src/game/pixelFx';

const FX = 'public/art/tec/fx';
/** width and height of a lossless webp */
const size = (p: string) => {
  const b = readFileSync(p), at = b.indexOf('VP8L');
  const v = b.readUInt32LE(at + 9);
  return at < 0 ? null : { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 };
};
describe('phone sheets', () => {
  it('every sheet has its half (python -I tools/pixel_fx/movil.py tec)', () => {
    for (const f of readdirSync(FX).filter((x) => x.endsWith('.webp'))) {
      expect(existsSync(`${FX}/m/${f}`), f).toBe(true);
      const full = JSON.parse(readFileSync(`${FX}/${f.replace('.webp', '.json')}`, 'utf8')).meta.size;
      expect(size(`${FX}/m/${f}`), f).toEqual({ w: Math.ceil(full.w / 2), h: Math.ceil(full.h / 2) });
    }
  });
  it('is read with the measures of the full one', () => {
    const src = { width: 50, height: 40 }, uv = vi.fn();
    readAsFull({ source: [src], getFrameNames: () => ['0', '1'], get: () => ({ updateUVs: uv }) } as never, { w: 100, h: 80 });
    expect(src).toEqual({ width: 100, height: 80 });
    expect(uv).toHaveBeenCalledTimes(2);
  });
});
describe('crash notes of a report', () => {
  const now = Date.parse('2026-12-27T12:00:00Z');
  it('says when the run was cut and the last error, without address parameters', () => {
    const t = crashNotes({ at: now - 300_000, map: 'raimon', timeSec: 245 }, '2026-12-27T11:50:00.000Z TypeError: x at https://a.b/c.js?token=secreto:1:2', now);
    expect(t).toContain('hace 5 min: raimon, 4:05');
    expect(t).toContain('TypeError: x at https://a.b/c.js:1:2');
    expect(t).not.toContain('secreto');
  });
  it('nothing old, nothing broken', () => {
    expect(crashNotes({ at: now - 9 * 86_400_000, map: 'a', timeSec: 1 }, 'sin fecha', now)).toBe('');
    expect(crashNotes(null, null, now)).toBe('');
  });
  it('fits in the server limit', () => {
    expect(withNotes('', '')).toBe('');
    expect(withNotes('a'.repeat(4000), 'nota').length).toBeLessThanOrEqual(4000);
    expect(withNotes('a'.repeat(4000), 'nota')).toContain('nota');
  });
});
describe('a cut run and a new one started right after', () => {
  it('both are paid, the cut one first, and nothing twice', () => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) });
    const run = (timeSec: number) => ({ mapId: 'raimon', timeSec, level: 1 }) as never;
    saveRunCheckpoint(run(245)); noteRunCut();
    expect(lastRunCut()?.timeSec).toBe(245);
    stashCutRun(); saveRunCheckpoint(run(10));
    expect(readRunCheckpoint()?.r.timeSec).toBe(245);
    clearRunCheckpoint(); // the new one ends by itself
    expect(readRunCheckpoint()?.r.timeSec).toBe(245);
    dropRunCheckpoint();
    expect(readRunCheckpoint()).toBeNull();
    saveRunCheckpoint(run(50)); stashCutRun(); saveRunCheckpoint(run(20)); // the new one is cut too
    dropRunCheckpoint(); expect(readRunCheckpoint()?.r.timeSec).toBe(20);
    dropRunCheckpoint(); stashCutRun(); expect(readRunCheckpoint()).toBeNull();
    vi.unstubAllGlobals();
  });
});
describe('mipmaps nobody reads (BUG-755C17BD)', () => {
  it('are only made for the filters that use them', async () => {
    const made = vi.fn();
    class GL { NEAREST = 0x2600; LINEAR = 0x2601; TEXTURE_MIN_FILTER = 0x2801; filter = 0x2600; getTexParameter() { return this.filter; } generateMipmap(t: number) { made(t); } }
    vi.stubGlobal('window', { WebGLRenderingContext: GL });
    const { skipUnusedMipmaps } = await import('../src/systems/perf');
    skipUnusedMipmaps();
    const gl = new GL();
    gl.generateMipmap(1); gl.filter = gl.LINEAR; gl.generateMipmap(1);
    expect(made).not.toHaveBeenCalled();
    gl.filter = 0x2703; gl.generateMipmap(1);
    expect(made).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
