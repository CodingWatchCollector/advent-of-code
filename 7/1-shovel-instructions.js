import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = "10185,13797";
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const inputLineByLine = input.split("\n");

const instructionsParsed = inputLineByLine.reduce((accMap, l) => {
  const atMatch = /(\w+) is at (\d+),(\d+)/.exec(l);
  if (atMatch) {
    accMap.set(atMatch[1], ["at"].concat(atMatch.slice(2, 4)));
    return accMap;
  }
  const betweenMatch = /(\w+) is between (\w+) and (\w+)/.exec(l);
  if (betweenMatch) {
    accMap.set(betweenMatch[1], ["between"].concat(betweenMatch.slice(2, 4)));
    return accMap;
  }
  const relativeMatch = /(\w+) is \+?(-?\d+),\+?(-?\d+) from (\w+)/.exec(l);
  if (relativeMatch) {
    accMap.set(
      relativeMatch[1],
      ["relative"].concat(relativeMatch.slice(2, 5)),
    );
    return accMap;
  }
  throw new Error(`Error! Missing parsing instructions. Line: ${l}`);
}, new Map());

const getRelative = ({ origin, offset }) => [
  `${parseInt(origin[0], 10) + parseInt(offset[0], 10)}`,
  `${parseInt(origin[1], 10) + parseInt(offset[1], 10)}`,
];
const getBetween = ({ pointA, pointB }) => [
  `${(parseInt(pointA[0], 10) + parseInt(pointB[0], 10)) / 2}`,
  `${(parseInt(pointA[1], 10) + parseInt(pointB[1], 10)) / 2}`,
];

const getCoords = ({ id, instructionsMap }) => {
  const instruction = instructionsMap.get(id);
  const action = instruction[0];
  return action === "at"
    ? instruction.slice(1)
    : action === "relative"
      ? getRelative({
          origin: getCoords({ id: instruction[3], instructionsMap }),
          offset: instruction.slice(1, 3),
        })
      : getBetween({
          pointA: getCoords({ id: instruction[1], instructionsMap }),
          pointB: getCoords({ id: instruction[2], instructionsMap }),
        });
};
const shovelCoords = getCoords({
  id: "SHOVEL",
  instructionsMap: instructionsParsed,
});

const result = `${shovelCoords[0]},${shovelCoords[1]}`;

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
