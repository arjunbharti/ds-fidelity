import { readFileSync } from "node:fs";

/** Thrown when JSON read from disk does not have the shape the code relies on. */
export class ShapeError extends Error {}

export type JsonObject = Record<string, unknown>;

export function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}

export function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function asObject(value: unknown, at: string): JsonObject {
  if (!isObject(value)) throw new ShapeError(`${at}: expected an object`);
  return value;
}

export function asString(value: unknown, at: string): string {
  if (typeof value !== "string") throw new ShapeError(`${at}: expected a string`);
  return value;
}

export function asNumber(value: unknown, at: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ShapeError(`${at}: expected a number`);
  }
  return value;
}

export function asBoolean(value: unknown, at: string): boolean {
  if (typeof value !== "boolean") throw new ShapeError(`${at}: expected true or false`);
  return value;
}

export function asArray<T>(value: unknown, at: string, item: (v: unknown, at: string) => T): T[] {
  if (!Array.isArray(value)) throw new ShapeError(`${at}: expected an array`);
  return value.map((v, i) => item(v, `${at}[${i}]`));
}

export function asStringArray(value: unknown, at: string): string[] {
  return asArray(value, at, asString);
}
