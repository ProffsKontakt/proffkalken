# Requirements: Solcellskalkylator — ProffsKontakt

**Defined:** 2026-02-27
**Core Value:** Säljare ska snabbt kunna räkna ut korrekta kundpriser med automatiskt grönt avdrag och se exakt hur deras provision påverkas av prisändringar — utan att någonsin se bolagets marginaler.

## v1 Requirements

### Autentisering

- [ ] **AUTH-01**: Användare kan logga in med email och lösenord
- [ ] **AUTH-02**: Användarsession kvarstår vid sidladdning
- [ ] **AUTH-03**: Användare kan logga ut

### Rollbaserad åtkomst

- [ ] **ROLE-01**: Admin (Julian, Viktor) ser full priskedja: inköpspris, installatörsarvode, PK-marginal, kundpris
- [ ] **ROLE-02**: Säljare ser bara kundpriser, grönt avdrag och egen provision — aldrig inköp/marginaler
- [ ] **ROLE-03**: API-svar filtreras server-side per roll — ingen dataläcka via nätverksflik eller DOM

### Produktkatalog

- [ ] **PROD-01**: Stöd för produkttyper: batterier, solpaneler, växelriktare, smartmätare, kablage, montagesystem, extrakomponenter
- [ ] **PROD-02**: Varje produkt har inköpspris (admin), installatörsarvode, PK-påslag och kundpris (ex moms)
- [ ] **PROD-03**: Produkter kopplade till installatör (t.ex. Sun-Bro AB/Dainius, Helios/Julian & Viktor)

### Installatörshantering

- [ ] **INST-01**: Admin kan skapa/redigera installatörer med namn, kontaktperson och arvodesstruktur
- [ ] **INST-02**: Produktpriser kan variera per installatör (olika inköps-/arvodespriser)
- [ ] **INST-03**: Säljare väljer installatör per kalkyl

### Priskalkylator

- [ ] **CALC-01**: Säljare väljer produkter och ser realtidsuppdaterat kundpris
- [ ] **CALC-02**: Priser visas ex moms med automatisk ink moms-beräkning (25%)
- [ ] **CALC-03**: Admin ser täckningsbidrag (TB% och TB kr) per produkt och per offert

### Kundtyp

- [ ] **CUST-01**: Säljare väljer kundtyp: privatperson eller företag
- [ ] **CUST-02**: Privatperson: grönt avdrag beräknas och visas
- [ ] **CUST-03**: Företag: ingen grönt avdrag, men kan lyfta momsen — visas tydligt

### Grönt avdrag

- [ ] **GREEN-01**: Automatisk beräkning: 48,5% på batteri ink moms, 14,55% på solpaneler ink moms
- [ ] **GREEN-02**: Växelriktare allokeras till solpanelsdelen vid kombo-installation, till batteridelen vid enbart batteri (mikroproducent)
- [ ] **GREEN-03**: Stöd för 1-2 fastighetsägare (50 000 kr / 100 000 kr tak)
- [ ] **GREEN-04**: Visar pris efter grönt avdrag samt avdragsbelopp separat

### Provisionskalkylator

- [ ] **COMM-01**: Två provisionsmodeller: 100% provision (ingen grundlön) och 50% reducerad (15 000 kr grundlön)
- [ ] **COMM-02**: Säljare kan justera kundpris och se realtidsuppdatering av sin provision
- [ ] **COMM-03**: Arbetsgivaravgift (31,42%) inräknad i provisionskostnad
- [ ] **COMM-04**: ±500 kr brutto per ±1 000 kr prisändring mot kund

### Taktyp

- [ ] **ROOF-01**: Taktyp (tegel, plåt, papp etc.) påverkar monteringskostnad
- [ ] **ROOF-02**: Monteringskostnad ingår i totalpris och grönt avdrag-beräkning

### Solpanelssektion

- [ ] **SOLAR-01**: Antal paneler, watt per panel, beräknad systemstorlek (kWp)
- [ ] **SOLAR-02**: Växelriktare kopplad till systemstorlek

### Admin-panel

- [ ] **ADMIN-01**: CRUD för produkter (alla typer)
- [ ] **ADMIN-02**: Redigera inköpspriser, installatörsarvoden, PK-marginaler
- [ ] **ADMIN-03**: Hantera provisionsmodeller per säljare
- [ ] **ADMIN-04**: Hantera installatörer (skapa/redigera/ta bort)

### Pipedrive-integration

- [ ] **PIPE-01**: Pusha kalkyldata (produktval, priser, grönt avdrag) till Pipedrive-deal
- [ ] **PIPE-02**: Koppla kalkyl till befintlig deal eller skapa ny

### Dashboard

- [ ] **DASH-01**: Admin ser översikt: skapade kalkyler, marginaler, pipeline
- [ ] **DASH-02**: Säljare ser egna kalkyler och intjänad provision

## v2 Requirements

### Offerthistorik

- **HIST-01**: Spara och återöppna kalkyler per säljare
- **HIST-02**: Admin kan granska alla sparade kalkyler

### Finansiering

- **FIN-01**: LF Finans-integrering med finansieringsberäkningar
- **FIN-02**: Visa månadsbetalning för kund

### GetAccept-integration

- **GETACC-01**: Auto-generera offert i GetAccept från kalkyldata

### PDF-generering

- **PDF-01**: Generera offert-PDF direkt från kalkyl

## Out of Scope

| Feature | Reason |
|---------|--------|
| Kundportal | Internt verktyg — kunder ser offert via GetAccept |
| Mobil-app | Webbapp i mobilwebbläsare räcker |
| Solproduktionsestimering | Kräver takanalys, skuggning — helt annan produkt |
| Kontraktshantering | GetAccept hanterar kontrakt |
| E-handel / varukorg | Detta är en kalkylator, inte en webshop |
| Komplex BI/rapportering | Använd Pipedrive-rapporter eller exportera data |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| — | — | Pending |

**Coverage:**
- v1 requirements: 33 total
- Mapped to phases: 0
- Unmapped: 33 ⚠️

---
*Requirements defined: 2026-02-27*
*Last updated: 2026-02-27 after initial definition*
