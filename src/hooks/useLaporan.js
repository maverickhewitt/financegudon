import { useState } from "react";
import { laporanRepository } from "../repositories";

export const useLaporan = () => {
  const [dataLaporan, setDataLaporan] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLaporan = async (tahun, bulan) => {
    try {
      setLoading(true);
      setError(null);

      // Paparan ini dikira secara automatik di Supabase
      setDataLaporan(await laporanRepository.senarai(tahun, bulan));
    } catch (err) {
      console.error("Ralat menjana laporan:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    dataLaporan,
    loading,
    error,
    janaLaporan: fetchLaporan,
  };
};
