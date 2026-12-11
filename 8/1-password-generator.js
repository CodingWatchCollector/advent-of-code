import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = true;
const fileName = isTest ? "test-input" : "input";
const testResult = "dceacbed";
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const inputLineByLine = input.split("\n");
const basePassword = inputLineByLine[0].match(/\: (\w+)/)?.[1];
const startPosition = parseInt(
  inputLineByLine[1].match(/\: (\d+)/)?.[1] || "",
  10,
);
const passwordLength = parseInt(
  inputLineByLine[2].match(/\: (\d+)/)?.[1] || "",
  10,
);

const generatePassword = ({ basePassword, startPosition, passwordLength }) => {
  const endPosition = startPosition + passwordLength;
  const extend = ({ password, round }) => {
    const reversedChunk = password
      .slice(round, round + round + 1)
      .split("")
      .reverse()
      .join("");
    const extendedPassword = password + reversedChunk;
    return extendedPassword.length >= endPosition
      ? extendedPassword.slice(startPosition - 1, endPosition - 1)
      : extend({ password: extendedPassword, round: round + 1 });
  };
  return extend({ password: basePassword, round: 0 });
};

const result = generatePassword({
  basePassword,
  startPosition,
  passwordLength,
});

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
