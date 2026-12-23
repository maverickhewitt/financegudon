const bundar = (nilai) => Math.round(nilai * 100) / 100;

/**
 * Baki tabung yang boleh digunakan untuk sesuatu rekod.
 * Semasa mengedit, kesan rekod asal dikeluarkan dahulu daripada baki; jika
 * tidak, jumlah lama akan ditolak dua kali.
 */
export const kiraBakiTersedia = ({ tabung, kaedah, editData }) => {
  if (!tabung) return 0;
  const baki = Number(
    (kaedah === "cash" ? tabung.baki_tunai : tabung.baki_bank) || 0,
  );
  const rekodAsalDalamBaki =
    editData &&
    editData.tabung_id === (tabung.tabung_id || tabung.id) &&
    editData.kaedah === kaedah;
  if (!rekodAsalDalamBaki) return bundar(baki);

  const asal = Number(editData.jumlah || 0);
  return bundar(editData.jenis === "keluar" ? baki + asal : baki - asal);
};

/** Bahagikan jumlah bayaran antara tabung utama dan tabung bantuan. */
export const kiraPecahan = ({ jenis, jumlah, bakiTersedia }) => {
  const nilai = bundar(Number(jumlah) || 0);
  if (jenis !== "keluar" || nilai <= bakiTersedia) {
    return { memerlukanBantuan: false, utama: nilai, bantuan: 0 };
  }
  const utama = Math.max(bakiTersedia, 0);
  return { memerlukanBantuan: true, utama, bantuan: bundar(nilai - utama) };
};

/**
 * Hasilkan senarai rekod untuk disimpan dalam SATU operasi.
 * Jumlah semua rekod sentiasa sama dengan jumlah yang dimasukkan pengguna.
 */
export const binaRekodTransaksi = ({
  asas,
  tabungId,
  tabungBantuanId,
  pecahan,
}) => {
  const { memerlukanBantuan, utama, bantuan } = pecahan;
  if (!memerlukanBantuan) {
    return [{ ...asas, tabung_id: tabungId, jumlah: utama }];
  }
  if (utama === 0) {
    return [{ ...asas, tabung_id: tabungBantuanId, jumlah: bantuan }];
  }
  return [
    {
      ...asas,
      tabung_id: tabungId,
      jumlah: utama,
      keterangan: `${asas.keterangan} (Pecahan Bahagian 1)`,
    },
    {
      ...asas,
      tabung_id: tabungBantuanId,
      jumlah: bantuan,
      keterangan: `${asas.keterangan} (Suntikan Bantuan Berkembar)`,
    },
  ];
};
