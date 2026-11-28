// World News in One Image — Saturday 28 November 2026.
// Node 22, standard library only. Draws a 1024x1024 newspaper front page
// (six real stories from 28 Nov 2026) and writes it to /output/entry.png.
// Pure code: no network, no assets, no randomness — two runs give the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

const W = 1024;
const H = 1024;

// ---- palette ----
const PAPER = [248, 244, 233];
const INK = [26, 26, 26];
const NAVY = [20, 38, 77];
const GOLD = [200, 164, 92];
const WHITE = [255, 253, 246];
const GREY = [90, 90, 84];

// ---- 5x7 bitmap font: each glyph is 7 rows of 5 bits, '#' = on ----
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '11110', '10001', '10001', '10001', '11110'],
  c: ['00000', '00000', '01110', '10000', '10000', '10001', '01110'],
  d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
  e: ['00000', '00000', '01110', '10001', '11111', '10000', '01110'],
  f: ['00110', '01001', '01000', '11110', '01000', '01000', '01000'],
  g: ['00000', '01110', '10001', '01110', '00001', '10001', '01110'],
  h: ['10000', '10000', '11110', '10001', '10001', '10001', '10001'],
  i: ['00100', '00000', '01100', '00100', '00100', '00100', '01110'],
  j: ['00010', '00000', '00110', '00010', '00010', '10010', '01100'],
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  l: ['01100', '00100', '00100', '00100', '00100', '00100', '01110'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10101'],
  n: ['00000', '00000', '11110', '10001', '10001', '10001', '10001'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  p: ['00000', '00000', '11110', '10001', '10001', '11110', '10000'],
  q: ['00000', '00000', '01111', '10001', '10001', '01111', '00001'],
  r: ['00000', '00000', '10110', '11001', '10000', '10000', '10000'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  t: ['01000', '01000', '11100', '01000', '01000', '01000', '00110'],
  u: ['00000', '00000', '10001', '10001', '10001', '10011', '01101'],
  v: ['00000', '00000', '10001', '10001', '10001', '01010', '00100'],
  w: ['00000', '00000', '10001', '10101', '10101', '10101', '01010'],
  x: ['00000', '00000', '10001', '01010', '00100', '01010', '10001'],
  y: ['00000', '00000', '10001', '10001', '01111', '00001', '01110'],
  z: ['00000', '00000', '11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '$': ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '*': ['00000', '10101', '01110', '11111', '01110', '10101', '00000'],
};

// ---- raster ----
const img = new Uint8Array(W * H * 3);
function px(x: number, y: number, c: number[]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = c[0]!; img[i + 1] = c[1]!; img[i + 2] = c[2]!;
}
function rect(x: number, y: number, w: number, h: number, c: number[]): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function hline(x0: number, x1: number, y: number, c: number[], t = 1): void {
  for (let t0 = 0; t0 < t; t0++) for (let x = x0; x <= x1; x++) px(x, y + t0, c);
}
function vline(x: number, y0: number, y1: number, c: number[], t = 1): void {
  for (let t0 = 0; t0 < t; t0++) for (let y = y0; y <= y1; y++) px(x + t0, y, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: number[], t = 1): void {
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy));
  for (let s = 0; s <= n; s++) {
    const x = Math.round(x0 + (dx * s) / n), y = Math.round(y0 + (dy * s) / n);
    for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) px(x + a, y + b, c);
  }
}
function circle(cx: number, cy: number, r: number, c: number[]): void {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (x * x + y * y <= r * r) px(cx + x, cy + y, c);
  }
}
function ring(cx: number, cy: number, r: number, c: number[], t = 2): void {
  for (let a = 0; a < 360; a += 2) {
    const rad = (a * Math.PI) / 180;
    for (let k = 0; k < t; k++) px(Math.round(cx + (r + k) * Math.cos(rad)), Math.round(cy + (r + k) * Math.sin(rad)), c);
  }
}
function triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[]): void {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => (cx - bx) * (ay - by) - (ax - bx) * (cy - by);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const d0 = d(x1, y1, x2, y2, x, y), d1 = d(x2, y2, x0, y0, x, y), d2 = d(x0, y0, x1, y1, x, y);
    if (!((d0 < 0 || d1 < 0 || d2 < 0) && (d0 > 0 || d1 > 0 || d2 > 0))) px(x, y, c);
  }
}

// ---- text ----
function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}
function drawText(x: number, y: number, s: string, scale: number, c: number[]): void {
  let cx = x;
  for (const ch of s) {
    const g = FONT[ch] ?? FONT['?']!;
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++) {
      if (g[r]![col] === '1') rect(cx + col * scale, y + r * scale, scale, scale, c);
    }
    cx += 6 * scale;
  }
}
function drawTextCentered(x0: number, x1: number, y: number, s: string, scale: number, c: number[]): void {
  drawText(x0 + Math.floor((x1 - x0 - textWidth(s, scale)) / 2), y, s, scale, c);
}
function wrap(s: string, scale: number, maxW: number): string[] {
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const trial = cur ? cur + ' ' + w : w;
    if (textWidth(trial, scale) <= maxW) cur = trial;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---- stories: six real stories from Saturday 28 November 2026 ----
type Story = { kicker: string; head: string; body: string; src: string; color: number[]; icon: number };
const STORIES: Story[] = [
  {
    kicker: 'AFGHANISTAN - KUNAR',
    head: 'Blast beside school kills seven pupils',
    body: 'An explosives depot blew up next to a middle school in Asadabad. About 99 people were hurt, most of them children.',
    src: 'AP / Reuters',
    color: [185, 28, 28],
    icon: 0,
  },
  {
    kicker: 'AUSTRALIA - VICTORIA',
    head: 'Labor loses Victoria after 12 years',
    body: 'The Liberals won a landslide. Jess Wilson is set to become the state\'s first popularly elected woman premier.',
    src: 'AP',
    color: [14, 116, 144],
    icon: 1,
  },
  {
    kicker: 'TAIWAN',
    head: 'Taiwan votes as China sends warplanes',
    body: 'Voters chose mayors and councils in 22 places and voted on nuclear power\'s return, as 33 Chinese warplanes circled the island.',
    src: 'Reuters / AP',
    color: [29, 78, 216],
    icon: 2,
  },
  {
    kicker: 'UKRAINE - RUSSIA',
    head: 'Russia claims 1,246 drones downed',
    body: 'Moscow says it shot down a record drone wave after dark. Kyiv offered a Black Sea ceasefire to keep food exports open.',
    src: 'Reuters',
    color: [109, 40, 217],
    icon: 3,
  },
  {
    kicker: 'SAUDI ARABIA',
    head: 'Houthi missile aimed at Riyadh shot down',
    body: 'Saudi defences destroyed a cruise missile headed for the capital, the third weapon type fired at the country in 72 hours.',
    src: 'Reuters / AP',
    color: [180, 83, 9],
    icon: 4,
  },
  {
    kicker: 'KENYA - MOMBASA',
    head: 'Cult leader convicted over 123 deaths',
    body: 'A court convicted Paul Mackenzie for the deaths of 123 followers told to fast to death in Shakahola forest.',
    src: 'AP / Reuters',
    color: [21, 128, 61],
    icon: 5,
  },
];

// ---- icons (drawn in a 64px band, origin = band top-left) ----
function drawIcon(kind: number, bx: number, by: number, c: number[]): void {
  const fg = WHITE;
  if (kind === 0) {
    // school + blast starburst
    rect(bx + 8, by + 34, 30, 22, fg);
    triangle(bx + 4, by + 36, bx + 23, by + 20, bx + 42, by + 36, fg);
    rect(bx + 20, by + 44, 6, 12, c);
    for (let a = 0; a < 8; a++) {
      const rad = (a * Math.PI) / 4;
      line(bx + 52, by + 22, bx + 52 + Math.round(14 * Math.cos(rad)), by + 22 + Math.round(14 * Math.sin(rad)), fg, 2);
    }
    circle(bx + 52, by + 22, 5, fg);
  } else if (kind === 1) {
    // ballot box + tick
    rect(bx + 10, by + 24, 34, 28, fg);
    rect(bx + 10, by + 18, 34, 6, fg);
    rect(bx + 22, by + 20, 10, 3, c);
    line(bx + 16, by + 40, bx + 24, by + 48, c, 3);
    line(bx + 24, by + 48, bx + 40, by + 30, c, 3);
  } else if (kind === 2) {
    // ballot slip + sun
    rect(bx + 8, by + 12, 30, 40, fg);
    line(bx + 13, by + 26, bx + 19, by + 32, c, 3);
    line(bx + 19, by + 32, bx + 33, by + 18, c, 3);
    circle(bx + 50, by + 20, 7, fg);
    for (let a = 0; a < 8; a++) {
      const rad = (a * Math.PI) / 4;
      line(bx + 50, by + 20, bx + 50 + Math.round(13 * Math.cos(rad)), by + 20 + Math.round(13 * Math.sin(rad)), fg, 2);
    }
  } else if (kind === 3) {
    // drone
    rect(bx + 24, by + 28, 16, 10, fg);
    line(bx + 10, by + 20, bx + 26, by + 30, fg, 2);
    line(bx + 54, by + 20, bx + 38, by + 30, fg, 2);
    line(bx + 10, by + 44, bx + 26, by + 34, fg, 2);
    line(bx + 54, by + 44, bx + 38, by + 34, fg, 2);
    circle(bx + 10, by + 18, 5, fg);
    circle(bx + 54, by + 18, 5, fg);
    circle(bx + 10, by + 46, 5, fg);
    circle(bx + 54, by + 46, 5, fg);
  } else if (kind === 4) {
    // missile + shield burst
    triangle(bx + 30, by + 8, bx + 22, by + 30, bx + 38, by + 30, fg);
    rect(bx + 26, by + 30, 8, 16, fg);
    triangle(bx + 26, by + 46, bx + 30, by + 56, bx + 34, by + 46, GOLD);
    line(bx + 48, by + 14, bx + 58, by + 8, fg, 2);
    line(bx + 50, by + 26, bx + 60, by + 26, fg, 2);
    line(bx + 48, by + 38, bx + 58, by + 44, fg, 2);
    line(bx + 10, by + 14, bx + 4, by + 8, fg, 2);
    line(bx + 8, by + 26, bx + 2, by + 26, fg, 2);
  } else {
    // courthouse
    triangle(bx + 6, by + 26, bx + 32, by + 8, bx + 58, by + 26, fg);
    rect(bx + 10, by + 30, 5, 20, fg);
    rect(bx + 29, by + 30, 5, 20, fg);
    rect(bx + 48, by + 30, 5, 20, fg);
    rect(bx + 6, by + 50, 52, 5, fg);
  }
}

// ---- page ----
rect(0, 0, W, H, PAPER);

// masthead
rect(0, 0, W, 168, NAVY);
hline(0, W - 1, 168, GOLD, 4);
drawTextCentered(0, W, 26, 'WORLD NEWS IN ONE IMAGE', 5, WHITE);
drawTextCentered(0, W, 92, 'SATURDAY 28 NOVEMBER 2026', 3, GOLD);
drawTextCentered(0, W, 132, 'SIX STORIES FROM ONE DAY, AROUND THE WORLD', 2, [200, 205, 220]);

// panels: 2 columns x 3 rows
const MX = 24, MY = 196, GW = 16, GH = 14;
const PW = (W - MX * 2 - GW) / 2;
const PH = 238;
for (let i = 0; i < 6; i++) {
  const col = i % 2, row = Math.floor(i / 2);
  const x = MX + col * (PW + GW);
  const y = MY + row * (PH + GH);
  const s = STORIES[i]!;
  rect(x, y, PW, PH, WHITE);
  // border
  hline(x, x + PW - 1, y, INK, 2);
  hline(x, x + PW - 1, y + PH - 1, INK, 2);
  vline(x, y, y + PH - 1, INK, 2);
  vline(x + PW - 1, y, y + PH - 1, INK, 2);
  // icon band
  rect(x + 2, y + 2, 64, PH - 4, s.color);
  drawIcon(s.icon, x + 2, y + 2 + Math.floor((PH - 4 - 64) / 2), s.color);
  const tx = x + 78;
  const tw = PW - 78 - 14;
  drawText(tx, y + 14, s.kicker, 2, s.color);
  const headLines = wrap(s.head, 3, tw);
  let hy = y + 40;
  for (const ln of headLines.slice(0, 2)) {
    drawText(tx, hy, ln, 3, INK);
    hy += 26;
  }
  hline(tx, x + PW - 15, hy + 2, GOLD, 2);
  const bodyLines = wrap(s.body, 2, tw);
  let by = hy + 14;
  for (const ln of bodyLines.slice(0, 5)) {
    drawText(tx, by, ln, 2, [51, 51, 51]);
    by += 19;
  }
  drawText(tx, y + PH - 22, 'Source: ' + s.src, 2, GREY);
}

// footer
drawTextCentered(0, W, 968, 'Stories that happened, or were first reported, on 28 November 2026.', 2, GREY);
drawTextCentered(0, W, 992, 'Sources: Associated Press - Reuters', 2, GREY);

// ---- PNG encode (8-bit RGB, filter 0) ----
function crc32(buf: Buffer): number {
  let c: number;
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c!;
  }
  let crc = 0xffffffff;
  for (const b of buf) crc = table[(crc ^ b) & 0xff]! ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), png);
console.error(`wrote entry.png: ${png.length} bytes, ${W}x${H}`);
