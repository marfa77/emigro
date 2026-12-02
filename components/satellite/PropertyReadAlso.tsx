import Link from "next/link";
import { portugalNotePath } from "@/lib/satellite/paths";

const READ_ALSO = [
  { slug: "kupit-kvartiru-portugaliya-norte-2026", title: "Как купить квартиру в Norte: этапы сделки, налоги, ипотека" },
  { slug: "arenda-dolgosrok-porto-braga-2026", title: "Долгосрочная аренда в Порту и Браге" },
  { slug: "porto-rajony-arenda-shkoly-parki-sport-2026", title: "Районы Порту: характер, парки, транспорт" },
  { slug: "matosinhos-zhizn-arenda-plyazh-leca-2026", title: "Жизнь в Matosinhos: аренда, метро, океан" },
  { slug: "pokupka-zemli-postroyka-doma-norte-portugaliya-2026", title: "Земля и стройка в Norte: PDM и риски" },
  { slug: "nif-porto-kak-poluchit-2026", title: "NIF: без него не подписать ни аренду, ни покупку" },
] as const;

/** «Читайте также» on /novostroyki, /doma and their detail pages → housing guides. */
export function PropertyReadAlso() {
  return (
    <section className="mt-12 border-t border-slate-200 pt-6" aria-labelledby="property-read-also">
      <h2 id="property-read-also" className="text-lg font-semibold text-slate-950">
        Читайте также
      </h2>
      <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {READ_ALSO.map((item) => (
          <li key={item.slug}>
            <Link href={portugalNotePath(item.slug)} className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950">
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
