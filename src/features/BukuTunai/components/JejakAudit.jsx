import { useEffect, useState } from "react";
import { jejakAuditRepository } from "../../../repositories/jejakAuditRepository";
import { bezaAudit } from "../../../utils/bezaAudit";

const TAJUK = {
  INSERT: "Rekod dicipta",
  UPDATE: "Rekod dikemaskini",
  DELETE: "Rekod dipadam",
};

export const JejakAudit = ({ transaksiId }) => {
  const [keadaan, setKeadaan] = useState({ memuat: true, senarai: [], ralat: "" });

  useEffect(() => {
    let aktif = true;
    jejakAuditRepository
      .senarai(transaksiId)
      .then((senarai) => aktif && setKeadaan({ memuat: false, senarai, ralat: "" }))
      .catch((err) => {
        console.error("Ralat jejak audit:", err.message);
        if (aktif)
          setKeadaan({
            memuat: false,
            senarai: [],
            ralat: "Jejak audit tidak dapat dimuatkan. Pastikan migrasi 0002 telah dijalankan.",
          });
      });
    return () => {
      aktif = false;
    };
  }, [transaksiId]);

  if (keadaan.memuat)
    return <p className="text-gray-500 font-semibold animate-pulse">Memuatkan sejarah...</p>;

  if (keadaan.ralat)
    return (
      <p className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-rose-700 font-semibold text-sm">
        {keadaan.ralat}
      </p>
    );

  if (keadaan.senarai.length === 0)
    return (
      <p className="text-gray-500 font-medium text-sm">
        Tiada perubahan dicatatkan. Rekod ini mungkin dicipta sebelum jejak audit diaktifkan.
      </p>
    );

  return (
    <ol className="flex flex-col gap-3">
      {keadaan.senarai.map((log) => (
        <li key={log.id} className="border border-gray-200 rounded-xl p-4">
          <div className="font-bold text-gray-900">{TAJUK[log.tindakan]}</div>
          <div className="text-xs text-gray-500 font-medium">
            {new Date(log.pada).toLocaleString("ms-MY")} oleh {log.oleh}
          </div>
          {bezaAudit(log.data_lama, log.data_baru).map((b) => (
            <div key={b.label} className="text-sm mt-2 text-gray-700">
              <strong>{b.label}:</strong> <s className="text-rose-600">{b.dari}</s>{" "}
              &rarr; <span className="text-emerald-700 font-bold">{b.kepada}</span>
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
};
