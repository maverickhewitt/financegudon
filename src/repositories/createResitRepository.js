/** Muat naik fail resit ke Supabase Storage (baldi `resit`). */
export const createResitRepository = (client) => ({
  async muatNaik(fail) {
    const sambungan = fail.name.split(".").pop();
    const laluan = `${Date.now()}_${Math.random().toString(36).substring(7)}.${sambungan}`;
    const { error } = await client.storage.from("resit").upload(laluan, fail);
    if (error) throw error;
    return client.storage.from("resit").getPublicUrl(laluan).data.publicUrl;
  },
});
