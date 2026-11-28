/**
 * Minimal ustar archives: regular files only, written deterministically (sorted, zero owner and
 * timestamp), so packing the same results twice gives the same bytes and no machine metadata
 * (owner names, extended attributes) ends up in the release.
 */

export interface TarEntry {
  path: string;
  data: Buffer;
}

const BLOCK = 512;
const FILE_MODE = 0o644;

function octal(value: number, width: number) {
  return `${value.toString(8).padStart(width - 1, "0")}\0`;
}

/** ustar splits paths over 100 bytes into a prefix (up to 155) and a name, at a slash. */
function splitPath(path: string): [prefix: string, name: string] {
  if (Buffer.byteLength(path) <= 100) return ["", path];
  for (let i = path.lastIndexOf("/"); i > 0; i = path.lastIndexOf("/", i - 1)) {
    const prefix = path.slice(0, i);
    const name = path.slice(i + 1);
    if (Buffer.byteLength(prefix) <= 155 && Buffer.byteLength(name) <= 100) return [prefix, name];
  }
  throw new Error(`path too long for a tar archive: ${path}`);
}

function header(entry: TarEntry): Buffer {
  const block = Buffer.alloc(BLOCK);
  const [prefix, name] = splitPath(entry.path);
  block.write(name, 0, 100);
  block.write(octal(FILE_MODE, 8), 100);
  block.write(octal(0, 8), 108);
  block.write(octal(0, 8), 116);
  block.write(octal(entry.data.length, 12), 124);
  block.write(octal(0, 12), 136);
  block.write(" ".repeat(8), 148);
  block.write("0", 156);
  block.write("ustar\0", 257);
  block.write("00", 263);
  block.write(prefix, 345, 155);
  const checksum = block.reduce((sum, byte) => sum + byte, 0);
  block.write(`${checksum.toString(8).padStart(6, "0")}\0 `, 148);
  return block;
}

const padding = (size: number) => Buffer.alloc((BLOCK - (size % BLOCK)) % BLOCK);

export function writeTar(entries: TarEntry[]): Buffer {
  const sorted = [...entries].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const parts = sorted.flatMap((e) => [header(e), e.data, padding(e.data.length)]);
  return Buffer.concat([...parts, Buffer.alloc(2 * BLOCK)]);
}

const field = (block: Buffer, start: number, length: number) =>
  block
    .subarray(start, start + length)
    .toString("utf8")
    .replace(/\0.*$/s, "");

/** Reads an archive made by writeTar: regular files and directories, nothing else. */
export function readTar(archive: Buffer): TarEntry[] {
  const entries: TarEntry[] = [];
  for (let offset = 0; offset + BLOCK <= archive.length;) {
    const block = archive.subarray(offset, offset + BLOCK);
    if (block.every((byte) => byte === 0)) break;
    const name = field(block, 0, 100);
    const prefix = field(block, 345, 155);
    const path = prefix ? `${prefix}/${name}` : name;
    const size = parseInt(field(block, 124, 12).trim() || "0", 8);
    const type = field(block, 156, 1);
    offset += BLOCK;
    if (type === "0" || type === "") {
      entries.push({ path, data: Buffer.from(archive.subarray(offset, offset + size)) });
    } else if (type !== "5") {
      throw new Error(`unsupported tar entry (type "${type}"): ${path}`);
    }
    offset += size + padding(size).length;
  }
  return entries;
}
