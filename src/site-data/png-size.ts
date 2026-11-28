import { closeSync, openSync, readSync } from "node:fs";

/** Width and height from a PNG's IHDR chunk, without decoding the image. */
export function pngSize(file: string): [width: number, height: number] {
  const header = Buffer.alloc(24);
  const fd = openSync(file, "r");
  try {
    readSync(fd, header, 0, 24, 0);
  } finally {
    closeSync(fd);
  }
  if (header.toString("latin1", 12, 16) !== "IHDR") throw new Error(`${file} is not a PNG`);
  return [header.readUInt32BE(16), header.readUInt32BE(20)];
}
