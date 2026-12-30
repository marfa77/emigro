/** Visible part of the map: x, y, width, height in map units. */
export type View = [number, number, number, number];

export const MAX_ZOOM = 12;

/** Smallest view with the screen's proportions that holds the whole frame. */
export function fitFrame([x, y, w, h]: View, aspect: number): View {
  const width = Math.max(w, h * aspect);
  const height = width / aspect;
  return [x + (w - width) / 2, y + (h - height) / 2, width, height];
}

function clampAxis(start: number, size: number, worldStart: number, worldSize: number): number {
  if (size >= worldSize) return worldStart + (worldSize - size) / 2;
  return Math.min(Math.max(start, worldStart), worldStart + worldSize - size);
}

/** Keeps the world on screen: no dragging into empty sea. */
export function clampView([x, y, w, h]: View, world: View): View {
  return [clampAxis(x, w, world[0], world[2]), clampAxis(y, h, world[1], world[3]), w, h];
}

/** factor < 1 zooms in. The map point under the fingers stays under them. */
export function zoomView([x, y, w, h]: View, factor: number, [px, py]: [number, number], world: View): View {
  const full = fitFrame(world, w / h)[2];
  const width = Math.min(Math.max(w * factor, full / MAX_ZOOM), full);
  const f = width / w;
  return clampView([px - (px - x) * f, py - (py - y) * f, width, h * f], world);
}
