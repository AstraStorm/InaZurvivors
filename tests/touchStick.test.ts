/** The touch stick (ui/gamepad.ts) follows one thumb: a second finger neither takes it nor stops it, and nothing stays pushed */
import { beforeEach, describe, expect, it } from 'vitest';
import { bindStick } from '../src/ui/gamepad';
import { touchStick } from '../src/game/controls';

type Handler = (e: unknown) => void;
function zone() {
  const on: Record<string, Handler> = {}, part = () => ({ style: {} as Record<string, string> });
  const parts: Record<string, unknown> = { i: part(), b: part() };
  const el = { querySelector: (s: string) => parts[s], addEventListener: (n: string, f: Handler) => { on[n] = f; }, setPointerCapture: () => undefined,
    getBoundingClientRect: () => ({ left: 0, top: 0 }), classList: { add: () => undefined, remove: () => undefined } };
  bindStick(el as unknown as HTMLElement);
  return (name: string, pointerId: number, x = 0, y = 0, isPrimary = pointerId === 1) => on[name]({ pointerId, isPrimary, clientX: x, clientY: y, preventDefault: () => undefined });
}

describe('touch stick', () => {
  beforeEach(() => { zone(); });
  it('a second finger neither takes the stick nor lets it go', () => {
    const fire = zone();
    fire('pointerdown', 1, 100, 100); fire('pointermove', 1, 146, 100);
    expect(touchStick.x).toBeCloseTo(1);
    fire('pointerdown', 2, 300, 300); fire('pointermove', 2, 300, 200);
    expect([touchStick.x, touchStick.y]).toEqual([1, 0]);
    fire('pointerup', 2);
    expect(touchStick.x).toBeCloseTo(1);
    fire('pointermove', 1, 100, 146);
    expect(touchStick.y).toBeCloseTo(1);
    fire('pointerup', 1);
    expect([touchStick.x, touchStick.y]).toEqual([0, 0]);
  });
  it('a lost finger never blocks it, and a new run starts still', () => {
    const fire = zone();
    fire('pointerdown', 1, 100, 100); fire('pointermove', 1, 146, 100);
    fire('pointerdown', 5, 200, 200, true); // the pointerup of 1 never came
    expect(touchStick.x).toBe(0);
    fire('pointermove', 5, 154, 200);
    expect(touchStick.x).toBeCloseTo(-1);
    zone();
    expect(touchStick.x).toBe(0);
  });
});
