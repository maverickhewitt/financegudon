const LABEL = {
  tarikh: "Tarikh",
  jenis: "Jenis",
  kaedah: "Kaedah",
  jumlah: "Jumlah (RM)",
  keterangan: "Keterangan",
  tabung_id: "Tabung",
  no_dokumen: "No. Dokumen",
  pemohon: "Penerima",
  rujukan_bank: "Rujukan Bank",
  url_resit: "Resit",
  disemak_bendahari: "Semakan Bendahari",
  disahkan_pengerusi: "Pengesahan Pengerusi",
};

const papar = (nilai) => {
  if (nilai === true) return "Ya";
  if (nilai === false) return "Tidak";
  return nilai === null || nilai === undefined || nilai === "" ? "-" : String(nilai);
};

/** Senaraikan medan yang berubah antara dua versi rekod. */
export const bezaAudit = (lama, baru) => {
  if (!lama || !baru) return [];
  return Object.keys(LABEL)
    .filter((medan) => papar(lama[medan]) !== papar(baru[medan]))
    .map((medan) => ({
      label: LABEL[medan],
      dari: papar(lama[medan]),
      kepada: papar(baru[medan]),
    }));
};
