import fs from "fs";
import path from "path";

/** Slugs with committed hero/OG WebP in public/images/community-notes/ (regenerate via portugal/spain:generate-note-images). */
export const COMMITTED_NOTE_OG_SLUGS = new Set([
  "abono-prenatal-automatico-portugal-2026",
  "aima-agora-zapis-2026",
  "aima-centro-aristides-de-sousa-mendes-porto-2026",
  "aima-residence-card-sent-abroad-2026",
  "arenda-dolgosrok-porto-braga-2026",
  "arenda-kvartiry-lisbon-pervyi-mesyac-2026",
  "arenda-lissabon-do-podpisi",
  "arenda-valencia-idealista-2026",
  "arrendamento-jovem-porto-2026",
  "bank-iban-nerezident-ispaniya-2026",
  "beckham-autonomo-mify-2026",
  "car-child-safety-rules-portugal-2026",
  "ciple-guide-2026",
  "dnv-uge-konsulstvo-2026",
  "elektromobil-tesla-v-portugalii-2026",
  "free-museums-portugal-changes-2026",
  "iva-climatizacao-portugal-2026",
  "kak-otkryt-bankovskiy-schet-portugalia-2026",
  "kripto-nalichnye-p2p-banki-ispaniya-2026",
  "klimat-norte-zhara-vlazhnost-plesen-zima-2026",
  "kupit-kvartiru-portugaliya-norte-2026",
  "maternity-care-law-change-portugal-2026",
  "meditsina-norte-sns-chastnaya-stomatologiya-2026",
  "meditsina-valencia-sip-sns-chastnaya-2026",
  "nalichnye-ley-10-2010-ispaniya-2026",
  "lgoty-s-vnj-kulturnye-mesta-2026",
  "mashina-portugaliya-kupit-arenda-import-2026",
  "mezhdunarodnye-shkoly-portugaliya-2026",
  "nie-empadronamiento-poryadok-2026",
  "nif-porto-kak-poluchit-2026",
  "nif-lissabon-chto-puutayut",
  "perevod-rub-eur-legal-ispaniya-2026",
  "pervye-30-dnej-v-ispanii-satelit-2026",
  "porto-vs-braga-semya-mezhdunarodnaya-shkola-2026",
  "pervyj-mesyac-portugaliya-checklist",
  "platnye-dorogi-shtrafy-avariya-portugaliya-norte-2026",
  "pokupka-zemli-postroyka-doma-norte-portugaliya-2026",
  "poisk-mestnyh-uslug-portugaliya-2026",
  "politicheskiy-krizis-ministr-neves-portugalia",
  "poterya-pitomtsa-portugaliya-gid-2026",
  "sns-registration-changes-2026",
  "sim-internet-luz-valencia-2026",
  "social-security-contributions-portugal-risk-2026",
  "studencheskiy-vnzh-portugal-mify-aima-2026",
  "termo-responsabilidade-podtverzhdenie-zhilya-2026",
  "turizm-vnutri-portugalii-norte-2026",
  "telegram-serye-obmenniki-ispaniya-2026",
  "tie-cita-extranjeria-valencia-2026",
  "valencia-rajony-arenda-shkoly-metro-2026",
  "vybor-internet-provaydera-portugaliya-2026",
  "zamena-voditelskih-prav-portugaliya-2026",
  "zamena-zagranpasporta-portugaliya-2026",
  "regiony-portugalii-ekspaty-klimat-tseny-2026",
  "prodlenie-vnzh-portugaliya-aima-2026",
  "zapis-v-konsulstvo-portugaliya-2026",
  "algarve-border-control-news-2026",
  "lost-passport-portugal-what-to-do-2026",
  "lisbon-metro-cais-sodre-closure-august-2026",
  "portugal-justice-system-fines-2026",
  "pogodnye-preduprezhdeniya-portugalia-znoj",
  "ipoteka-portugal-stavki-rastut-2026",
  "tax-debt-portugal-what-to-know-2026",
  "narkotiki-portugaliya-norte-zakon-mify-2026",
  "festivali-portugalii-2026-muzyka-porto-norte",
  "kluby-portugalii-tehno-underground-2026",
  "zheltye-stranitsy-relokanta-portugaliya-2026",
  "vina-vinodelni-norte-douro-vinho-verde-2026",
  "gastronomiya-norte-porto-braga-restorany-2026",
  "braga-rajony-arenda-parki-sport-2026",
  "porto-rajony-arenda-shkoly-parki-sport-2026",
  "porto-novostrojki-klastery-community-2026",
  "matosinhos-zhizn-arenda-plyazh-leca-2026",
  "portugal-destination-tips-regiony-2026",
  "put-santyago-porto-camino-portugues-2026",
  "alta-ss-hacienda-valencia-2026",
  "zapis-konsulstvo-ispanija-pasport-2026",
  "transport-valencia-metro-emt-coche-2026",
  "shkoly-semya-valencia-2026",
  "zheltye-stranitsy-relokanta-valencia-2026",
  "klimat-byt-valencia-4-6-mes-2026",
  "pervye-30-dnej-v-italii-satelit-2026",
  "codice-fiscale-milano-2026",
  "sim-internet-luce-milano-2026",
  "arenda-milano-idealista-2026",
  "permesso-questura-milano-2026",
  "bank-iban-nerezident-italiya-2026",
  "meditsina-milano-ssn-tessera-2026",
  "milano-rajony-arenda-metro-como-2026",
  "vnj-italiya-nomade-elective-2026",
  "transport-milano-atm-trenord-2026",
  "shkoly-semya-milano-como-2026",
  "zheltye-stranitsy-relokanta-milano-2026",
  "zapis-konsulstvo-italiya-pasport-2026",
  "inps-partita-iva-milano-2026",
  "klimat-byt-milano-nord-como-2026",
  "pervye-30-dnej-phuket-2026",
  "tax-id-tin-phuket-2026",
  "sim-internet-svet-voda-phuket-2026",
  "arenda-phuket-dolgosrok-2026",
  "immigration-phuket-tm30-90-days-2026",
  "bank-schet-phuket-inostrancu-2026",
  "meditsina-phuket-strahovka-bolnicy-2026",
  "phuket-rajony-arenda-shkoly-bolnicy-2026",
  "viza-dtv-ltr-thailand-2026",
  "transport-phuket-baik-avto-2026",
  "shkoly-semya-phuket-2026",
  "servisy-phuket-relokant-2026",
  "konsulstvo-rf-bangkok-dokumenty-2026",
  "rabota-work-permit-social-security-thailand-2026",
  "klimat-musson-byt-phuket-2026",
  "ai-dermatolog-v-smartfone-milano-2026",
  "duomo-milano-free-entry-2026",
  "italia-immigrazione-riforma-2026",
  "lombardia-rent-cap-agency-fees-2026",
  "milan-rent-prices-rise-2026",
  "portale-immigrazione-digitale-milano-2026",
  "portale-immigrazione-lombardia-2026",
  "registratsiya-gostey-italia-2026",
  "smena-familii-brak-italia-2026",
  "subentro-affitto-milano-autunno-2026",
]);

const MANIFEST_PATH = path.join(process.cwd(), "lib/community-notes/note-og-slugs.ts");

/** Append slug to COMMITTED_NOTE_OG_SLUGS manifest when repo filesystem is writable (VPS / local). */
export function appendCommittedNoteOgSlug(slug: string): boolean {
  if (COMMITTED_NOTE_OG_SLUGS.has(slug)) return false;

  try {
    if (!fs.existsSync(MANIFEST_PATH)) return false;
    const content = fs.readFileSync(MANIFEST_PATH, "utf-8");
    if (content.includes(`"${slug}"`)) {
      COMMITTED_NOTE_OG_SLUGS.add(slug);
      return false;
    }

    const updated = content.replace(/(\n\]);/, `\n  "${slug}",\n]);`);
    if (updated === content) return false;

    fs.writeFileSync(MANIFEST_PATH, updated);
    COMMITTED_NOTE_OG_SLUGS.add(slug);
    console.log(`[note-og] manifest: appended ${slug} (commit + deploy for static CDN path)`);
    return true;
  } catch (error) {
    console.warn(
      `[note-og] manifest append skipped for ${slug}:`,
      error instanceof Error ? error.message : error
    );
    return false;
  }
}
