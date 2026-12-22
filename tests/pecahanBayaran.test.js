import test from "node:test";
import assert from "node:assert/strict";
import {
  binaRekodTransaksi,
  kiraBakiTersedia,
  kiraPecahan,
} from "../src/utils/pecahanBayaran.js";

const asas = { jenis: "keluar", kaedah: "cash", keterangan: "Beli karpet" };
const jumlahkan = (rekod) => rekod.reduce((j, r) => j + r.jumlah, 0);

test("bayaran dalam baki menghasilkan satu rekod", () => {
  const pecahan = kiraPecahan({ jenis: "keluar", jumlah: "150", bakiTersedia: 200 });
  const rekod = binaRekodTransaksi({ asas, tabungId: "A", pecahan });
  assert.deepEqual(rekod, [{ ...asas, tabung_id: "A", jumlah: 150 }]);
});

test("bayaran melebihi baki dipecahkan tanpa kehilangan wang", () => {
  const pecahan = kiraPecahan({ jenis: "keluar", jumlah: "450", bakiTersedia: 200 });
  const rekod = binaRekodTransaksi({ asas, tabungId: "A", tabungBantuanId: "B", pecahan });
  assert.deepEqual(rekod.map((r) => [r.tabung_id, r.jumlah]), [["A", 200], ["B", 250]]);
  assert.equal(jumlahkan(rekod), 450);
});

test("baki sifar atau negatif: tabung bantuan menanggung semuanya", () => {
  for (const bakiTersedia of [0, -50]) {
    const pecahan = kiraPecahan({ jenis: "keluar", jumlah: 80, bakiTersedia });
    const rekod = binaRekodTransaksi({ asas, tabungId: "A", tabungBantuanId: "B", pecahan });
    assert.deepEqual(rekod.map((r) => [r.tabung_id, r.jumlah]), [["B", 80]]);
  }
});

test("terimaan tidak sekali-kali dipecahkan", () => {
  assert.equal(
    kiraPecahan({ jenis: "masuk", jumlah: 999, bakiTersedia: 0 }).memerlukanBantuan,
    false,
  );
});

test("sen dibundarkan dengan tepat", () => {
  const p = kiraPecahan({ jenis: "keluar", jumlah: 100.1, bakiTersedia: 33.35 });
  assert.equal(p.bantuan, 66.75);
});

test("semasa edit, jumlah asal dipulangkan ke baki dahulu", () => {
  const tabung = { tabung_id: "A", baki_tunai: 200, baki_bank: 0 };
  const editData = { tabung_id: "A", kaedah: "cash", jenis: "keluar", jumlah: 300 };
  assert.equal(kiraBakiTersedia({ tabung, kaedah: "cash", editData }), 500);
  assert.equal(kiraBakiTersedia({ tabung, kaedah: "bank", editData }), 0);
  assert.equal(kiraBakiTersedia({ tabung, kaedah: "cash", editData: null }), 200);
});
