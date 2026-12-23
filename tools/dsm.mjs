// Usage: node tools/dsm.mjs graph.json
// Turns dependency-cruiser JSON into a Dependency Structure Matrix (Markdown).
// Cell (row, column) = number of imports from the row package to the column package.
import { readFileSync } from "node:fs";

const PACKAGES = [
  ["app", /^src\/(App|main)\.jsx/],
  ["features", /^src\/features\//],
  ["layout", /^src\/components\/Layout/],
  ["ui", /^src\/components\/ui\//],
  ["hooks", /^src\/hooks\//],
  ["repositories", /^src\/repositories\//],
  ["utils", /^src\/utils\//],
  ["lib", /^src\/lib\//],
];
const packageOf = (path) => PACKAGES.find(([, re]) => re.test(path))?.[0];

const { modules } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const present = PACKAGES.map(([n]) => n).filter((n) =>
  modules.some((m) => packageOf(m.source) === n),
);
const cell = {};
for (const m of modules)
  for (const d of m.dependencies) {
    const [a, b] = [packageOf(m.source), packageOf(d.resolved)];
    if (a && b) cell[`${a}>${b}`] = (cell[`${a}>${b}`] ?? 0) + 1;
  }

console.log(`| from \\ to | ${present.join(" | ")} |`);
console.log(`|---|${present.map(() => "---").join("|")}|`);
for (const a of present)
  console.log(`| ${a} | ${present.map((b) => cell[`${a}>${b}`] ?? ".").join(" | ")} |`);
