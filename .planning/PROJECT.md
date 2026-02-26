# Solcellskalkylator — ProffsKontakt

## What This Is

Intern webbapp för ProffsKontakts säljteam att skapa solcells- och batteriofferter. Säljare (closers) ser produkter, kundpriser, grönt avdrag och sin egen provision — men aldrig inköpspriser eller marginaler. Admins (Julian & Viktor) ser hela priskedjan inklusive inköp, installatörsarvoden och täckningsbidrag. Ersätter dagens manuella Excel-ark.

## Core Value

Säljare ska snabbt kunna räkna ut korrekta kundpriser med automatiskt grönt avdrag och se exakt hur deras provision påverkas av prisändringar — utan att någonsin se bolagets marginaler.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Produktkatalog med batterier (Easyway, Emaldo PS 2.0, Emaldo EC, Enershare, Sigenstor, SAJ HS3), växelriktare (Solis S6 10/12/15/20 kW, SigenStor EC 8.0 kW), extra komponenter (Evolta IQ, Enequi Core) och solpaneler (JA Solar Deep Blue 4.0)
- [ ] Rollbaserad åtkomst: admin (Julian, Viktor) ser allt; säljare (Leon, Vincent, Filip, Dexter) ser bara kundpriser och provision
- [ ] Automatisk beräkning av grönt avdrag — 48,5% på batteri ink moms, 14,55% på solpaneler; växelriktare allokeras till solpanelsdelen vid kombo-installation, till batteridelen vid enbart batteritillägg för mikroproducenter
- [ ] Stöd för 1 eller 2 fastighetsägare (50 000 kr / 100 000 kr tak för grönt avdrag)
- [ ] Provisionsberäkning med två modeller: 100% provision (ingen grundlön) och 50% reducerad provision (15 000 kr grundlön) — ±500 kr brutto per ±1 000 kr prisändring mot kund
- [ ] Arbetsgivaravgift (31,42%) räknas in i provisionskostnaden
- [ ] Säljare kan justera kundpris och se realtidsuppdatering av sin provision
- [ ] Admin-panel för att hantera inköpspriser, installatörsarvoden, ProffsKontakts påslag och provisionsregler
- [ ] Admin ser täckningsbidrag (TB% och TB kr) per produkt och per offert
- [ ] Taktyp påverkar monteringskostnad (tegeltak, plåttak, papptak etc.)
- [ ] Solpanelssektion med antal paneler, watt per panel, växelriktare och beräknad systemstorlek (kWp)
- [ ] Pipedrive CRM-integration — pusha kalkyldata (priser, produktval, grönt avdrag) till deal
- [ ] Autentisering med användarroller (admin/säljare)

### Out of Scope

- Offertgenerering (PDF) — säljare kopierar siffror till befintlig GetAccept-mall
- GetAccept-integration — v2 (efter Pipedrive-integration fungerar)
- LF Finans-beräkningar — finns i arken men inte prioriterat för v1
- Kundportal — enbart internt verktyg
- Mobil-app — webbapp fungerar i mobilwebbläsare

## Context

**Affärsmodell:** ProffsKontakt agerar som extern säljkår åt solcells-/batteriinstallatörer. Priskedjan: Grossist (inköp) → Installatör (arvode, t.ex. Dainius/Senergia) → ProffsKontakt (arvode/marginal) → Kund.

**Nuvarande process:** Två Excel-ark — ett för admins med full insyn, ett för closers med begränsad vy. Closers läser av priser och matar in i GetAccept-offertmall manuellt.

**Säljteam:**
- Admins: Julian Nordgren, Viktor
- Säljare med grundlön (50% provision): Leon Boman, Vincent
- Säljare utan grundlön (100% provision): Filip, Dexter

**Produktleverantörer:** Easyway, Emaldo, Enershare, Sigenstor/Sigen, SAJ, JA Solar, Solis, Evolta, Enequi

**Grön teknik-avdragsregler (2025):**
- Batteri: 48,5% av totalpris ink moms (arbete + material)
- Solpaneler: 14,55% av totalpris ink moms
- Kombo sol+batteri: Växelriktare allokeras till solpanelsdelen (14,55%)
- Enbart batteri (mikroproducent): Växelriktare kan läggas på batteridelen (48,5%)
- Tak: 50 000 kr per person (1 ägare = 50k, 2 ägare = 100k)

**CRM:** Pipedrive
**Offertverktyg:** GetAccept

## Constraints

- **Rollsäkerhet**: Marginaler och inköpspriser får ALDRIG exponeras till säljare — varken via UI, API-svar eller webbläsar-inspektion
- **Korrekthet**: Grönt avdrag-beräkningar måste matcha Skatteverkets regler exakt
- **Tech stack**: Claude bestämmer — ska vara produktionsredo och driftsäkert

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Webbapp, inte förbättrat Excel | Rollbaserad åtkomst omöjlig i delade Excel-ark | — Pending |
| Bara kalkyl i v1, ingen PDF-generering | Closers har redan GetAccept-mall, minimerar scope | — Pending |
| Pipedrive-integration i v1 | Minskar manuellt arbete för closers, hög ROI | — Pending |
| GetAccept-integration i v2 | Bygger på Pipedrive-data, lättare stegvis | — Pending |

---
*Last updated: 2026-02-27 after initialization*
