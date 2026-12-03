/**
 * Section 42: the Festa board from public/festa/ on disk, for the tests, the tools and the server bundle's build.
 * (The game fetches the same two files: src/festa/loadBoard.ts.)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareBoard, type FestaBoard, type FestaSceneData } from "../../src/core/festa/board";
import { prepareDay, type FestaDay } from "../../src/core/festa/rules";

export const FESTA_PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/festa");

export function readScene(): FestaSceneData {
  return JSON.parse(fs.readFileSync(path.join(FESTA_PUBLIC, "scene.json"), "utf8")) as FestaSceneData;
}

export function readHeights(): Float32Array {
  const buf = fs.readFileSync(path.join(FESTA_PUBLIC, "height.bin"));
  return new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

export function readField(name: string): Float32Array {
  const buf = fs.readFileSync(path.join(FESTA_PUBLIC, `flood_${name}.bin`));
  return new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

let cached: { board: FestaBoard; day: FestaDay } | null = null;

/** The board and its day with nothing built, made once per process. */
export function loadFestaDay(): { board: FestaBoard; day: FestaDay } {
  if (!cached) {
    const board = prepareBoard(readScene(), readHeights());
    cached = { board, day: prepareDay(board) };
  }
  return cached;
}
