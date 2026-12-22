import test from "node:test";
import assert from "node:assert/strict";
import { bezaAudit } from "../src/utils/bezaAudit.js";

test("hanya medan yang berubah disenaraikan", () => {
  assert.deepEqual(
    bezaAudit(
      { jumlah: 300, pemohon: null, disemak_bendahari: false },
      { jumlah: 350, pemohon: "", disemak_bendahari: true },
    ),
    [
      { label: "Jumlah (RM)", dari: "300", kepada: "350" },
      { label: "Semakan Bendahari", dari: "Tidak", kepada: "Ya" },
    ],
  );
});

test("rekod baru atau dipadam tiada perbandingan", () => {
  assert.deepEqual(bezaAudit(null, { jumlah: 1 }), []);
});
