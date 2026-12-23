import test from "node:test";
import assert from "node:assert/strict";
import { createBukuTunaiRepository } from "../src/repositories/createBukuTunaiRepository.js";
import { createLaporanRepository } from "../src/repositories/createLaporanRepository.js";
import { createTabungRepository } from "../src/repositories/createTabungRepository.js";

// Klien palsu: merekod setiap panggilan berantai dan memulangkan `hasil`.
const klienPalsu = (hasil = { data: [], error: null }) => {
  const panggilan = [];
  const rantai = new Proxy(
    {},
    {
      get: (_sasaran, nama) => {
        if (nama === "then") return (selesai) => selesai(hasil);
        return (...args) => {
          panggilan.push([nama, ...args]);
          return rantai;
        };
      },
    },
  );
  return { klien: rantai, panggilan };
};

test("buku tunai: senarai disusun ikut tarikh kemudian masa dibuat", async () => {
  const { klien, panggilan } = klienPalsu({ data: null, error: null });
  assert.deepEqual(await createBukuTunaiRepository(klien).senarai(), []);
  assert.deepEqual(
    panggilan.filter(([n]) => n === "order").map(([, lajur]) => lajur),
    ["tarikh", "dibuat_pada"],
  );
});

test("buku tunai: kemaskini hanya menyentuh id yang diberi", async () => {
  const { klien, panggilan } = klienPalsu();
  await createBukuTunaiRepository(klien).kemaskini("abc", { jumlah: 5 });
  assert.deepEqual(panggilan, [
    ["from", "buku_tunai"],
    ["update", { jumlah: 5 }],
    ["eq", "id", "abc"],
  ]);
});

test("ralat Supabase dilontar, tidak ditelan", async () => {
  const { klien } = klienPalsu({ data: null, error: new Error("gagal") });
  await assert.rejects(createBukuTunaiRepository(klien).padam("abc"), /gagal/);
});

test("tabung: nama dan penerangan dibuang ruang kosong", async () => {
  const { klien, panggilan } = klienPalsu();
  await createTabungRepository(klien).tambah("  Jumaat ", " Mingguan ");
  assert.deepEqual(panggilan[1], [
    "insert",
    [{ nama: "Jumaat", penerangan: "Mingguan" }],
  ]);
});

test("laporan: tapisan bulan hanya digunakan apabila bulan dipilih", async () => {
  const tahunan = klienPalsu();
  await createLaporanRepository(tahunan.klien).senarai("2026", "semua");
  assert.equal(tahunan.panggilan.filter(([n]) => n === "eq").length, 1);

  const bulanan = klienPalsu();
  await createLaporanRepository(bulanan.klien).senarai("2026", "6");
  assert.deepEqual(bulanan.panggilan.at(-1), ["eq", "bulan", 6]);
});
