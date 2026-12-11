import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = "edebcaac";
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const inputLineByLine = input.split("\n");
const basePassword = inputLineByLine[0].match(/\: (\w+)/)?.[1];
const positionOffset = 100000000000000n;
const startPosition =
  positionOffset + BigInt(inputLineByLine[1].match(/\: (\d+)/)?.[1] || "");
const passwordLength = BigInt(inputLineByLine[2].match(/\: (\d+)/)?.[1] || "");

const lengthAfterStep = ({ baseLength, step }) =>
  baseLength + (step * (step + 1n)) / 2n;

const findStepCoveringPosition = ({ baseLength, position }) => {
  const growStepByFactor = ({ factor, lastStep }) => {
    const step = lastStep * factor > 1n ? lastStep * factor : 2n;
    return lengthAfterStep({ baseLength, step }) > position
      ? lastStep
      : growStepByFactor({ factor, lastStep: step });
  };
  const advanceStepByIncrement = ({ increment, startingStep }) => {
    const safeIncrement =
      increment > 0n && increment < startingStep ? increment : 1n;
    for (let step = startingStep; ; step += safeIncrement) {
      if (lengthAfterStep({ baseLength, step }) >= position) {
        return safeIncrement === 1n ? step : step - safeIncrement;
      }
    }
  };

  const roughStep = growStepByFactor({ factor: 10n, lastStep: 1n });
  const closerStep = growStepByFactor({ factor: 2n, lastStep: roughStep });
  const withinPercent = advanceStepByIncrement({
    increment: closerStep / 10n,
    startingStep: closerStep,
  });
  const withinPermille = advanceStepByIncrement({
    increment: withinPercent / 10n,
    startingStep: withinPercent,
  });
  const withinTenThousand = advanceStepByIncrement({
    increment: 10000n,
    startingStep: withinPermille,
  });
  return advanceStepByIncrement({
    increment: 1n,
    startingStep: withinTenThousand,
  });
};

const getCharAt = ({ basePassword, position }) => {
  const baseLength = BigInt(basePassword.length);
  const traceToBase = (position) => {
    const step = findStepCoveringPosition({ baseLength, position });
    const distanceFromEnd = lengthAfterStep({ baseLength, step }) - position;
    const sourcePosition = step + distanceFromEnd;
    return sourcePosition <= baseLength
      ? sourcePosition
      : traceToBase(sourcePosition);
  };
  return basePassword[Number(traceToBase(position)) - 1];
};

const result = Array.from(
  { length: Number(passwordLength) },
  (_, i) => startPosition + BigInt(i),
)
  .map((position) => getCharAt({ basePassword, position }))
  .join("");

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
