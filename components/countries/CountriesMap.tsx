"use client";

import { useCopy } from "@/components/countries/lang";
import { memo, useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { COUNTRY_BY_CODE, type Region } from "@/lib/countries/list";
import mapData from "@/lib/countries/map-data.json";
import type { Marks } from "@/lib/countries/marks";
import { LAND_COLOR, STATUS_COLOR } from "@/lib/countries/status-color";
import { clampView, fitFrame, zoomView, type View } from "@/lib/countries/view";

export type MapRegion = Region | "World";

const WORLD: View = [0, 0, mapData.width, mapData.height];
const FRAMES = mapData.frames as unknown as Record<MapRegion, View>;

const TAP_SLOP = 8;
/** On the world view a country smaller than this can't be hit on purpose, so the tap zooms in instead. */
const MIN_TARGET = 22;

const fill = (marks: Marks, code: string | null) => (code && marks[code] ? STATUS_COLOR[marks[code]!] : LAND_COLOR);

const Shapes = memo(function Shapes({ marks }: { marks: Marks }) {
  return (
    <>
      {mapData.shapes.map((shape, i) => (
        <path
          key={i}
          d={shape.d}
          data-code={shape.code ?? undefined}
          fill={fill(marks, shape.code)}
          stroke="#1D4E9E"
          strokeWidth={0.6}
          vectorEffect="non-scaling-stroke"
          className="transition-[fill] duration-300 motion-reduce:transition-none"
        />
      ))}
    </>
  );
});

type Props = {
  marks: Marks;
  region: MapRegion;
  onTap: (code: string) => void;
  onRegion: (region: MapRegion) => void;
};

export default function CountriesMap({ marks, region, onTap, onRegion }: Props) {
  const copy = useCopy();
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState<View>(WORLD);
  const viewRef = useRef(view);
  const frame = useRef(0);
  const placed = useRef(false);

  const show = useCallback((next: View) => {
    viewRef.current = next;
    setView(next);
  }, []);

  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      if (width && height) setSize({ w: width, h: height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!size) return;
    const target = clampView(fitFrame(FRAMES[region], size.w / size.h), WORLD);
    cancelAnimationFrame(frame.current);
    if (!placed.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      placed.current = true;
      show(target);
      return;
    }
    const from = viewRef.current;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = Math.min((now - start) / 380, 1);
      const eased = 1 - (1 - t) ** 3;
      show(from.map((v, i) => v + (target[i]! - v) * eased) as View);
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [region, size, show]);

  const toMap = useCallback((clientX: number, clientY: number): [number, number] => {
    const box = svg.current!.getBoundingClientRect();
    const [x, y, w, h] = viewRef.current;
    return [x + ((clientX - box.left) / box.width) * w, y + ((clientY - box.top) / box.height) * h];
  }, []);

  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(frame.current);
      show(zoomView(viewRef.current, Math.exp(e.deltaY * 0.002), toMap(e.clientX, e.clientY), WORLD));
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [show, toMap]);

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const press = useRef<{ x: number; y: number; target: Element; moved: boolean } | null>(null);

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(frame.current);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size === 1) press.current = { x: e.clientX, y: e.clientY, target: e.target as Element, moved: false };
    else if (press.current) press.current.moved = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const last = fingers.current.get(e.pointerId);
    const p = press.current;
    if (!last || !p || !size) return;
    const now = { x: e.clientX, y: e.clientY };
    if (Math.hypot(now.x - p.x, now.y - p.y) > TAP_SLOP) p.moved = true;
    if (!p.moved) return;
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    let next = viewRef.current;
    if (other) {
      const before = Math.hypot(last.x - other.x, last.y - other.y);
      const after = Math.hypot(now.x - other.x, now.y - other.y);
      if (before > 0 && after > 0) next = zoomView(next, before / after, toMap((now.x + other.x) / 2, (now.y + other.y) / 2), WORLD);
    }
    const share = (other ? 0.5 : 1) * (next[2] / size.w);
    next = clampView([next[0] - (now.x - last.x) * share, next[1] - (now.y - last.y) * share, next[2], next[3]], WORLD);
    fingers.current.set(e.pointerId, now);
    show(next);
  };

  const up = (e: PointerEvent<SVGSVGElement>) => {
    fingers.current.delete(e.pointerId);
    const p = press.current;
    if (fingers.current.size || !p) return;
    press.current = null;
    if (p.moved || e.type === "pointercancel") return;
    const code = p.target.getAttribute("data-code");
    if (!code) return;
    const box = p.target.getBoundingClientRect();
    const home = COUNTRY_BY_CODE.get(code)?.region;
    if (region === "World" && home && viewRef.current[2] > mapData.width * 0.6 && Math.min(box.width, box.height) < MIN_TARGET) {
      onRegion(home);
      return;
    }
    onTap(code);
  };

  const unit = size ? view[2] / size.w : 1;
  const close = view[2] < mapData.width * 0.6;

  return (
    <svg
      ref={svg}
      role="img"
      aria-label={copy.mapLabel}
      viewBox={view.join(" ")}
      className="block h-full w-full cursor-pointer touch-none select-none"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <Shapes marks={marks} />
      {mapData.points.map((dot) => (
        <g key={dot.code}>
          <circle
            cx={dot.x}
            cy={dot.y}
            r={(close ? 3.5 : 1.6) * unit}
            fill={fill(marks, dot.code)}
            stroke="#1D4E9E"
            strokeWidth={0.6}
            vectorEffect="non-scaling-stroke"
            data-code={dot.code}
          />
          {close && <circle cx={dot.x} cy={dot.y} r={10 * unit} fill="transparent" data-code={dot.code} />}
        </g>
      ))}
    </svg>
  );
}
