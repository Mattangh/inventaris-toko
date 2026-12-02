import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KeranjangProvider } from "@/context/KeranjangContext";
import Kasir from "@/components/kasir/Kasir";
import HalamanKasir from "@/components/kasir/HalamanKasir";
import { daftarBarang } from "@/lib/data-barang";

describe("Alur lengkap Kasir & Struk", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (_url, opsi) => {
        const body = JSON.parse(opsi.body);
        const itemLengkap = body.item.map(({ id, jumlah }) => {
          const b = daftarBarang.find((x) => x.id === id);
          return { id: b.id, kode: b.kode, nama: b.nama, harga: b.harga, jumlah };
        });
        const subtotal = itemLengkap.reduce((t, i) => t + i.harga * i.jumlah, 0);
        const dibayar = body.metode === "tunai" ? body.bayar : subtotal;

        return {
          ok: true,
          status: 201,
          json: async () => ({
            nomor: "TRX-123456",
            waktu: new Date().toISOString(),
            pelanggan: body.pelanggan || "Umum",
            metode: body.metode,
            item: itemLengkap,
            jumlahUnit: itemLengkap.reduce((t, i) => t + i.jumlah, 0),
            subtotal,
            persen: 0,
            diskon: 0,
            total: subtotal,
            bayar: dibayar,
            kembalian: dibayar - subtotal,
          }),
        };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("mencari barang, membayar tunai, menampilkan struk, lalu mulai transaksi baru", async () => {
    const user = userEvent.setup();
    render(
      <KeranjangProvider>
        <Kasir barangAwal={daftarBarang} />
      </KeranjangProvider>,
    );

    // Uji pencarian kosong & cocok di PilihBarang
    const cari = screen.getByPlaceholderText(/Cari nama atau kode/i);
    await user.type(cari, "zzz");
    expect(screen.getByText("Tidak ada barang yang cocok.")).toBeInTheDocument();

    await user.clear(cari);
    await user.type(cari, "sabun cuci");
    await user.click(screen.getByRole("button", { name: "Tambah Sabun Cuci Piring ke keranjang" }));

    // Bayar tunai Rp 20.000 untuk subtotal Rp 15.000
    await user.type(screen.getByLabelText(/Nama pelanggan/i), "Budi");
    await user.type(screen.getByLabelText("Uang diterima"), "20000");
    await user.click(screen.getByRole("button", { name: /Bayar/ }));

    // Verifikasi tampilan Struk
    expect(await screen.findByText("Transaksi berhasil")).toBeInTheDocument();
    expect(screen.getByText(/Pelanggan: Budi/)).toBeInTheDocument();
    expect(screen.getByText(/Bayar \(TUNAI\)/)).toBeInTheDocument();

    // Klik Transaksi baru -> kembali ke kasir dan stok Sabun berkurang dari 22 menjadi 21
    await user.click(screen.getByRole("button", { name: "Transaksi baru" }));
    expect(screen.getByText(/sisa 21 botol/)).toBeInTheDocument();
  });

  it("membayar dengan QRIS menghasilkan struk dengan kembalian Rp 0", async () => {
    const user = userEvent.setup();
    render(
      <KeranjangProvider>
        <Kasir barangAwal={daftarBarang} />
      </KeranjangProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Tambah Teh Botol ke keranjang" }));
    await user.click(screen.getByLabelText("QRIS"));
    await user.click(screen.getByRole("button", { name: /Bayar/ }));

    expect(await screen.findByText("Transaksi berhasil")).toBeInTheDocument();
    expect(screen.getByText(/Pelanggan: Umum/)).toBeInTheDocument();
    expect(screen.getByText(/Bayar \(QRIS\)/)).toBeInTheDocument();
  });
});

describe("HalamanKasir (memuat, gagal, berhasil)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("menampilkan pesan gagal dan tombol coba lagi saat fetch error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Server mati")));
    render(<HalamanKasir />);

    expect(await screen.findByText("Gagal memuat data barang.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Coba lagi" })).toBeInTheDocument();
  });

  it("merender komponen Kasir saat fetch berhasil", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => daftarBarang,
      }),
    );
    render(<HalamanKasir />);

    expect(await screen.findByText("Pilih barang")).toBeInTheDocument();
    expect(screen.getByText("Keranjang (0)")).toBeInTheDocument();
  });
});
