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

const grid = firstColumn.reduce((grid, rowFirstId, i) => {
  i === 0
    ? grid.push(firstRow)
    : grid.push(
        Array.from({ length: firstRow.length }, (_, i) =>
          i === 0 ? rowFirstId : "",
        ),
      );
  return grid;
}, []);

grid.map(
  (l, li) =>
    li !== 0 &&
    l.map((_, ri) => {
      if (ri === 0) return;
      const leftId = l[ri - 1];
      const topId = grid[li - 1][ri];
      const leftConnections =
        li === grid.length - 1 || ri === 1
          ? li === grid.length - 1 && ri === 1
            ? cornersMap.get(leftId)
            : outerMap.get(leftId)
          : innerMap.get(leftId);
      const topConnections =
        li === 1 || ri === l.length - 1
          ? li === 1 && ri === l.length - 1
            ? cornersMap.get(topId)
            : outerMap.get(topId)
          : innerMap.get(topId);
      const otherLeftTopConnectionId = grid[li - 1][ri - 1];
      const currentId = leftConnections.find(
        (l) =>
          l !== otherLeftTopConnectionId && topConnections.find((t) => t === l),
      );
      grid[li][ri] = currentId;
    }),
);

const knownCoordinates = {
  1: { xy: [47, 30], grid: undefined },
  2: { xy: [29, 59], grid: undefined },
  2026: { xy: [undefined, undefined], grid: undefined },
};
const coordinatesWithGridCoords = grid.reduce(
  (acc, l, li) =>
    l.reduce(
      (accL, r, ri) =>
        Object.hasOwn(accL, r) ? ((acc[r].grid = [li, ri]), accL) : accL,
      acc,
    ),
  knownCoordinates,
);

const xDirection =
  coordinatesWithGridCoords[1].xy[0] < coordinatesWithGridCoords[2].xy[0]
    ? coordinatesWithGridCoords[1].grid[0] <
      coordinatesWithGridCoords[2].grid[0]
      ? 1
      : -1
    : coordinatesWithGridCoords[1].grid[0] >
        coordinatesWithGridCoords[2].grid[0]
      ? 1
      : -1;
const yDirection =
  coordinatesWithGridCoords[1].xy[1] < coordinatesWithGridCoords[2].xy[1]
    ? coordinatesWithGridCoords[1].grid[1] <
      coordinatesWithGridCoords[2].grid[1]
      ? 1
      : -1
    : coordinatesWithGridCoords[1].grid[1] >
        coordinatesWithGridCoords[2].grid[1]
      ? 1
      : -1;
const gridStartX =
  coordinatesWithGridCoords[1].xy[0] -
  xDirection * coordinatesWithGridCoords[1].grid[0];
const gridStartY =
  coordinatesWithGridCoords[1].xy[1] -
  yDirection * coordinatesWithGridCoords[1].grid[1];
const resultX =
  gridStartX + xDirection * coordinatesWithGridCoords[2026].grid[0];
const resultY =
  gridStartY + yDirection * coordinatesWithGridCoords[2026].grid[1];

console.dir(
  {
    gridStartX,
    gridStartY,
    resultX,
    resultY,
    coordinatesWithGridCoords,
  },
  { depth: null },
);

const result = `${resultX},${resultY}`;

isTest &&
  console.log(
    result === testResult
      ? "Test passes!"
      : `Wrong result! result: ${result}, testResult: ${testResult}`,
  );

console.log({ result });
