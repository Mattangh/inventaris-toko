import { Minus, Package, Plus, Trash2 } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import LabelStok from "./LabelStok";
import Tombol from "./Tombol";

export default function KartuBarang({ barang, onHapus, onUbahStok }) {
  const { id, kode, nama, harga, stok, satuan } = barang;
  const habis = stok === 0;

  return (
    <article
      className={`flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 ${habis ? "opacity-60" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <Package className="text-teal-700" aria-hidden="true" />
        <LabelStok stok={stok} />
      </div>

      <div>
        <p className="text-xs text-slate-500">{kode}</p>
        <h3 className="font-semibold">{nama}</h3>
      </div>

      <p className="text-lg font-bold">
        {formatRupiah(harga)} <span className="text-sm font-normal text-slate-500">/ {satuan}</span>
      </p>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-1">
          <Tombol
            type="button"
            varian="netral"
            aria-label={`Kurangi stok ${nama}`}
            disabled={habis}
            onClick={() => onUbahStok(id, -1)}
          >
            <Minus size={14} aria-hidden="true" />
          </Tombol>
          <Tombol type="button" varian="netral" aria-label={`Tambah stok ${nama}`} onClick={() => onUbahStok(id, 1)}>
            <Plus size={14} aria-hidden="true" />
          </Tombol>
        </div>

        <Tombol type="button" varian="bahaya" ikon={Trash2} onClick={() => onHapus(id)}>
          Hapus
        </Tombol>
      </div>
    </article>
  );
}
