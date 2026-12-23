/** Akses data bagi jadual `tabung` dan paparan `v_baki_tabung`. */
export const createTabungRepository = (client) => ({
  async senarai() {
    const { data, error } = await client
      .from("tabung")
      .select("*")
      .order("nama", { ascending: true });
    if (error) throw error;
    return data;
  },

  async senaraiBaki() {
    const { data, error } = await client.from("v_baki_tabung").select("*");
    if (error) throw error;
    return data;
  },

  async senaraiAliran() {
    const { data, error } = await client
      .from("buku_tunai")
      .select("tabung_id, jenis, kaedah, jumlah");
    if (error) throw error;
    return data;
  },

  async tambah(nama, penerangan) {
    const { error } = await client
      .from("tabung")
      .insert([{ nama: nama.trim(), penerangan: penerangan.trim() }]);
    if (error) throw error;
  },

  async kemaskini(id, nama, penerangan) {
    const { error } = await client
      .from("tabung")
      .update({ nama: nama.trim(), penerangan: penerangan.trim() })
      .eq("id", id);
    if (error) throw error;
  },

  async padam(id) {
    const { error } = await client.from("tabung").delete().eq("id", id);
    if (error) throw error;
  },
});
