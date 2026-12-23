/** Peraturan seni bina KK45103. Jalankan: npx dependency-cruiser@17 src */
module.exports = {
  forbidden: [
    { name: "no-circular", severity: "error", from: {}, to: { circular: true } },
    { name: "no-orphans", severity: "warn", from: { orphan: true }, to: {} },
    {
      name: "ui-must-not-touch-supabase",
      comment: "Only src/repositories may import the Supabase client.",
      severity: "error",
      from: { path: "^src/(App|components|features|hooks)" },
      to: { path: "^src/lib/supabaseClient" },
    },
  ],
  options: { doNotFollow: { path: "node_modules" }, includeOnly: "^src" },
};
