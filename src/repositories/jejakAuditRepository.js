import { supabase } from "../lib/supabaseClient";

/** Baca sejarah perubahan satu transaksi (jadual `jejak_audit`, skema v2). */
export const jejakAuditRepository = {
  async senarai(transaksiId) {
    const { data, error } = await supabase
      .from("jejak_audit")
      .select("id, tindakan, data_lama, data_baru, oleh, pada")
      .eq("transaksi_id", transaksiId)
      .order("pada", { ascending: false });
    if (error) throw error;
    return data || [];
  },
};
