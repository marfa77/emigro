/**
 * Spain satellite — cash limits (Ley 7/2012), border declaration (EU 2018/1672), AML cross-refs.
 */
import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { buildNoteHashtags } from "@/lib/community-notes/hashtags";
import { BANK_IBAN_SLUG } from "@/lib/community-notes/guides/spain-bank-iban-nerezident";
import type { CommunityNoteFaq, ContentKind, NoteBodySection } from "@/lib/community-notes/types";

export const SPAIN_NALICHNYE_LEY_SLUG = "nalichnye-ley-7-2012-ispaniya-2026";

const LEY_7_BOE = "https://www.boe.es/buscar/doc.php?id=BOE-A-2012-13416";
const LEY_10_BOE = "https://www.boe.es/buscar/doc.php?id=BOE-A-2010-6265";
const REG_1672 = "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32018R1672";

const bodySections: NoteBodySection[] = [
  {
    heading: "Nota Emigro (fact-check)",
    section_kind: "official",
    paragraphs: [
      "Канон по наличным вместо 3 дублей (декабрь 2026). **OK** = Ley 7/2012 art. 7 (límite pagos en efectivo, mod. Ley 11/2021); Reg. (UE) 2018/1672 (declaración fronteriza); Ley 10/2010 solo para definición de «efectivo»/PBC. **Dropped** = «штраф 10%» sin BOE; ATM «500 €» universal.",
    ],
    bullets: [
      `OK: ≥1 000 € — tope pagos en efectivo si interviene empresario/profesional (Ley 7/2012, art. 7; [BOE-A-2012-13416](${LEY_7_BOE})).`,
      `OK: ≥10 000 € — declaración de efectivo en frontera UE (Reg. (UE) 2018/1672, aplicable desde 3 junio 2021; [CELEX 32018R1672](${REG_1672})).`,
      `OK: qué cuenta como «efectivo» en art. 7 — remisión a medios de pago Ley 10/2010 PBC ([BOE-A-2010-6265](${LEY_10_BOE})), no el tope del 1 000 €.`,
    ],
  },
  {
    heading: "Límite 1 000 € (Ley 7/2012): no es «prohibido tener cash»",
    section_kind: "official",
    paragraphs: [
      "La Ley 7/2012, de 29 de octubre, de prevención y lucha contra el fraude fiscal, limita los **pagos en efectivo** en operaciones donde actúa un empresario o profesional. Tras la reforma de la Ley 11/2021, el umbral general es **1 000 euros** (texto consolidado en BOE-A-2012-13416, artículo 7).",
      "No prohíbe guardar efectivo en casa; obliga a usar medios trazables (transferencia, tarjeta) en pagos grandes a autónomos, agencias, concesionarios, etc. El artículo 7 remite a la Ley 10/2010 solo para definir qué medios se consideran «efectivo» en el marco PBC/AML.",
    ],
    bullets: [
      "Pago a profesional ≥1 000 € — no en cash (salvo exclusiones del art. 7).",
      "Fianza en mano entre particulares — otro riesgo (sin recibo), no sustituye transferencia para renta formal.",
      "Cripto+courier no es excepción a Ley 7/2012 ni a PBC.",
    ],
  },
  {
    heading: "10 000 € en la frontera (Reg. UE 2018/1672)",
    section_kind: "official",
    paragraphs: [
      "El Reglamento (UE) 2018/1672 sustituyó al Reglamento (CE) 1889/2005 y aplica desde el 3 de junio de 2021. Obliga a declarar el traslado de efectivo ≥10 000 € (o equivalente) al entrar o salir de la Unión.",
      "En España la tramitación se vincula a Aduanas y Agencia Tributaria; conserve la copia de la declaración como justificante de origen ante el banco.",
    ],
    bullets: [
      "Declaración — origen de fondos para deposit posterior.",
      "<10 000 € no exime de preguntas del banco al ingresar.",
      "Fraccionar importes para evitar declaración — red flag AML (Ley 10/2010 PBC, soft en práctica bancaria).",
    ],
  },
  {
    heading: "Cajeros y origen de fondos",
    section_kind: "practice",
    paragraphs: [
      "Los ingresos en ATM/sucursal activan compliance interno (soft). No hay un único umbral legal publicado por Banco de España para todos los bancos.",
      "Respuesta correcta: contrato, declaración de frontera, nóminas, extractos de transferencias reguladas.",
    ],
    bullets: [
      "No fraccionar depósitos para «engañar» al algoritmo.",
      "Mezcla con [P2P/cripto](/notes/kripto-nalichnye-p2p-banki-ispaniya-2026) aumenta bloqueo.",
      "[Cuenta SEPA](/notes/" + BANK_IBAN_SLUG + ") — base para renta.",
    ],
  },
  {
    heading: "Práctica en Valencia",
    section_kind: "practice",
    paragraphs: [
      "Efectivo pequeño para consumo — normal. Fianza grande — mejor transferencia trazable. Si trae ahorros en cash legalmente — declaración en frontera si corresponde y guardar papeles.",
    ],
    bullets: [
      "Tienda/mercado — cash.",
      "Agencia renta — transferencia + contrato.",
      "No meter «toda la vida» en maleta sin declaración si >10 000 €.",
    ],
  },
];

const faq: CommunityNoteFaq[] = [
  {
    q: "¿Puedo pagar el alquiler en efectivo?",
    a: "A un particular a veces piden cash; pierde trazabilidad bancaria. A arrendador profesional, ≥1 000 € en efectivo incumple Ley 7/2012 art. 7. Práctica habitual — transferencia.",
  },
  {
    q: "¿Cuánto puedo ingresar en el cajero sin preguntas?",
    a: "No hay cifra única en BOE; la entidad puede pedir origen en cualquier ingreso.",
  },
  {
    q: "¿Dónde está la declaración de efectivo?",
    a: "Modelos y guías en Agencia Tributaria / Aduanas; el marco UE es Reg. 2018/1672.",
  },
  {
    q: "¿1 000 € es el máximo de efectivo que puedo tener?",
    a: "No. Es el tope de **pago en efectivo** a empresario/profesional (Ley 7/2012 art. 7), no límite de posesión.",
  },
  {
    q: "¿Y Ley 10/2010?",
    a: "Ley PBC/AML: obligaciones de bancos, def. de medios de pago; el tope de 1 000 € está en Ley 7/2012, no en Ley 10/2010.",
  },
];

export const SPAIN_NALICHNYE_LEY_GUIDE = {
  slug: SPAIN_NALICHNYE_LEY_SLUG,
  category: "Финансы",
  content_kind: "guide" as ContentKind,
  title: "Наличные в Испании: Ley 7/2012 и декларация 2026",
  excerpt:
    "1 000 € наличными профессионалу (Ley 7/2012), 10 000 € на границе EU (Reg. 2018/1672), банкомат и origen de fondos.",
  seo_title: "Наличные Испания 2026 — Ley 7/2012 лимит",
  seo_description:
    "Наличные в Испании 2026: лимит 1 000 € (Ley 7/2012 art. 7), декларация 10 000 € (Reg. UE 2018/1672), origen de fondos у банка. Valencia — RU/BY.",
  quick_answer:
    "Лимит **1 000 €** на наличный платёж, где участвует empresario/profesional — **Ley 7/2012**, art. 7 (BOE-A-2012-13416), не Ley 10/2010. Ley 10/2010 — закон о PBC/AML и определение «efectivo». При ввозе **≥10 000 €** — декларация по **Reg. (UE) 2018/1672** (с 3.06.2021). Банк может запросить origen при любом cash deposit.",
  body_sections: bodySections,
  body_paragraphs: flattenBodySections(bodySections),
  key_takeaways: [
    "OK: 1 000 € — Ley 7/2012 art. 7 (empresario/profesional).",
    "OK: 10 000 € — Reg. (UE) 2018/1672 en frontera.",
    "Ley 10/2010 — PBC/AML, no el tope del 1 000 €.",
    "Soft: банк может запросить origen de fondos при cash deposit.",
  ],
  faq,
  official_links: [
    { title: "Ley 7/2012 (BOE-A-2012-13416)", url: LEY_7_BOE },
    { title: "Ley 10/2010 PBC (BOE)", url: LEY_10_BOE },
    { title: "Reglamento (UE) 2018/1672", url: REG_1672 },
    { title: "SEPBLAC", url: "https://www.sepblac.es/" },
  ],
  topic_tags: ["bank", "valencia", "spain"],
  hashtags: buildNoteHashtags({
    topicTags: ["bank", "valencia"],
    contentKind: "guide",
    extra: ["efectivo", "ley7", "pbc"],
  }),
  source_channel: "spain_granitsa+valenforum+spainchats",
  source_label: "editorial:spain-exchange-merge-cash-2026",
  pillar_guide_slug: "vnj-ispaniya-2026",
};