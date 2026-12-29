import React from "react";

type CaminoCommunityOgTemplateProps = {
  backgroundDataUrl: string;
};

const TITLE = "Пойдём Камино из Порту вместе";
const DATES = "15–27 апреля 2027";
const URL_LABEL = "emigro.online/ru/camino";

/** Subset for next/og Google font fetch. */
export const CAMINO_OG_GLYPHS = [TITLE, DATES, URL_LABEL].join("");

/** Noto Sans carries Cyrillic in satori. */
export const CAMINO_OG_FONT = "Noto Sans";

/** 1200×630 share card for /ru/camino: day-one photo, title in the sky. */
export function CaminoCommunityOgTemplate({ backgroundDataUrl }: CaminoCommunityOgTemplateProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        fontFamily: CAMINO_OG_FONT,
        color: "#0F2A57",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={backgroundDataUrl}
        alt=""
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", padding: "48px 60px" }}>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", maxWidth: 900 }}>
          {TITLE}
        </div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 28 }}>
          <div style={{ display: "flex", background: "#F5C542", borderRadius: 999, padding: "10px 28px", fontSize: 34, fontWeight: 700 }}>
            {DATES}
          </div>
          <div style={{ display: "flex", marginLeft: 26, fontSize: 28, fontWeight: 700 }}>{URL_LABEL}</div>
        </div>
      </div>
    </div>
  );
}
