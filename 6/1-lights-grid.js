import { readFileSync } from "node:fs";
import path from "node:path";

const isTest = false;
const fileName = isTest ? "test-input" : "input";
const testResult = "6";
const input = readFileSync(
  path.join(import.meta.dirname, fileName),
  "utf-8",
).trim();
const inputLineByLine = input.split("\n");
const { connectionsRaw, ids } = inputLineByLine.reduce(
  (acc, l) => {
    const splitted = l.split("-");
    const id = splitted[0];
    const connections = splitted[1].split(",");
    acc.connectionsRaw = acc.connectionsRaw.concat([[id, connections]]);
    [id, ...connections].map((v) => acc.ids.add(v));
    return acc;
  },
  { connectionsRaw: [], ids: new Set() },
);

// this could be done inside the previous reducer, but it's too late
const { cornersMap, outerMap, innerMap } = [...ids.values()].reduce(
  (acc, id) => {
    const allConnections = connectionsRaw.reduce((accConnections, c) => {
      c[0] === id
        ? c[1].map(
            (v) => accConnections.indexOf(v) === -1 && accConnections.push(v),
          )
        : c[1].indexOf(id) !== -1 &&
          accConnections.indexOf(c[0]) === -1 &&
          accConnections.push(c[0]);
      return accConnections;
    }, []);
    const bucket =
      allConnections.length === 2
        ? acc.cornersMap
        : allConnections.length === 3
          ? acc.outerMap
          : acc.innerMap;
    bucket.set(id, allConnections);
    return acc;
  },
  {
    cornersMap: new Map(),
    outerMap: new Map(),
    innerMap: new Map(),
  },
);

const getAdjacentSides = ({ cornersMap, outerMap }) => {
  const corners = [...cornersMap.entries()];
  const startingCorner = corners[0];
  /**
   *
   * @param {Object} arg
   * @param {string[]} arg.currPath list of ids, last currPath's element is the id of the current connection
   * @returns
   */
  const getPath = ({ currPath, currConnections, cornersMap, outerMap }) => {
    const nextPossibleConnections = currConnections.filter(
      (c) => c !== currPath.at(-2),
    );
    const cornerId = nextPossibleConnections.find((c) => cornersMap.has(c));
    if (cornerId) {
      currPath.push(cornerId);
      return currPath;
    }
    const nextConnId = nextPossibleConnections.find((c) => outerMap.has(c));
    if (!nextConnId) {
      throw new Error(
        "Error! No next connection found. This should never occur!",
      );
    }
    currPath.push(nextConnId);
    return getPath({
      currPath,
      currConnections: outerMap.get(nextConnId),
      cornersMap,
      outerMap,
    });
  };
  const firstRow = getPath({
    currPath: [startingCorner[0]],
    currConnections: startingCorner[1],
    cornersMap,
    outerMap,
  });
  const firstColumn = getPath({
    currPath: [startingCorner[0]],
    currConnections: startingCorner[1].toReversed(),
    cornersMap,
    outerMap,
  });
  return { firstRow, firstColumn };
};
const { firstColumn, firstRow } = getAdjacentSides({
  cornersMap: cornersMap,
  outerMap: outerMap,
});
const centerCoord = [
  Math.floor(firstColumn.length / 2),
  Math.floor(firstRow.length / 2),
];
const startingGrid = firstColumn.reduce((grid, rowFirstId, i) => {
  i === 0
    ? grid.push(firstRow)
    : grid.push(
        Array.from({ length: firstRow.length }, (_, i) =>
          i === 0 ? rowFirstId : "",
        ),
      );
  return grid;
}, []);
console.log({
  centerCoord,
  rows: startingGrid[0].length,
  lines: startingGrid.length,
});
let center;

startingGrid.find((l, li) =>
  li === 0 || li === startingGrid.length - 1
    ? false
    : l.find((_, ri) => {
        if (ri === 0 || ri === l.length - 1) return false;
        const leftId = l[ri - 1];
        const topId = startingGrid[li - 1][ri];
        const leftConnections =
          ri === 1 ? outerMap.get(leftId) : innerMap.get(leftId);
        const topConnections =
          li === 1 ? outerMap.get(topId) : innerMap.get(topId);
        const otherLeftTopConnectionId = startingGrid[li - 1][ri - 1];
        const currentId = leftConnections.find(
          (l) =>
            l !== otherLeftTopConnectionId &&
            topConnections.find((t) => t === l),
        );
        const isCenter = li === centerCoord[0] && ri === centerCoord[1];
        return isCenter
          ? ((center = currentId), true)
          : ((startingGrid[li][ri] = currentId), false);
      }) === "",
);

const result = center;

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
