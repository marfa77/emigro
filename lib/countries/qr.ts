/**
 * Small QR encoder for our own links: byte mode, error correction M, versions 1–6 (up to 106 bytes).
 * [total codewords, correction codewords per block, blocks, alignment centre]
 */
const VERSIONS = [
  [26, 10, 1, 0],
  [44, 16, 1, 18],
  [70, 26, 1, 22],
  [100, 18, 2, 26],
  [134, 24, 2, 30],
  [172, 16, 4, 34],
] as const;

const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = x & 128 ? (x << 1) ^ 0x11d : x << 1;
}
const mul = (a: number, b: number) => (a && b ? EXP[(LOG[a]! + LOG[b]!) % 255]! : 0);

function correction(data: number[], length: number): number[] {
  let generator = [1];
  for (let i = 0; i < length; i++) {
    const next = new Array<number>(generator.length + 1).fill(0);
    generator.forEach((g, j) => {
      next[j]! ^= g;
      next[j + 1]! ^= mul(g, EXP[i]!);
    });
    generator = next;
  }
  const rest = [...data, ...new Array<number>(length).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const lead = rest[i]!;
    generator.forEach((g, j) => (rest[i + j]! ^= mul(g, lead)));
  }
  return rest.slice(data.length);
}

const MASKS: Array<(r: number, c: number) => boolean> = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

/** Long runs and solid squares are what confuses cameras. */
function penalty(grid: boolean[][]): number {
  const n = grid.length;
  let score = 0;
  for (const at of [(i: number, j: number) => grid[i]![j]!, (i: number, j: number) => grid[j]![i]!]) {
    for (let i = 0; i < n; i++) {
      let run = 1;
      for (let j = 1; j <= n; j++) {
        if (j < n && at(i, j) === at(i, j - 1)) run++;
        else {
          if (run >= 5) score += run - 2;
          run = 1;
        }
      }
    }
  }
  for (let r = 1; r < n; r++)
    for (let c = 1; c < n; c++) if (grid[r]![c] === grid[r - 1]![c] && grid[r]![c] === grid[r]![c - 1] && grid[r]![c] === grid[r - 1]![c - 1]) score += 3;
  return score;
}

/** true is a dark module. No quiet zone: the caller leaves four modules of white around it. */
export function qrMatrix(text: string): boolean[][] {
  const bytes = [...Buffer.from(text, "utf8")];
  const index = VERSIONS.findIndex(([total, ec, blocks]) => bytes.length + 2 <= total - ec * blocks);
  if (index < 0) throw new Error("Link is too long for the QR code");
  const [total, ec, blocks, align] = VERSIONS[index]!;
  const capacity = total - ec * blocks;

  let bits = `0100${bytes.length.toString(2).padStart(8, "0")}${bytes.map((b) => b.toString(2).padStart(8, "0")).join("")}`;
  bits += "0".repeat(Math.min(4, capacity * 8 - bits.length));
  bits += "0".repeat((8 - (bits.length % 8)) % 8);
  const data = bits.match(/.{8}/g)!.map((b) => parseInt(b, 2));
  for (let pad = 0; data.length < capacity; pad++) data.push(pad % 2 ? 0x11 : 0xec);

  const size = capacity / blocks;
  const parts = Array.from({ length: blocks }, (_, i) => data.slice(i * size, (i + 1) * size));
  const checks = parts.map((part) => correction(part, ec));
  const stream: number[] = [];
  for (let i = 0; i < size; i++) for (const part of parts) stream.push(part[i]!);
  for (let i = 0; i < ec; i++) for (const check of checks) stream.push(check[i]!);

  const n = 17 + 4 * (index + 1);
  const base: Array<Array<boolean | null>> = Array.from({ length: n }, () => new Array<boolean | null>(n).fill(null));
  const put = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && c >= 0 && r < n && c < n) base[r]![c] = dark;
  };
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]] as const)
    for (let r = -1; r <= 7; r++)
      for (let c = -1; c <= 7; c++) {
        const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        put(r0 + r, c0 + c, ring !== 2 && ring !== 4);
      }
  for (let i = 8; i < n - 8; i++) {
    put(6, i, i % 2 === 0);
    put(i, 6, i % 2 === 0);
  }
  if (align) for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) put(align + r, align + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);

  const formatCells: Array<[[number, number], [number, number]]> = [];
  for (let i = 0; i < 15; i++) {
    const near: [number, number] = i < 6 ? [i, 8] : i < 8 ? [i + 1, 8] : i === 8 ? [8, 7] : [8, 14 - i];
    const far: [number, number] = i < 8 ? [8, n - 1 - i] : [n - 15 + i, 8];
    formatCells.push([near, far]);
    put(...near, false);
    put(...far, false);
  }
  put(n - 8, 8, true);

  const free: Array<[number, number]> = [];
  for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right = 5;
    for (let i = 0; i < n; i++) for (const c of [right, right - 1]) if (base[up ? n - 1 - i : i]![c] === null) free.push([up ? n - 1 - i : i, c]);
  }

  let best: boolean[][] = [];
  let bestScore = Infinity;
  MASKS.forEach((mask, id) => {
    const grid = base.map((row) => row.map(Boolean));
    free.forEach(([r, c], i) => {
      const bit = ((stream[i >> 3] ?? 0) >> (7 - (i % 8))) & 1;
      grid[r]![c] = Boolean(bit) !== mask(r, c);
    });
    // Level M is 00, then the mask number, then ten check bits.
    let check = id << 10;
    for (let i = 14; i >= 10; i--) if ((check >> i) & 1) check ^= 0x537 << (i - 10);
    const format = ((id << 10) | check) ^ 0x5412;
    formatCells.forEach((cells, i) => cells.forEach(([r, c]) => (grid[r]![c] = Boolean((format >> i) & 1))));
    const score = penalty(grid);
    if (score < bestScore) {
      best = grid;
      bestScore = score;
    }
  });
  return best;
}
