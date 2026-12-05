import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = 16;
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
// const inputLineByLine = input.split("\n");
const programByLetter = input.split("");

// program ['r','b','o'...]
// waypoints pattern "roygbv"
// distance till p[0] + distance till p[1] ... + distance till p[-1]
// const distanceState = {
//   r: { r: 6, o: 1, y: 2, g: 3, b: 4, v: 5 },
//   o: { r: 5, o: 6, y: 1, g: 2, b: 3, v: 4 },
//   y: { r: 4, o: 5, y: 6, g: 1, b: 2, v: 3 },
//   g: { r: 3, o: 4, y: 5, g: 6, b: 1, v: 2 },
//   b: { r: 2, o: 3, y: 4, g: 5, b: 6, v: 1 },
//   v: { r: 1, o: 2, y: 3, g: 4, b: 5, v: 6 }
// }
const patternRaw = "roygbv";
const pattern = patternRaw.split("");

const createDistanceState = (pattern) => {
  return pattern.map((a, ia) => [
    a,
    pattern.map((b, ib) => {
      const diff = ib - ia;
      return [b, diff > 0 ? diff : pattern.length + diff];
    }),
  ]);
};
const distanceStateArray = createDistanceState(pattern);
const distanceState = Object.fromEntries(
  distanceStateArray.map((c) => [c[0], Object.fromEntries(c[1])]),
);

const resultRaw = programByLetter.reduce(
  (acc, curr) => {
    acc.count = acc.count + distanceState[acc.curr][curr];
    acc.curr = curr;
    return acc;
  },
  { curr: pattern[0], count: 0 },
);

const result = resultRaw.count;

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
