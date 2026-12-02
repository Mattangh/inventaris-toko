import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useDebounce } from "@/hooks/useDebounce";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useFetch } from "@/hooks/useFetch";

describe("useDebounce", () => {
  afterEach(() => vi.useRealTimers());

  it("baru memperbarui nilai setelah jeda tanpa perubahan", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ nilai }) => useDebounce(nilai, 300), {
      initialProps: { nilai: "s" },
    });
    rerender({ nilai: "sa" });
    rerender({ nilai: "sab" });
    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe("s");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("sab");
  });
});

describe("useLocalStorage", () => {
  afterEach(() => window.localStorage.clear());

  it("memakai nilai awal lalu menyimpan perubahan sebagai JSON", () => {
    const { result } = renderHook(() => useLocalStorage("uji:angka", [1, 2]));
    expect(result.current[0]).toEqual([1, 2]);
    act(() => result.current[1]([1, 2, 3]));
    expect(JSON.parse(window.localStorage.getItem("uji:angka"))).toEqual([1, 2, 3]);
  });

  it("membaca nilai yang sudah tersimpan", () => {
    window.localStorage.setItem("uji:nama", JSON.stringify("Budi"));
    const { result } = renderHook(() => useLocalStorage("uji:nama", "awal"));
    expect(result.current[0]).toBe("Budi");
  });

  it("JSON rusak di localStorage -> kembali ke nilai awal", () => {
    window.localStorage.setItem("uji:rusak", "{bukan json");
    const { result } = renderHook(() => useLocalStorage("uji:rusak", 0));
    expect(result.current[0]).toBe(0);
  });
});

describe("useFetch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("berhasil memuat data JSON", async () => {
    const dataContoh = [{ id: 1, nama: "Buku Tulis" }];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => dataContoh,
      }),
    );

    const { result } = renderHook(() => useFetch("/data/barang.json"));
    expect(result.current.memuat).toBe(true);

    await waitFor(() => expect(result.current.memuat).toBe(false));
    expect(result.current.data).toEqual(dataContoh);
    expect(result.current.galat).toBeFalsy();
  });

  it("menangani galat ketika fetch gagal (status HTTP tidak ok)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }),
    );

    const { result } = renderHook(() => useFetch("/data/barang.json"));

    await waitFor(() => expect(result.current.memuat).toBe(false));
    expect(result.current.galat).toBeTruthy();
  });

  it("menangani galat jaringan (promise ditolak)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Jaringan terputus")));

    const { result } = renderHook(() => useFetch("/data/barang.json"));

    await waitFor(() => expect(result.current.memuat).toBe(false));
    expect(result.current.galat).toBeTruthy();
  });
});
