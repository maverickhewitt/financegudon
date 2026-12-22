/** Akses data bagi jadual `app_settings` termasuk langganan masa nyata. */
export const createTetapanRepository = (client) => ({
  async modDemo() {
    const { data } = await client
      .from("app_settings")
      .select("value")
      .eq("key", "is_demo_mode")
      .single();
    return data ? data.value : false;
  },

  /** Memulangkan fungsi untuk berhenti melanggan. */
  pantauModDemo(panggilBalik) {
    const saluran = client
      .channel("public:app_settings")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "app_settings",
          filter: "key=eq.is_demo_mode",
        },
        (payload) => {
          if (payload.new) panggilBalik(payload.new.value);
        },
      )
      .subscribe();
    return () => client.removeChannel(saluran);
  },
});
