const LAJUR_TRANSAKSI = `
  id,
  tarikh,
  jenis,
  jumlah,
  keterangan,
  tabung_id,
  url_resit,
  no_dokumen,
  kaedah,
  rujukan_bank,
  pemohon,
  disemak_bendahari,
  disahkan_pengerusi,
  tabung ( nama )
`;

/** Semua akses data bagi jadual `buku_tunai`. Melontar ralat jika gagal. */
export const createBukuTunaiRepository = (client) => ({
  async senarai() {
    const { data, error } = await client
      .from("buku_tunai")
      .select(LAJUR_TRANSAKSI)
      .order("tarikh", { ascending: false })
      .order("dibuat_pada", { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async tambah(senaraiRekod) {
    const { error } = await client.from("buku_tunai").insert(senaraiRekod);
    if (error) throw error;
  },

  async kemaskini(id, perubahan) {
    const { error } = await client
      .from("buku_tunai")
      .update(perubahan)
      .eq("id", id);
    if (error) throw error;
  },

  async padam(id) {
    const { error } = await client.from("buku_tunai").delete().eq("id", id);
    if (error) throw error;
  },
});
