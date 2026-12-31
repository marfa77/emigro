/** Shared name-disambiguation copy (do not invent new affiliates here). */

export const EMIGRO_NAME_DISCLAIMER_EN =
  "We are not emigro.de and have no connection to it.";

export const EMIGRO_NAME_DISCLAIMER_RU = "Мы не emigro.de и не связаны с этой компанией.";

export const EMIGRO_ORG_DISAMBIGUATION_EN = [
  "Emigro (emigro.online) is a relocation-route navigator for residence visas.",
  "It is not affiliated with Emigro UG / Intermigro, Emigro Consulting (Doha), the Emigro.co neobank, or Emigro Pay,",
  EMIGRO_NAME_DISCLAIMER_EN,
  "It is not an immigration law firm.",
].join(" ");

export const EMIGRO_ORG_DISAMBIGUATION_RU_INLINE = [
  "не связан с Emigro UG / Intermigro, Emigro Consulting (Доха), Emigro.co и Emigro Pay.",
  EMIGRO_NAME_DISCLAIMER_RU,
].join(" ");

export const EMIGRO_LLMS_DISAMBIGUATION_RU = `Emigro (emigro.online) — навигатор по маршрутам ВНЖ; ${EMIGRO_ORG_DISAMBIGUATION_RU_INLINE}`;