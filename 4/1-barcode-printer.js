import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = true;
const fileName = isTest ? "test-input" : "input";
const testResult = 16;
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const inputLineByLine = input.split("\n");
const inputByLetter = inputLineByLine.map((l) => l.split(""));

/**
 *
 * @param {string[]} code
 */
const getMinInstruction = (code) => {
  const uniqueLetters = code.reduce(
    (acc, curr) =>
      curr === "?" || acc.indexOf(curr) !== -1 ? acc : acc.concat(curr),
    [],
  );
  const getMinLength = ({ length, code }) => {
    const acc = Object.fromEntries(
      Array.from({ length }, (_, i) => [i, undefined]),
    );
    const hasNoDuplicates = code.every((l, i) => {
      if (l === "?") return true;
      const currPos = i % length;
      const accCurr = acc[currPos];
      return accCurr === undefined ? ((acc[currPos] = l), true) : accCurr === l;
    });
    return hasNoDuplicates
      ? length
      : length > code.length
        ? (console.error(
            "Error! Instruction length is bigger than code length. This should never happen",
          ),
          NaN)
        : getMinLength({ length: length + 1, code });
  };
  return uniqueLetters.length < 2
    ? 1
    : getMinLength({ length: uniqueLetters.length, code });
};
const resultRaw = inputByLetter.reduce(
  (acc, code) => acc + getMinInstruction(code),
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
