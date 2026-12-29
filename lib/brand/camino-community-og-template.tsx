import React from "react";

type CaminoCommunityOgTemplateProps = {
  backgroundDataUrl: string;
};

const TITLE = "Пойдём Камино из Порту вместе";
const DATES = "15–27 апреля 2027";
const URL_LABEL = "emigro.online/ru/camino";
const CREDIT = "Фото: Nmmacedo, CC BY-SA 3.0";

/** Subset for next/og Google font fetch. */
export const CAMINO_OG_GLYPHS = [TITLE, DATES, URL_LABEL, CREDIT].join("");

/** Noto Sans carries Cyrillic in satori. */
export const CAMINO_OG_FONT = "Noto Sans";

/** 1200×630 share card for /ru/camino: title on the left, day-one photo on the right. */
export function CaminoCommunityOgTemplate({ backgroundDataUrl }: CaminoCommunityOgTemplateProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        fontFamily: CAMINO_OG_FONT,
        color: "#ffffff",
        background: "#0F2A57",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={backgroundDataUrl}
        alt=""
        width={560}
        height={630}
        style={{ position: "absolute", top: 0, right: 0, width: 560, height: 630 }}
      />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 640, padding: "0 40px 0 60px" }}>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>{TITLE}</div>
        <div style={{ display: "flex", marginTop: 36 }}>
          <div style={{ display: "flex", background: "#F5C542", color: "#0F2A57", borderRadius: 999, padding: "10px 28px", fontSize: 34, fontWeight: 700 }}>
            {DATES}
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 28, fontWeight: 700 }}>{URL_LABEL}</div>
      </div>
      <div style={{ position: "absolute", right: 0, bottom: 0, display: "flex", background: "rgba(15,42,87,0.85)", padding: "6px 14px", fontSize: 18 }}>
        {CREDIT}
      </div>
    </div>
  );
}
