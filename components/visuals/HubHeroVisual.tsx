import Image from "next/image";

/** Printed route map (scripts/brand/render-route-map.mjs), no generated imagery. */
export function HubHeroVisual() {
  return (
    <div className="relative aspect-[16/10] w-full max-w-[360px] overflow-hidden rounded-3xl border-2 border-white/30 bg-white shadow-2xl">
      <Image
        src="/images/emigro-main-hero.webp"
        alt="Карта маршрутов переезда в Европу: из Москвы, Минска и Тбилиси в Порту, Берлин, Прагу и другие города"
        fill
        sizes="360px"
        priority
        className="object-cover"
      />
    </div>
  );
}
