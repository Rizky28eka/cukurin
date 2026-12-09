/** Total menit satu kunjungan: jumlah durasi layanan ditambah satu jeda bersih-bersih. */
export function totalMenitKunjungan(durasiLayananMenit: number[], jedaMenit: number): number {
  if (durasiLayananMenit.length === 0) {
    throw new RangeError('Pilih minimal satu layanan');
  }
  if (durasiLayananMenit.some((d) => !Number.isInteger(d) || d <= 0) || jedaMenit < 0) {
    throw new RangeError('Durasi harus bilangan bulat positif dan jeda tidak boleh negatif');
  }
  return durasiLayananMenit.reduce((a, b) => a + b, 0) + jedaMenit;
}
