import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = 196;
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const inputLineByLine = input.split("\n");
const inputMatrix = inputLineByLine.map((l) => l.split(""));
const rowsCount = inputMatrix[0].length;
const linesCount = inputMatrix.length;
const lines = inputMatrix.map((l) =>
  l.reduce((acc, v, i) => (v === "#" ? acc.concat(i) : acc), []),
);

const checkSide = ({ l, r, lines, side }) => {
  const innerCheckSide = ({ topL, topR, botL, botR, count }) => {
    const isSquareInsideMatrix = getIsRectInsideMatrix({
      topR,
      botL,
      linesCount,
      rowsCount,
    });
    const isSquarePresent =
      isSquareInsideMatrix &&
      checkSquareExists({ topL, topR, botL, botR, lines });

    isSquarePresent && ++count;
    return getShouldContinueRotation({ topL, topR })
      ? innerCheckSide({
          ...getNewPointsWithOffset({ topL, topR, botL, botR }),
          count,
        })
      : count;
  };

  return innerCheckSide({ ...getInitialPoints({ l, r, side }), count: 0 });
};
const checkPoint = ({ l, r, lines, rowsCount }) => {
  const sidesToCheck = Array.from(
    { length: rowsCount - r - 1 },
    (_, i) => i + 1,
  );
  return sidesToCheck.reduce(
    (acc, side) => acc + checkSide({ l, r, lines, side }),
    0,
  );
};

const checkPointExists = ({ l, r, lines }) => lines[l].indexOf(r) !== -1;
const checkSquareExists = ({ topL, topR, botL, botR, lines }) =>
  [topL, topR, botL, botR].every((p) =>
    checkPointExists({ l: p[0], r: p[1], lines }),
  );

// current point is TopL
// rotate anticlockwise while (TopR Y >= 0 && TopR X > TopL X)
// Offsets: TopL [0,0] (rotating point)
//          TopR [-1,-1]
//          BotL [-1, +1]
//          BotR [-2, 0]
const getNewPointsWithOffset = ({ topL, topR, botL, botR }) => ({
  topL,
  topR: [topR[0] - 1, topR[1] - 1],
  botL: [botL[0] - 1, botL[1] + 1],
  botR: [botR[0] - 2, botR[1]],
});

/**
 *
 * @param {[number, number]} TopL
 * @param {number} side
 * @returns
 */
const getInitialPoints = ({ l, r, side }) => ({
  topL: [l, r],
  topR: [l, r + side],
  botL: [l + side, r],
  botR: [l + side, r + side],
});
const getIsRectInsideMatrix = ({ topR, botL, linesCount, rowsCount }) =>
  topR[0] >= 0 && topR[1] < rowsCount && botL[0] < linesCount;

const getShouldContinueRotation = ({ topL, topR }) =>
  topR[0] > 0 && topR[1] - 1 > topL[1];

const resultRaw = lines.reduce(
  (acc, l, li) =>
    l.reduce(
      (accInner, r) => accInner + checkPoint({ l: li, r, lines, rowsCount }),
      acc,
    ),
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
