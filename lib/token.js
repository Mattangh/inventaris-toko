// lib/token.js — membuat dan memeriksa token sesi bertanda tangan (JWT) dengan jose.
import { SignJWT, jwtVerify } from "jose";

/** Lama sesi berlaku, dalam detik (8 jam = satu hari kerja toko). */
export const LAMA_SESI = 8 * 60 * 60;

/** Nama cookie sesi. */
export const NAMA_COOKIE = "sesi";

function kunciRahasia() {
  const rahasia = process.env.SESSION_SECRET;
  if (!rahasia || rahasia.length < 32) {
    throw new Error("SESSION_SECRET di .env.local belum diisi (minimal 32 karakter).");
  }
  return new TextEncoder().encode(rahasia);
}

export async function buatToken(isi) {
  return new SignJWT(isi)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${LAMA_SESI}s`)
    .sign(kunciRahasia());
}

export async function bacaToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, kunciRahasia(), { algorithms: ["HS256"] });
    return { nama: payload.nama };
  } catch {
    return null;
  }
}