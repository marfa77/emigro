// Renders public/images/emigro-main-hero.webp: a printed route map, no generated imagery.
// Real city coordinates, equirectangular projection, thin graticule, brand blue arcs.
//   node scripts/brand/render-route-map.mjs
import sharp from "sharp";

const W = 1600, H = 1000;
const LON0 = -11, LON1 = 47, LAT0 = 33.5, LAT1 = 61.5;
const PAD = 70;
const x = (lon) => PAD + ((lon - LON0) / (LON1 - LON0)) * (W - 2 * PAD);
const y = (lat) => PAD + ((LAT1 - lat) / (LAT1 - LAT0)) * (H - 2 * PAD - 120);

const PAPER = "#F5F6F8", INK = "#152238", MUTE = "#8A93A3", RULE = "#DDE1E7", BLUE = "#1D4ED8";

const cities = {
  LIS: [38.72, -9.14], OPO: [41.15, -8.61], MAD: [40.42, -3.70], BCN: [41.39, 2.17], PAR: [48.86, 2.35],
  BER: [52.52, 13.40], PRG: [50.08, 14.44], WAW: [52.23, 21.01], BEG: [44.79, 20.45], ATH: [37.98, 23.73], LCA: [34.92, 33.63],
};
const origins = { MOW: [55.76, 37.62], MSQ: [53.90, 27.56], TBS: [41.72, 44.79] };
const routes = [["MOW", "OPO", 0.12], ["MOW", "BER", 0.1], ["MSQ", "PRG", -0.12], ["MOW", "BEG", -0.1], ["TBS", "LIS", 0.07], ["TBS", "LCA", -0.12]];

function arc([la1, lo1], [la2, lo2], lift) {
  const x1 = x(lo1), y1 = y(la1), x2 = x(lo2), y2 = y(la2);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const cx = mx + (-dy / len) * lift * len, cy = my + (dx / len) * lift * len;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

let grid = "";
for (let lon = -10; lon <= 45; lon += 5) grid += `<line x1="${x(lon)}" y1="${y(LAT1)}" x2="${x(lon)}" y2="${y(LAT0)}" stroke="${RULE}" stroke-width="2"/>`;
for (let lat = 35; lat <= 60; lat += 5) grid += `<line x1="${x(LON0)}" y1="${y(lat)}" x2="${x(LON1)}" y2="${y(lat)}" stroke="${RULE}" stroke-width="2"/>`;
for (let lat = 35; lat <= 60; lat += 5) grid += `<text font-weight="500" x="${x(LON0) + 6}" y="${y(lat) - 6}" font-size="22" fill="${MUTE}" font-family="Helvetica Neue">${lat}°</text>`;

const lines = routes.map(([a, b, lift]) => `<path d="${arc(origins[a], cities[b], lift)}" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>`).join("");

const dot = ([la, lo], code, hollow) => {
  const cx = x(lo), cy = y(la);
  const mark = hollow
    ? `<circle cx="${cx}" cy="${cy}" r="13" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>`
    : `<circle cx="${cx}" cy="${cy}" r="10" fill="${INK}"/>`;
  return `${mark}<text x="${cx + 22}" y="${cy + 12}" font-size="36" font-family="Helvetica Neue" font-weight="700" fill="${INK}" letter-spacing="2">${code}</text>`;
};
const marks = Object.entries(cities).map(([c, v]) => dot(v, c, false)).join("") + Object.entries(origins).map(([c, v]) => dot(v, c, true)).join("");

const footer = `
  <line x1="${PAD}" y1="${H - 110}" x2="${W - PAD}" y2="${H - 110}" stroke="${INK}" stroke-width="3"/>
  <text x="${PAD}" y="${H - 48}" font-size="48" font-family="Helvetica Neue" font-weight="700" fill="${INK}">Emigro</text>
  <text x="${PAD + 200}" y="${H - 48}" font-size="40" font-family="Helvetica Neue" fill="${MUTE}">маршруты переезда в Европу</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  ${grid}${lines}${marks}${footer}
</svg>`;

const out = process.argv[2] || "public/images/emigro-main-hero.webp";
await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(out);
console.log("wrote", out);
