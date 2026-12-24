-- LAPE-FLUL CIPLE A2 2027 calendar overlay on satellite note (prod community_notes).
-- Source: https://www.iclp.letras.ulisboa.pt/calendario-de-exames-caple/ (verified 2026-12-24).

update community_notes
set
  quick_answer = quick_answer || E'\n\nCIPLE 2027 — LAPE-FLUL (Lisboa): inscrições desde 5 Jan 2027 15h. Calendário oficial iclp.letras.ulisboa.pt. Alertas gratuitos: prep2go.study/ciple-a2/vagas.',
  updated_at = now()
where slug = 'ciple-guide-2026'
  and quick_answer is not null
  and quick_answer not ilike '%LAPE-FLUL CIPLE 2027%';