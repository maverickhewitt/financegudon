import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const sql = (laluan) =>
  readFile(new URL(`../supabase/${laluan}`, import.meta.url), "utf8");

const TABUNG = "11111111-1111-1111-1111-111111111111";

// PostgreSQL sebenar (WASM) dengan skema `auth` tiruan seperti di Supabase.
const pangkalanV1 = async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create function auth.jwt() returns jsonb language sql
      as $$ select '{"email":"bendahari@contoh.test"}'::jsonb $$;`);
  await db.exec(await sql("migrations/0001_baseline_v1.sql"));
  await db.exec(`
    insert into tabung (id, nama) values ('${TABUNG}', 'Tabung Jumaat');
    insert into buku_tunai (tabung_id, tarikh, jenis, jumlah)
    values ('${TABUNG}', '2026-06-01', 'masuk', 500);`);
  return db;
};

const pangkalanV2 = async () => {
  const db = await pangkalanV1();
  await db.exec(await sql("migrations/0002_jejak_audit.sql"));
  return db;
};

const baki = async (db) =>
  Number((await db.query("select baki_semasa from v_baki_tabung")).rows[0].baki_semasa);

test("v1 -> v2 mengekalkan data dan baki sedia ada", async () => {
  const db = await pangkalanV2();
  assert.equal(await baki(db), 500);
  assert.equal((await db.query("select * from jejak_audit")).rows.length, 0);
});

test("INSERT, UPDATE dan DELETE dicatat bersama pelaku", async () => {
  const db = await pangkalanV2();
  await db.query("delete from buku_tunai");
  await db.query("delete from jejak_audit");
  await db.query(`
    insert into buku_tunai (tabung_id, tarikh, jenis, jumlah)
    values ('${TABUNG}', '2026-06-02', 'masuk', 500)`);
  await db.query("update buku_tunai set jumlah = 450");
  await db.query("delete from buku_tunai");
  const { rows } = await db.query("select * from jejak_audit order by id");
  assert.deepEqual(rows.map((r) => r.tindakan), ["INSERT", "UPDATE", "DELETE"]);
  assert.equal(rows[0].data_lama, null);
  assert.equal(rows[0].data_baru.jumlah, 500);
  assert.equal(rows[1].data_lama.jumlah, 500);
  assert.equal(rows[1].data_baru.jumlah, 450);
  assert.equal(rows[2].oleh, "bendahari@contoh.test");
});

test("rekod yang disahkan tidak boleh diubah atau dipadam", async () => {
  const db = await pangkalanV2();
  await db.query("update buku_tunai set disahkan_pengerusi = true");
  await assert.rejects(db.query("update buku_tunai set jumlah = 1"), /dikunci/);
  await assert.rejects(db.query("delete from buku_tunai"), /dikunci/);
  assert.equal(await baki(db), 500);
});

test("pengguna log masuk boleh baca tetapi tidak boleh ubah jejak audit", async () => {
  const db = await pangkalanV2();
  await db.query("update buku_tunai set jumlah = 450");
  await db.exec("set role authenticated");
  assert.equal((await db.query("select * from jejak_audit")).rows.length, 1);
  await assert.rejects(db.query("delete from jejak_audit"), /permission denied/);
});

test("rollback memulihkan v1 tanpa menyentuh buku tunai", async () => {
  const db = await pangkalanV2();
  await db.exec(await sql("rollback/0002_jejak_audit_down.sql"));
  assert.equal(await baki(db), 500);
  await assert.rejects(db.query("select * from jejak_audit"), /does not exist/);
  await db.query("update buku_tunai set jumlah = 1");
});
