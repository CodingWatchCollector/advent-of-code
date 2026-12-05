import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = 193050;
const input = readFileSync(path.join(import.meta.dirname, fileName), "utf-8");
const inputLineByLine = input.trim().split("\n");

const idsCount = inputLineByLine.reduce((acc, id) => {
  const accCurr = acc.get(id);
  accCurr ? acc.set(id, accCurr + 1) : acc.set(id, 1);
  return acc;
}, new Map());

const getRarestN = (arr, n) => {
  const baseAcc = Object.fromEntries(
    Array.from({ length: n }, (_, i) => [i + 1, undefined]),
  );
  const rarestN = (acc, i, curr) => {
    const accCurr = acc[i];
    return accCurr === undefined || accCurr[1] > curr[1]
      ? ((acc[i] = curr),
        Object.hasOwn(acc, i + 1) && (acc[i + 1] = accCurr),
        Object.hasOwn(acc, i - 1) ? rarestN(acc, i - 1, curr) : acc)
      : acc;
  };
  return arr.reduce((acc, curr) => rarestN(acc, n, curr), baseAcc);
};
const rarestNIds = getRarestN([...idsCount], 3);
console.log({ rarestNIds });
const result = Object.values(rarestNIds).reduce(
  (acc, curr) => acc * parseInt(curr[0]),
  1,
);

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
