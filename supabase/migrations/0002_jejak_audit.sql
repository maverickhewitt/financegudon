-- 0002_jejak_audit.sql   (skema v1 -> v2, CR-03)
-- Aditif sahaja: tiada lajur sedia ada diubah, tiada data dipindahkan.
-- Undur: supabase/rollback/0002_jejak_audit_down.sql

begin;

create table if not exists jejak_audit (
  id           bigint generated always as identity primary key,
  transaksi_id uuid not null,               -- tiada FK: sejarah kekal selepas padam
  tindakan     text not null check (tindakan in ('INSERT','UPDATE','DELETE')),
  data_lama    jsonb,
  data_baru    jsonb,
  oleh         text,
  pada         timestamptz not null default now()
);

create index if not exists idx_jejak_audit_transaksi
  on jejak_audit (transaksi_id, pada desc);

-- 1. Rekod yang telah disahkan Pengerusi dikunci di peringkat pangkalan data.
create or replace function kunci_rekod_disahkan() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.disahkan_pengerusi then
    raise exception 'Rekod telah disahkan Pengerusi dan dikunci.'
      using errcode = 'P0001';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

drop trigger if exists trg_kunci_rekod on buku_tunai;
create trigger trg_kunci_rekod
  before update or delete on buku_tunai
  for each row execute function kunci_rekod_disahkan();

-- 2. Setiap perubahan dicatat secara automatik.
create or replace function catat_jejak_audit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into jejak_audit (transaksi_id, tindakan, data_lama, data_baru, oleh)
  values (
    case when tg_op = 'DELETE' then old.id else new.id end,
    tg_op,
    case when tg_op = 'INSERT' then null else to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else to_jsonb(new) end,
    coalesce(auth.jwt() ->> 'email', 'sistem')
  );
  return null;
end $$;

drop trigger if exists trg_jejak_audit on buku_tunai;
create trigger trg_jejak_audit
  after insert or update or delete on buku_tunai
  for each row execute function catat_jejak_audit();

-- 3. Pengguna log masuk boleh membaca, tetapi tiada sesiapa boleh mengubah.
alter table jejak_audit enable row level security;
revoke all on jejak_audit from anon, authenticated;
grant select on jejak_audit to authenticated;
drop policy if exists jejak_audit_baca on jejak_audit;
create policy jejak_audit_baca on jejak_audit
  for select to authenticated using (true);

commit;
