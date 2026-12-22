/** Pembalut Supabase Auth: sesi, log masuk dan log keluar. */
export const createAuthRepository = (client) => ({
  async sesiSemasa() {
    const { data } = await client.auth.getSession();
    return data.session;
  },

  /** Memulangkan fungsi untuk berhenti melanggan. */
  pantauSesi(panggilBalik) {
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      panggilBalik(session);
    });
    return () => data.subscription.unsubscribe();
  },

  async logMasuk(email, password) {
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  async logKeluar() {
    await client.auth.signOut();
  },
});
