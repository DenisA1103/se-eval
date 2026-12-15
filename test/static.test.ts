import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { countSuppressions } from "../src/collectors/static.js";

describe("countSuppressions", () => {
  const dir = mkdtempSync(join(tmpdir(), "se-eval-static-"));

  it("zählt any in TypeScript als Typ-Umgehung", () => {
    writeFileSync(join(dir, "a.ts"), "export const x: any = 1;\n// eslint-disable-next-line\nexport const y = 2;\n");
    const r = countSuppressions(dir, ["a.ts"]);
    expect(r.any).toBe(1);
    expect(r.eslintDisable).toBe(1);
  });

  it("zählt in JavaScript einen Bezeichner namens any nicht, eslint-disable aber schon", () => {
    writeFileSync(
      join(dir, "b.js"),
      "const any = require('x');\n/* eslint-disable */\nmodule.exports = { any };\n",
    );
    writeFileSync(join(dir, "c.jsx"), "export const C = () => <div>{/* eslint-disable-line */}</div>;\n");
    const r = countSuppressions(dir, ["b.js", "c.jsx"]);
    expect(r.any).toBe(0);
    expect(r.eslintDisable).toBe(2);
    expect(r.total).toBe(2);
  });
});
