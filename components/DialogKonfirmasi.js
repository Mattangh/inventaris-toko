"use client";
import Tombol from "./Tombol";

export default function DialogKonfirmasi({ judul, pesan, onYa, onBatal }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={judul}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <h2 className="text-lg font-bold text-slate-900">{judul}</h2>
        <p className="text-sm text-slate-600">{pesan}</p>
        <div className="flex justify-end gap-2 pt-2">
          <Tombol type="button" varian="garis" onClick={onBatal}>
            Batal
          </Tombol>
          <Tombol type="button" onClick={onYa}>
            Ya, hapus
          </Tombol>
        </div>
      </div>
    </div>
  );
}