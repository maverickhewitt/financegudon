-- Undur 0002. AMARAN: sejarah audit akan hilang; eksport dahulu jika perlu.
begin;
drop trigger if exists trg_jejak_audit on buku_tunai;
drop trigger if exists trg_kunci_rekod on buku_tunai;
drop function if exists catat_jejak_audit();
drop function if exists kunci_rekod_disahkan();
drop table if exists jejak_audit;
commit;
