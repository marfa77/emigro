import type { Metadata } from "next";
import { TelegramSignIn } from "@/components/auth/TelegramSignIn";

export const metadata: Metadata = {
  title: "Вход через Telegram",
  robots: { index: false, follow: false },
};

export default function TelegramLoginPage({ searchParams }: { searchParams?: { next?: string } }) {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold text-slate-900">Вход через Telegram</h1>
      <p className="mt-3 leading-relaxed text-slate-700">
        Войдите, чтобы отметить «Я иду» на событиях календаря Порту и в походе Камино. Ваше имя и аватар из Telegram появятся в списке участников календаря и у событий, куда вы идёте,
        больше мы ничего не берём и не пишем вам без спроса.
      </p>
      <div className="mt-6">
        <TelegramSignIn next={searchParams?.next ?? null} />
      </div>
    </main>
  );
}
