import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = 4268;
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

//  [bksp] [*9] [/2] [*5] [oct] [1->9] [0->2] [3]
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
    ]; // fix args 1(mult or div) and 2
  throw new Error(`Unknown instruction: inst`);
};

const permutationEntries = instructionsList.map((inst) => [
  inst,
  getStepFromInstruction(inst),
]);

// const permutations = {
//   inst: {
//     result: undefined,
//     action: instFn,
//     next: [
//       {
//         inst: { result: undefined, action: instFn, next: [{ action: instFn }] },
//       },
//     ],
//   },
// };
const permutations = permutationEntries.map(({ 0: inst, 1: instFn }) => ({
  inst,
  result: undefined,
  action: instFn,
  next: permutationEntries.map(({ 0: inst1, 1: inst1Fn }) => ({
    inst1,
    result: undefined,
    action: inst1Fn,
    next: permutationEntries.map(({ 1: inst2Fn }) => inst2Fn),
  })),
}));
const resultRaw = permutations.reduce((acc0, step0) => {
  const action0 = step0.action;
  const result0 = action0[0].apply(undefined, [0, ...action0.slice(1)]);
  acc0.add(result0);
  return step0.next.reduce((acc1, step1) => {
    const action1 = step1.action;
    const result1 = action1[0].apply(undefined, [result0, ...action1.slice(1)]);
    acc1.add(result1);
    return step1.next.reduce(
      (acc2, action2) =>
        acc2.add(action2[0].apply(undefined, [result1, ...action2.slice(1)])),
      acc1,
    );
  }, acc0);
}, new Set());

console.log([...resultRaw].sort((a, b) => a - b));
const result = [...resultRaw].reduce((acc, v) => acc + v, 0);

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
