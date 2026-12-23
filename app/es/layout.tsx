import type { ReactNode } from "react";
import { EsDocumentLang } from "@/components/es/EsDocumentLang";

/**
 * ES segment: flip document language as early as possible for browsers/a11y.
 * Middleware sets root html lang via x-emigro-ui-locale and Content-Language: es.
 */
export default function EsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang="es";`,
        }}
      />
      <EsDocumentLang />
      {/* Inner lang=es complements root html lang set by middleware. */}
      <div lang="es" className="contents">
        {children}
      </div>
    </>
  );
}
