import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = 35332647;
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const instructionsList = input.split(" ").map((v) => v.replace(/[\[\]]/g, ""));
console.log({ instructionsList });

const bksp = (num) => (num < 10 ? 0 : parseInt(`${num}`.slice(0, -1), 10));
const oct = (num) => parseInt(num.toString(8), 10);
const append = (num, suffix) =>
  num === 0 ? suffix : parseInt(`${num}${suffix}`, 10);
const replace = (num, old, newVal) =>
  parseInt(`${num}`.replace(new RegExp(old, "g"), newVal), 10);
const mult = (num, multiplier) => num * multiplier;
const div = (num, divisor) => Math.floor(num / divisor);

const getStepFromInstruction = (inst) => {
  if (inst === "bksp") return [bksp];
  if (inst === "oct") return [oct];
  if (/^\d+$/.test(inst)) return [append, parseInt(inst)];
  const replaceMatch = /(^\d+)->(\d+$)/.exec(inst);
  if (replaceMatch) return [replace, replaceMatch[1], replaceMatch[2]];
  const multOrDivMatch = /(^[\*/])(\d+$)/.exec(inst);
  if (multOrDivMatch)
    return [
      multOrDivMatch[1] === "*" ? mult : div,
      parseInt(multOrDivMatch[2]),
    ];
  throw new Error(`Unknown instruction: inst`);
};

const permutationEntries = instructionsList.map((inst) =>
  getStepFromInstruction(inst),
);

const MAX_ROUNDS = 10;

const getAllPossibleResults = ({
  resultsSet,
  permutationEntries,
  currentRound,
  MAX_ROUNDS,
}) => {
  console.log({ currentRound });
  const currentResultsCount = resultsSet.size;
  permutationEntries.reduce(
    (acc0, inst) =>
      [...resultsSet.values()].reduce((acc1, res) => {
        const newRes = inst[0].apply(undefined, [res, ...inst.slice(1)]);
        newRes < 10000 && acc1.add(newRes);
        return acc1;
      }, acc0),
    resultsSet,
  );

  return currentRound >= MAX_ROUNDS || resultsSet.size === currentResultsCount
    ? resultsSet
    : getAllPossibleResults({
        resultsSet,
        permutationEntries,
        MAX_ROUNDS,
        currentRound: currentRound + 1,
      });
};
const resultRaw = getAllPossibleResults({
  resultsSet: new Set([0]),
  permutationEntries,
  MAX_ROUNDS,
  currentRound: 1,
});
console.log({ resultSize: resultRaw.size });

const result = [...resultRaw.values()].reduce((acc, v) => acc + v, 0);

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
