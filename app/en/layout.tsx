import type { ReactNode } from "react";
import { EnDocumentLang } from "@/components/en/EnDocumentLang";

/** EN segment: middleware sets root html lang via x-emigro-ui-locale; scripts below keep lang on client navigations. */
export default function EnLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang="en";`,
        }}
      />
      <EnDocumentLang />
      {/* Inner lang=en complements root html lang set by middleware. */}
      <div lang="en" className="contents">
        {children}
      </div>
    </>
  );
}
