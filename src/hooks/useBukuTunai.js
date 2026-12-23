import { useState, useEffect } from "react";
import { bukuTunaiRepository } from "../repositories";

export const useBukuTunai = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);

      setTransactions(await bukuTunaiRepository.senarai());
    } catch (err) {
      console.error("Ralat ambil Buku Tunai:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  // Semua rekod dihantar dalam satu INSERT: sama ada semua disimpan atau tiada.
  const addTransactions = async (senaraiRekod) => {
    try {
      await bukuTunaiRepository.tambah(senaraiRekod);

      await fetchTransactions();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateTransaction = async (id, updatedData) => {
    try {
      await bukuTunaiRepository.kemaskini(id, updatedData);

      await fetchTransactions();
      return { success: true };
    } catch (err) {
      console.error("Ralat mengemaskini transaksi:", err.message);
      return { success: false, error: err.message };
    }
  };

  // 🔥 FUNGSI BARU: Padam Transaksi
  const deleteTransaction = async (id) => {
    try {
      await bukuTunaiRepository.padam(id);

      await fetchTransactions();
      return { success: true };
    } catch (err) {
      console.error("Ralat memadam transaksi:", err.message);
      return { success: false, error: err.message };
    }
  };

  const verifyTransactionBendahari = async (id, status = true) => {
    try {
      await bukuTunaiRepository.kemaskini(id, { disemak_bendahari: status });

      await fetchTransactions();
      return { success: true };
    } catch (err) {
      console.error("Ralat pengesahan Bendahari:", err.message);
      return { success: false, error: err.message };
    }
  };

  const verifyTransactionPengerusi = async (id, status = true) => {
    try {
      await bukuTunaiRepository.kemaskini(id, { disahkan_pengerusi: status });

      await fetchTransactions();
      return { success: true };
    } catch (err) {
      console.error("Ralat kelulusan Pengerusi:", err.message);
      return { success: false, error: err.message };
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  return {
    transactions,
    loading,
    error,
    addTransactions,
    updateTransaction,
    deleteTransaction, // Ekspot fungsi baru
    verifyTransactionBendahari,
    verifyTransactionPengerusi,
    refreshTransactions: fetchTransactions,
  };
};
