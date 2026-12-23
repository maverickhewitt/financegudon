// Satu-satunya pintu masuk ke Supabase bagi lapisan hook dan UI.
import { supabase } from "../lib/supabaseClient";
import { createAuthRepository } from "./createAuthRepository";
import { createBukuTunaiRepository } from "./createBukuTunaiRepository";
import { createLaporanRepository } from "./createLaporanRepository";
import { createResitRepository } from "./createResitRepository";
import { createTabungRepository } from "./createTabungRepository";
import { createTetapanRepository } from "./createTetapanRepository";

export const authRepository = createAuthRepository(supabase);
export const bukuTunaiRepository = createBukuTunaiRepository(supabase);
export const laporanRepository = createLaporanRepository(supabase);
export const resitRepository = createResitRepository(supabase);
export const tabungRepository = createTabungRepository(supabase);
export const tetapanRepository = createTetapanRepository(supabase);
