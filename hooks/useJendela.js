"use client";
import { useEffect, useState } from "react";

/** Mengembalikan lebar jendela browser saat ini (event resize + cleanup). */
export function useJendela() {
  const [lebar, setLebar] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 1024));

  useEffect(() => {
    function tanganiUbahUkuran() {
      setLebar(window.innerWidth);
    }

    tanganiUbahUkuran();
    window.addEventListener("resize", tanganiUbahUkuran);
    return () => window.removeEventListener("resize", tanganiUbahUkuran);
  }, []);

  return lebar;
}
