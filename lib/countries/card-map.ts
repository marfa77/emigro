import mapData from "@/lib/countries/map-data.json";
import { STATUS_COLOR } from "@/lib/countries/status-color";

type Box = [x0: number, y0: number, x1: number, y1: number];
type Area = { x: number; y: number; w: number; h: number };
export type CardColors = { sea: string; land: string; picked: string; glow?: boolean };

const shapeByCode = new Map(mapData.shapes.flatMap((s) => (s.code ? [[s.code, s.d] as const] : [])));
const pointByCode = new Map(mapData.points.map((p) => [p.code, p]));

/** Bounds of the largest piece, so Alaska's islands or Chukotka don't stretch the picture around the world. */
function mainBox(code: string): Box | null {
  const point = pointByCode.get(code);
  if (point) return [point.x - 12, point.y - 12, point.x + 12, point.y + 12];
  let best: Box | null = null;
  let bestSize = -1;
  for (const ring of (shapeByCode.get(code) ?? "").split("M").slice(1)) {
    const n = (ring.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const xs = n.filter((_, i) => i % 2 === 0);
    const ys = n.filter((_, i) => i % 2 === 1);
    const box: Box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const size = (box[2] - box[0]) * (box[3] - box[1]);
    if (size > bestSize) [best, bestSize] = [box, size];
  }
  return best;
}

/** One country alone still needs its neighbours around it to be recognisable. */
const MIN_SPAN = 260;

/** The whole picture is map; the picked countries sit inside `area`, clear of the text. */
export function cardMapSvg(codes: string[], width: number, height: number, area: Area, colors: CardColors, lived: string[] = []): string {
  const boxes = codes.map(mainBox).filter((b): b is Box => Boolean(b));
  const x0 = Math.min(...boxes.map((b) => b[0]));
  const y0 = Math.min(...boxes.map((b) => b[1]));
  const x1 = Math.max(...boxes.map((b) => b[2]));
  const y1 = Math.max(...boxes.map((b) => b[3]));
  const spanX = Math.max((x1 - x0) * 1.08, MIN_SPAN);
  const spanY = Math.max((y1 - y0) * 1.08, MIN_SPAN * 0.6);
  const unit = Math.max(spanX / area.w, spanY / area.h);
  const left = (x0 + x1) / 2 - (area.x + area.w / 2) * unit;
  const top = (y0 + y1) / 2 - (area.y + area.h / 2) * unit;

  const picked = new Set(codes);
  const home = new Set(lived);
  const color = (code: string | null) => (code && home.has(code) ? STATUS_COLOR.lived : code && picked.has(code) ? colors.picked : colors.land);
  // Picked countries go last so their borders stay on top.
  const shapes = [...mapData.shapes].sort((a, b) => Number(picked.has(a.code ?? "")) - Number(picked.has(b.code ?? "")));
  const paths = shapes.map((s) => `<path d="${s.d}" fill="${color(s.code)}"/>`).join("");
  const dots = mapData.points
    .filter((p) => picked.has(p.code))
    .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${9 * unit}" fill="${color(p.code)}"/>`)
    .join("");
  const lit = shapes.filter((s) => picked.has(s.code ?? "")).map((s) => `<path d="${s.d}"/>`).join("") + dots;
  const glow = colors.glow
    ? `<filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${20 * unit}"/></filter><g filter="url(#g)" fill="${colors.picked}" opacity="0.55">${lit}</g><g fill="${colors.picked}" stroke="${colors.sea}" stroke-width="${1.6 * unit}">${lit}</g>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${left} ${top} ${width * unit} ${height * unit}">` +
    `<rect x="${left}" y="${top}" width="${width * unit}" height="${height * unit}" fill="${colors.sea}"/>` +
    `<g stroke="${colors.sea}" stroke-width="${1.6 * unit}" stroke-linejoin="round">${paths}${dots}</g>${glow}</svg>`
  );
}
