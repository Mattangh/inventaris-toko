// lib/kueri.js - pencarian, filter, pengurutan, dan pagination sebagai satu fungsi murni.

/** Pilihan urutan untuk menu: kunci, label, dan fungsi banding. */
export const PILIHAN_URUT = {
  "nama-naik": { label: "Nama A-Z", banding: (a, b) => a.nama.localeCompare(b.nama, "id") },
  "harga-naik": { label: "Harga termurah", banding: (a, b) => a.harga - b.harga },
  "harga-turun": { label: "Harga termahal", banding: (a, b) => b.harga - a.harga },
  "stok-naik": { label: "Stok paling sedikit", banding: (a, b) => a.stok - b.stok },
};

/**
 * Terapkan pencarian, filter kategori, pengurutan, dan pagination sekaligus.
 * Halaman di luar batas dikoreksi ke 1..totalHalaman.
 * @param {import("./data-barang.js").Barang[]} daftar Daftar lengkap (tidak diubah)
 * @param {{kata?:string, kategori?:string, urut?:string, halaman?:number, perHalaman?:number}} [kueri] Pilihan pengguna
 * @returns {{data: import("./data-barang.js").Barang[], total: number, totalHalaman: number, halaman: number}} Potongan halaman dan info pagination
 */
export function terapkanKueri(
  daftar,
  { kata = "", kategori = "", urut = "nama-naik", halaman = 1, perHalaman = 5 } = {},
) {
  const k = kata.trim().toLowerCase();
  const tersaring = daftar
    .filter((b) => !k || b.nama.toLowerCase().includes(k) || b.kode.toLowerCase().includes(k))
    .filter((b) => !kategori || b.kategori === kategori);

  const terurut = [...tersaring].sort((PILIHAN_URUT[urut] ?? PILIHAN_URUT["nama-naik"]).banding);
  const total = terurut.length;
  const totalHalaman = Math.max(1, Math.ceil(total / perHalaman));
  const h = Math.min(Math.max(1, halaman), totalHalaman);
  const awal = (h - 1) * perHalaman;

  return {
    data: terurut.slice(awal, awal + perHalaman),
    total,
    totalHalaman,
    halaman: h,
  };
}
