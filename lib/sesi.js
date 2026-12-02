// lib/sesi.js — sesi admin di cookie. Hanya untuk server.
import "server-only";
import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { buatToken, bacaToken, NAMA_COOKIE, LAMA_SESI } from "./token.js";

export async function ambilSesi() {
  const cookieStore = await cookies();
  return bacaToken(cookieStore.get(NAMA_COOKIE)?.value);
}

export async function simpanSesi(nama) {
  const cookieStore = await cookies();
  cookieStore.set(NAMA_COOKIE, await buatToken({ nama }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: LAMA_SESI,
  });
}

export async function hapusSesi() {
  const cookieStore = await cookies();
  cookieStore.delete(NAMA_COOKIE);
}

export function cocokKredensial(nama, sandi) {
  const sama = (a, b) => {
    const x = Buffer.from(String(a));
    const y = Buffer.from(String(b ?? ""));
    return x.length === y.length && timingSafeEqual(x, y);
  };
  return sama(nama, process.env.ADMIN_USERNAME) && sama(sandi, process.env.ADMIN_PASSWORD);
}