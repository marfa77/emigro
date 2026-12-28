import React from "react";

type CaminoCommunityOgTemplateProps = {
  backgroundDataUrl: string;
};

const CHIPS = [
  "15–27 апреля 2027",
  "Coastal + Variante Espiritual",
  "Гайд · истории · «Я иду»",
] as const;

/** Subset for next/og Google font fetch — must include badge capitals ВЕСНА. */
export const CAMINO_OG_GLYPHS = [
  "CAMINO PORTUGUÊS · Весна 2027",
  "Камино из Порту",
  "Сообщество весеннего похода · Путь Сантьяго",
  ...CHIPS,
  "emigro.online/ru/camino",
].join("");

/** Noto Sans CYR in satori; system UI substitutes Latin lookalikes for «ВЕСНА» in mixed caps badges. */
export const CAMINO_OG_FONT = "Noto Sans";

/** 1200×630 share card for /ru/camino — map background + readable title for Threads image-only previews. */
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
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={backgroundDataUrl}
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          background:
            "linear-gradient(105deg, rgba(2,6,23,0.92) 0%, rgba(2,6,23,0.78) 44%, rgba(15,23,42,0.35) 100%)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "52px 56px 48px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              fontFamily: CAMINO_OG_FONT,
              borderRadius: 999,
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.22)",
              padding: "10px 18px",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            CAMINO PORTUGUÊS · Весна 2027
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 28,
              maxWidth: 920,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 58,
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
              }}
            >
              Камино из Порту
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 16,
                fontSize: 30,
                lineHeight: 1.32,
                color: "rgba(255,255,255,0.94)",
                maxWidth: 880,
              }}
            >
              Сообщество весеннего похода · Путь Сантьяго
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 26 }}>
              {CHIPS.map((chip) => (
                <div
                  key={chip}
                  style={{
                    display: "flex",
                    alignSelf: "flex-start",
                    fontSize: 22,
                    padding: "10px 18px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.12)",
                    border: "1px solid rgba(255,255,255,0.24)",
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignSelf: "flex-start",
            gap: 6,
          }}
        >
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              borderRadius: 999,
              background: "#2563eb",
              padding: "12px 22px",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            emigro.online/ru/camino
          </div>
        </div>
      </div>
    </div>
  );
}