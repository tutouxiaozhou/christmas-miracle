import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import assert from "node:assert/strict";
let f = readFileSync("src/hands.ts", "utf8");
const { recognize } = await import(
  "data:text/javascript," +
    encodeURIComponent(
      stripTypeScriptTypes(
        f.slice(f.indexOf("const dist"), f.indexOf("export function hands")),
      ),
    )
);
let p = Array.from({ length: 21 }, () => ({ x: 0.41, y: 0.6 }));
p[0].y = 0.85;
assert.equal(recognize([p]), "tree");
p[8].y = 0.29;
assert.equal(recognize([p]), "write");
p[12] = { x: 0.28, y: 0.31 };
assert.equal(recognize([p]), "snap");
for (let i of [8, 12, 16, 20]) p[i].y = 0.25;
assert.equal(recognize([p]), "cloud");
p[4].y = 0.27;
assert.equal(recognize([p]), "photo");
p[4].y = 0.53;
assert.equal(recognize([p, p.map((v) => ({ ...v, x: v.x + 0.04 }))]), "wish");
p[4].x = 0.498;
p[8].x = 0.497;
assert.equal(recognize([p, p.map((v) => ({ ...v, x: 1 - v.x }))]), "heart");
console.log("7 gesture tests OK");
