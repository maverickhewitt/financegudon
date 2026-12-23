/** Akses data bagi paparan `v_laporan_berkala`. */
export const createLaporanRepository = (client) => ({
  async senarai(tahun, bulan) {
    let query = client
      .from("v_laporan_berkala")
      .select("*")
      .eq("tahun", parseInt(tahun));

    // Jika bulan dipilih (bukan kesemua tahunan)
    if (bulan && bulan !== "semua") {
      query = query.eq("bulan", parseInt(bulan));
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },
});
