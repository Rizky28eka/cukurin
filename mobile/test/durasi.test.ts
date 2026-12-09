import { describe, expect, it } from 'vitest';
import { totalMenitKunjungan } from '../src/lib/durasi';

describe('totalMenitKunjungan', () => {
  it('menjumlahkan durasi layanan gabungan dan menambah jeda', () => {
    expect(totalMenitKunjungan([30, 90], 5)).toBe(125);
  });

  it('menolak daftar layanan kosong', () => {
    expect(() => totalMenitKunjungan([], 5)).toThrow(RangeError);
  });

  it('menolak durasi tidak valid', () => {
    expect(() => totalMenitKunjungan([0], 5)).toThrow(RangeError);
    expect(() => totalMenitKunjungan([30], -1)).toThrow(RangeError);
  });
});
