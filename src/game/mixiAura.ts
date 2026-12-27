/**
 * (author: «como los del alius tienen el mini aura morada, los mixis tengan un aura arcoíris») The Mixi Max on the pitch:
 * the ring of the Alius at the feet, its colours going round, and sparks rising through it. Only the look, no effect on
 * the match. Drawn on one cleared graphics: nothing is created per frame.
 */
import type Phaser from 'phaser';

const SEG = 18;
/** the rainbow, one colour per segment of the ring */
const HUES = Array.from({ length: SEG }, (_, i) => {
  const ch = (n: number) => { const k = (n + (i / SEG) * 12) % 12; return Math.round(255 * (0.62 - 0.38 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return (ch(0) << 16) | (ch(8) << 8) | ch(4);
});

export function drawMixiAura(g: Phaser.GameObjects.Graphics, x: number, y: number, t: number, sparks: boolean) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 4), rx = 16 + pulse * 3, ry = 5.5 + pulse * 1.2, turn = Math.floor(t * 9);
  g.fillStyle(0x101830, 0.4).fillEllipse(x, y, 34, 12);
  for (let i = 0; i < SEG; i++) {
    const a = (i / SEG) * Math.PI * 2, b = ((i + 1.15) / SEG) * Math.PI * 2; // a little overlap: no gaps
    g.lineStyle(2, HUES[(i + turn) % SEG], 0.7 + 0.3 * pulse).lineBetween(x + Math.cos(a) * rx, y + Math.sin(a) * ry, x + Math.cos(b) * rx, y + Math.sin(b) * ry);
  }
  if (!sparks) return;
  for (let i = 0; i < 6; i++) { // each spark rises on its own beat and fades
    const k = (t * 0.8 + i / 6) % 1, a = i * 2.4 + Math.floor(t * 0.8 + i / 6) * 1.7;
    g.fillStyle(HUES[(i * 3 + turn) % SEG], 1 - k).fillRect(Math.round(x + Math.cos(a) * 17) - 1, Math.round(y - k * 30) - 1, 2, 2);
  }
}
