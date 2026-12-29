// A folder into a zip with nothing but Node: names with forward slashes and in order, so that every host and every phone reads it.
import { closeSync, mkdirSync, openSync, readdirSync, readFileSync, writeSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';

const PACKED = /\.(png|jpe?g|webp|ogg|mp3|m4a|gz|zip|woff2)$/i; // small already: laid in as they are

/** Packs what lies in `folder` into `file`, each name with `under` before it; gives back the zip's size. */
export function zip(folder, file, under = '') {
  mkdirSync(dirname(file), { recursive: true });
  const fd = openSync(file, 'w');
  const list = [];
  let at = 0;
  const put = (b) => { writeSync(fd, b); at += b.length; };
  for (const f of walk(folder).sort()) {
    const data = readFileSync(f);
    const how = PACKED.test(f) || !data.length ? 0 : 8;
    const body = how ? deflateRawSync(data, { level: 6 }) : data;
    const name = Buffer.from(under + relative(folder, f).replace(/\\/g, '/'), 'utf8');
    const e = { name, how, crc: crc32(data), packed: body.length, size: data.length, at };
    put(Buffer.concat([head(e, 0x04034b50), name]));
    put(body);
    list.push(e);
    if (at > 0xfffffff0) throw new Error('more than 4 GB: too large for this zip');
  }
  const from = at;
  for (const e of list) put(Buffer.concat([head(e, 0x02014b50), e.name]));
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(list.length, 8);
  end.writeUInt16LE(list.length, 10);
  end.writeUInt32LE(at - from, 12);
  end.writeUInt32LE(from, 16);
  if (list.length > 65535) throw new Error('more than 65,535 files: too many for this zip');
  put(end);
  closeSync(fd);
  return at;
}

function head(e, sign) {
  const main = sign === 0x02014b50; // the list at the end says two things more than the head before each file
  const b = Buffer.alloc(main ? 46 : 30);
  let i = 0;
  const n2 = (v) => { b.writeUInt16LE(v, i); i += 2; };
  const n4 = (v) => { b.writeUInt32LE(v >>> 0, i); i += 4; };
  n4(sign);
  if (main) n2(20);
  n2(20); n2(0x0800); n2(e.how); n2(0); n2(0x5c21); // names in UTF-8; the day is always 2026-01-01, so the same game gives the same zip
  n4(e.crc); n4(e.packed); n4(e.size); n2(e.name.length); n2(0);
  if (main) { n2(0); n2(0); n2(0); n4(0); n4(e.at); }
  return b;
}

function walk(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(folder, e.name)) : [join(folder, e.name)]));
}
