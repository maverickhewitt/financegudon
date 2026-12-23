-- 0001_baseline_v1.sql
-- Skema v1 yang DIPULIHKAN daripada kod sumber (tag v1.0), bukan eksport dari Supabase.
-- Recovered schema: every column below is referenced by a query in src/ at v1.0.
-- Data types are inferred from usage. Do NOT run this on the live database;
-- it exists so a fresh/test environment can be rebuilt.

create table if not exists tabung (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null,
  penerangan  text,
  dibuat_pada timestamptz not null default now()
);

create table if not exists buku_tunai (
  id                 uuid primary key default gen_random_uuid(),
  tabung_id          uuid references tabung(id),
  tarikh             date not null,
  jenis              text not null check (jenis in ('masuk','keluar')),
  kaedah             text not null default 'cash' check (kaedah in ('cash','bank')),
  jumlah             numeric(12,2) not null,
  keterangan         text,
  no_dokumen         text,
  pemohon            text,
  rujukan_bank       text,
  url_resit          text,
  disemak_bendahari  boolean not null default false,
  disahkan_pengerusi boolean not null default false,
  dibuat_pada        timestamptz not null default now()
);

create table if not exists app_settings (
  key   text primary key,
  value boolean not null default false
);

create or replace view v_baki_tabung as
select t.id as tabung_id, t.nama as nama_tabung, t.penerangan,
       coalesce(sum(b.jumlah) filter (where b.jenis = 'masuk'), 0)  as total_masuk,
       coalesce(sum(b.jumlah) filter (where b.jenis = 'keluar'), 0) as total_keluar,
       coalesce(sum(case b.jenis when 'masuk' then b.jumlah else -b.jumlah end), 0) as baki_semasa
from tabung t left join buku_tunai b on b.tabung_id = t.id
group by t.id, t.nama, t.penerangan;

create or replace view v_laporan_berkala as
select b.tabung_id, t.nama as nama_tabung,
       extract(year  from b.tarikh)::int as tahun,
       extract(month from b.tarikh)::int as bulan,
       coalesce(sum(b.jumlah) filter (where b.jenis = 'masuk'), 0)  as total_masuk,
       coalesce(sum(b.jumlah) filter (where b.jenis = 'keluar'), 0) as total_keluar,
       coalesce(sum(case b.jenis when 'masuk' then b.jumlah else -b.jumlah end), 0) as baki_bersih
from buku_tunai b left join tabung t on t.id = b.tabung_id
group by b.tabung_id, t.nama, 3, 4;
