import { describe, expect, it } from 'vitest';
import { encodeWav } from '../src/dsp/wav';

function sample(v: DataView, index: number) {
  const offset = 44 + index * 3;
  return v.getUint16(offset, true) + v.getInt8(offset + 2) * 65536;
}

describe('encodeWav', () => {
  it('writes only the header for empty audio', () => {
    const v = new DataView(encodeWav(new Float32Array(0), 44100));
    expect(v.byteLength).toBe(44);
    expect(v.getUint32(4, true)).toBe(36);
    expect(v.getUint32(40, true)).toBe(0);
    expect(v.getUint32(24, true)).toBe(44100);
    expect(v.getUint32(28, true)).toBe(132300);
  });

  it('clips both extremes without padding an even number of samples', () => {
    const v = new DataView(encodeWav(new Float32Array([1.5, -1.5]), 48000));
    expect(sample(v, 0)).toBe(8388607);
    expect(sample(v, 1)).toBe(-8388607);
    expect(v.byteLength).toBe(50);
    expect(v.getUint32(4, true)).toBe(42);
    expect(v.getUint32(40, true)).toBe(6);
  });

  it('counts the zero padding byte in the RIFF size but not the data size', () => {
    const v = new DataView(encodeWav(new Float32Array([-0.25]), 48000));
    expect(sample(v, 0)).toBe(-2097152);
    expect(v.byteLength).toBe(48);
    expect(v.getUint32(4, true)).toBe(40);
    expect(v.getUint32(40, true)).toBe(3);
    expect(v.getUint8(47)).toBe(0);
  });
});
