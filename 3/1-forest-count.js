import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = 30;
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const inputLineByLine = input.split("\n");
const inputMatrix = inputLineByLine.map((l) => l.split(""));
const lines = inputMatrix.map((l) =>
  l.reduce((acc, v, i) => (v === "#" ? acc.concat(i) : acc), []),
);

const resultRaw = lines.reduce(
  (acc, l, li) =>
    li + 1 === lines.length
      ? acc
      : (l.map((curr, curri) =>
          curri + 1 === l.length
            ? undefined
            : l.slice(curri + 1).map((next) => {
                const side = next - curr;
                const targetLine = lines[li + side];
                targetLine &&
                  targetLine.indexOf(curr) !== -1 &&
                  targetLine.indexOf(next) !== -1 &&
                  ++acc;
              }),
        ),
        acc),
  0,
);

const result = resultRaw;

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
