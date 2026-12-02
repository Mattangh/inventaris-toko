// lib/respons.js - bantuan membuat respons JSON yang seragam untuk Route Handler.

/**
 * Respons galat berbentuk { pesan, galat? }.
 * @param {number} status Kode status HTTP (400, 404, 409, ...)
 * @param {string} pesan Pesan yang bisa ditampilkan ke pengguna
 * @param {Record<string, string>} [galat] Galat per kolom (dari validasi)
 * @returns {Response} Respons JSON
 */
export function gagal(status, pesan, galat) {
  return Response.json(galat ? { pesan, galat } : { pesan }, { status });
}

/**
 * Pastikan permintaan berasal dari admin yang sudah masuk.
 * @param {() => Promise<any>} ambilSesi Fungsi untuk mengambil sesi saat ini
 * @returns {Promise<Response | null>} Respons 401 jika belum login, atau null jika sah
 */
export async function wajibAdmin(ambilSesi) {
  return (await ambilSesi()) ? null : gagal(401, "Harus masuk sebagai admin.");
}

/**
 * Baca body JSON dari request. Mengembalikan null bila body bukan JSON yang sah.
 * @param {Request} request Request masuk
 * @returns {Promise<any | null>} Isi body atau null
 */
export async function bacaJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}