# Country unlock card fonts (OFL)

Static TTF instances for OG / share cards (`Schibsted Grotesk` EN, `Onest` RU). Regenerate from Google Fonts variable sources:

```bash
curl -fsSL -o SchibstedGrotesk-wght.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/schibstedgrotesk/SchibstedGrotesk%5Bwght%5D.ttf"
curl -fsSL -o Onest-wght.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/onest/Onest%5Bwght%5D.ttf"
~/.local/bin/fonttools varLib.instancer SchibstedGrotesk-wght.ttf wght=700 -o Schibsted-Grotesk-700.ttf
~/.local/bin/fonttools varLib.instancer SchibstedGrotesk-wght.ttf wght=800 -o Schibsted-Grotesk-800.ttf
~/.local/bin/fonttools varLib.instancer Onest-wght.ttf wght=700 -o Onest-700.ttf
~/.local/bin/fonttools varLib.instancer Onest-wght.ttf wght=800 -o Onest-800.ttf
rm SchibstedGrotesk-wght.ttf Onest-wght.ttf
```

Optional: `npx tsx scripts/fetch-country-mark-fonts.ts` subsets glyphs (not used in production — satori needs non-variable TTF).