/**
 * Builds lib/countries/map-data.json from Natural Earth (world-atlas 50m). Run by hand, the output is committed.
 * The packages are not site dependencies. In an empty folder: npm i --ignore-scripts d3-geo@3 topojson-client@3 topojson-simplify@3 world-atlas@2
 * Then: node scripts/build-countries-map.cjs /path/to/that/folder
 */
const fs = require("fs");
const path = require("path");
const pkg = process.argv[2];
if (!pkg) throw new Error("Pass the folder with d3-geo, topojson-client and world-atlas");
const { createRequire } = require("module");
const req = createRequire(path.resolve(pkg, "index.js"));
const topojson = req("topojson-client");
const { presimplify, simplify, quantile, sphericalTriangleArea } = req("topojson-simplify");
const source = JSON.parse(fs.readFileSync(path.resolve(pkg, "node_modules/world-atlas/countries-50m.json"), "utf8"));
// Neighbours share arcs, so simplifying the arcs leaves no gaps between countries.
const weighted = presimplify(source, sphericalTriangleArea);
const world = simplify(weighted, quantile(weighted, 0.5));

// ISO 3166-1 numeric to alpha-2, only for the 197 counted countries. Everything else is a territory.
const ISO = Object.fromEntries(
  `004AF 008AL 012DZ 020AD 024AO 028AG 031AZ 032AR 036AU 040AT 044BS 048BH 050BD 051AM 052BB 056BE 064BT 068BO 070BA 072BW 076BR 084BZ 090SB 096BN 100BG 104MM 108BI 112BY 116KH 120CM 124CA 132CV 140CF 144LK 148TD 152CL 156CN 158TW 170CO 174KM 178CG 180CD 188CR 191HR 192CU 196CY 203CZ 204BJ 208DK 212DM 214DO 218EC 222SV 226GQ 231ET 232ER 233EE 242FJ 246FI 250FR 262DJ 266GA 268GE 270GM 275PS 276DE 288GH 296KI 300GR 308GD 320GT 324GN 328GY 332HT 336VA 340HN 348HU 352IS 356IN 360ID 364IR 368IQ 372IE 376IL 380IT 384CI 388JM 392JP 398KZ 400JO 404KE 408KP 410KR 414KW 417KG 418LA 422LB 426LS 428LV 430LR 434LY 438LI 440LT 442LU 450MG 454MW 458MY 462MV 466ML 470MT 478MR 480MU 484MX 492MC 496MN 498MD 499ME 504MA 508MZ 512OM 516NA 520NR 524NP 528NL 548VU 554NZ 558NI 562NE 566NG 578NO 583FM 584MH 585PW 586PK 591PA 598PG 600PY 604PE 608PH 616PL 620PT 624GW 626TL 634QA 642RO 643RU 646RW 659KN 662LC 670VC 674SM 678ST 682SA 686SN 688RS 690SC 694SL 702SG 703SK 704VN 705SI 706SO 710ZA 716ZW 724ES 728SS 729SD 740SR 748SZ 752SE 756CH 760SY 762TJ 764TH 768TG 776TO 780TT 784AE 788TN 792TR 795TM 798TV 800UG 804UA 807MK 818EG 826GB 834TZ 840US 854BF 858UY 860UZ 862VE 882WS 887YE 894ZM`
    .split(" ")
    .map((s) => [s.slice(0, 3), s.slice(3)])
);

const geometries = world.objects.countries.geometries.filter((g) => g.properties.name !== "Antarctica");
const named = (name) => {
  const g = geometries.find((x) => x.properties.name === name);
  if (!g) throw new Error(`Not in the source map: ${name}`);
  return g;
};
const polygons = (g) => (g.type === "Polygon" ? [g.arcs] : g.arcs);
const ringBounds = (arcs) => {
  const ring = topojson.feature(world, { type: "Polygon", arcs }).geometry.coordinates[0];
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

// Crimea: the source draws de facto control. Merge it into Ukraine so no border line is left between them.
const russia = named("Russia");
const ukraine = named("Ukraine");
const isCrimea = (arcs) => {
  const [w, s, e, n] = ringBounds(arcs);
  return w > 32 && e < 37 && s > 44 && n < 46.5;
};
const crimea = polygons(russia).filter(isCrimea);
if (crimea.length !== 1) throw new Error(`Expected one Crimea polygon under Russia, found ${crimea.length}`);

const features = [];
const add = (code, geometry) => features.push({ code, geometry });
for (const g of geometries) {
  const { name } = g.properties;
  if (g === ukraine) {
    add("UA", topojson.merge(world, [ukraine, { type: "Polygon", arcs: crimea[0] }]));
  } else if (g === russia) {
    add("RU", topojson.feature(world, { type: "MultiPolygon", arcs: polygons(russia).filter((a) => !isCrimea(a)) }).geometry);
  } else if (name === "France") {
    // Overseas regions are territories here: visiting Paris must not colour South America.
    const home = (a) => {
      const [w, s, e] = ringBounds(a);
      return w > -10 && e < 12 && s > 40;
    };
    add("FR", topojson.feature(world, { type: "MultiPolygon", arcs: g.arcs.filter(home) }).geometry);
    add(null, topojson.feature(world, { type: "MultiPolygon", arcs: g.arcs.filter((a) => !home(a)) }).geometry);
  } else {
    // Somaliland and Northern Cyprus belong to Somalia and Cyprus; Ashmore reuses Australia's id.
    const code =
      name === "Kosovo" ? "XK" : name === "Somaliland" ? "SO" : name === "N. Cyprus" ? "CY" : name === "Ashmore and Cartier Is." ? null : ISO[g.id] ?? null;
    if (code === "SO" || code === "CY") {
      if (g.id) add(code, topojson.merge(world, [g, named(code === "SO" ? "Somaliland" : "N. Cyprus")]));
      continue;
    }
    add(code, topojson.feature(world, g).geometry);
  }
}

(async () => {
  const d3 = await import(require("url").pathToFileURL(path.resolve(pkg, "node_modules/d3-geo/dist/d3-geo.mjs")).href);
  const WIDTH = 2000;
  const all = { type: "FeatureCollection", features: features.map((f) => ({ type: "Feature", geometry: f.geometry })) };
  const projection = d3.geoEqualEarth().rotate([-11, 0]).fitWidth(WIDTH, all);
  const draw = d3.geoPath(projection).digits(1);
  const height = Math.ceil(d3.geoPath(projection).bounds(all)[1][1]);
  const round = (n) => Math.round(n * 10) / 10;

  const shapes = features.map((f) => ({ code: f.code, d: draw(f.geometry) })).filter((s) => s.d);
  // Too small to hit with a finger on the world map, so they also get a dot.
  const points = features
    .filter((f) => f.code && draw.area(f.geometry) < 60)
    .map((f) => {
      const [x, y] = projection(d3.geoCentroid(f.geometry));
      return { code: f.code, x: round(x), y: round(y) };
    });
  const [tx, ty] = projection([179.2, -8.5]);
  points.push({ code: "TV", x: round(tx), y: round(ty) });

  const frame = (w, s, e, n) => {
    const corners = [];
    for (let i = 0; i <= 10; i++) for (const lat of [s, n, s + ((n - s) * i) / 10]) corners.push([w + ((e - w) * i) / 10, lat], [w, lat], [e, lat]);
    const p = corners.map((c) => projection(c));
    const xs = p.map((c) => c[0]);
    const ys = p.map((c) => c[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return [x, y, Math.max(...xs) - x, Math.max(...ys) - y].map(Math.round);
  };
  const data = {
    width: WIDTH,
    height,
    shapes,
    points,
    frames: {
      World: [0, 0, WIDTH, height],
      Europe: frame(-23, 35, 42, 70),
      Asia: frame(28, -10, 146, 54),
      Africa: frame(-18, -35, 51, 37),
      Americas: frame(-128, -55, -36, 62),
      Oceania: frame(112, -47, 179, 10),
    },
    // For the test: Simferopol and Cayenne in map units.
    fixtures: { simferopol: projection([34.1, 44.95]).map(round), cayenne: projection([-52.5, 4.5]).map(round) },
  };
  const out = path.resolve(__dirname, "../lib/countries/map-data.json");
  fs.writeFileSync(out, JSON.stringify(data));
  console.log(`${shapes.length} shapes, ${points.length} dots, ${Math.round(fs.statSync(out).size / 1024)} KB`);
})();
