import type { ReactNode } from "react";
import { FrDocumentLang } from "@/components/fr/FrDocumentLang";

export default function FrLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang="fr";`,
        }}
      />
      <FrDocumentLang />
      {/* Inner lang=fr complements root html lang set by middleware for client navigations. */}
      <div lang="fr" className="contents">
        {children}
      </div>
    </>
  );
}
