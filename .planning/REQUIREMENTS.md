# Requirements: Solcellskalkylator -- ProffsKontakt

**Defined:** 2026-02-27
**Core Value:** Saljare ska snabbt kunna rakna ut korrekta kundpriser med automatiskt gront avdrag och se exakt hur deras provision paverkas av prisandringar -- utan att nagonsin se bolagets marginaler.

## v1 Requirements

### Autentisering

- [x] **AUTH-01**: Anvandare kan logga in med email och losenord
- [x] **AUTH-02**: Anvandarsession kvarstar vid sidladdning
- [x] **AUTH-03**: Anvandare kan logga ut

### Rollbaserad atkomst

- [ ] **ROLE-01**: Admin (Julian, Viktor) ser full priskedja: inkopspris, installatorsarvode, PK-marginal, kundpris
- [ ] **ROLE-02**: Saljare ser bara kundpriser, gront avdrag och egen provision -- aldrig inkop/marginaler
- [ ] **ROLE-03**: API-svar filtreras server-side per roll -- ingen datalacka via natverksflik eller DOM

### Produktkatalog

- [ ] **PROD-01**: Stod for produkttyper: batterier, solpaneler, vaxelriktare, smartmatare, kablage, montagesystem, extrakomponenter
- [ ] **PROD-02**: Varje produkt har inkopspris (admin), installatorsarvode, PK-paslag och kundpris (ex moms)
- [ ] **PROD-03**: Produkter kopplade till installator (t.ex. Sun-Bro AB/Dainius, Helios/Julian & Viktor)

### Installatorshantering

- [ ] **INST-01**: Admin kan skapa/redigera installatorer med namn, kontaktperson och arvodesstruktur
- [ ] **INST-02**: Produktpriser kan variera per installator (olika inkops-/arvodespriser)
- [ ] **INST-03**: Saljare valjer installator per kalkyl

### Priskalkylator

- [ ] **CALC-01**: Saljare valjer produkter och ser realtidsuppdaterat kundpris
- [ ] **CALC-02**: Priser visas ex moms med automatisk ink moms-berakning (25%)
- [ ] **CALC-03**: Admin ser tackningsbidrag (TB% och TB kr) per produkt och per offert

### Kundtyp

- [ ] **CUST-01**: Saljare valjer kundtyp: privatperson eller foretag
- [ ] **CUST-02**: Privatperson: gront avdrag beraknas och visas
- [ ] **CUST-03**: Foretag: ingen gront avdrag, men kan lyfta momsen -- visas tydligt

### Gront avdrag

- [ ] **GREEN-01**: Automatisk berakning: 48,5% pa batteri ink moms, 14,55% pa solpaneler ink moms
- [ ] **GREEN-02**: Vaxelriktare allokeras till solpanelsdelen vid kombo-installation, till batteridelen vid enbart batteri (mikroproducent)
- [ ] **GREEN-03**: Stod for 1-2 fastighetsagare (50 000 kr / 100 000 kr tak)
- [ ] **GREEN-04**: Visar pris efter gront avdrag samt avdragsbelopp separat

### Provisionskalkylator

- [ ] **COMM-01**: Tva provisionsmodeller: 100% provision (ingen grundlon) och 50% reducerad (15 000 kr grundlon)
- [ ] **COMM-02**: Saljare kan justera kundpris och se realtidsuppdatering av sin provision
- [ ] **COMM-03**: Arbetsgivaravgift (31,42%) inraknad i provisionskostnad
- [ ] **COMM-04**: +/-500 kr brutto per +/-1 000 kr prisandring mot kund

### Taktyp

- [ ] **ROOF-01**: Taktyp (tegel, plat, papp etc.) paverkar monteringskostnad
- [ ] **ROOF-02**: Monteringskostnad ingar i totalpris och gront avdrag-berakning

### Solpanelssektion

- [ ] **SOLAR-01**: Antal paneler, watt per panel, beraknad systemstorlek (kWp)
- [ ] **SOLAR-02**: Vaxelriktare kopplad till systemstorlek

### Admin-panel

- [ ] **ADMIN-01**: CRUD for produkter (alla typer)
- [ ] **ADMIN-02**: Redigera inkopspriser, installatorsarvoden, PK-marginaler
- [ ] **ADMIN-03**: Hantera provisionsmodeller per saljare
- [ ] **ADMIN-04**: Hantera installatorer (skapa/redigera/ta bort)

### Pipedrive-integration

- [ ] **PIPE-01**: Pusha kalkyldata (produktval, priser, gront avdrag) till Pipedrive-deal
- [ ] **PIPE-02**: Koppla kalkyl till befintlig deal eller skapa ny

### Dashboard

- [ ] **DASH-01**: Admin ser oversikt: skapade kalkyler, marginaler, pipeline
- [ ] **DASH-02**: Saljare ser egna kalkyler och intjanad provision

## v2 Requirements

### Offerthistorik

- **HIST-01**: Spara och ateropna kalkyler per saljare
- **HIST-02**: Admin kan granska alla sparade kalkyler

### Finansiering

- **FIN-01**: LF Finans-integrering med finansieringsberakningar
- **FIN-02**: Visa manadsbetalning for kund

### GetAccept-integration

- **GETACC-01**: Auto-generera offert i GetAccept fran kalkyldata

### PDF-generering

- **PDF-01**: Generera offert-PDF direkt fran kalkyl

## Out of Scope

| Feature | Reason |
|---------|--------|
| Kundportal | Internt verktyg -- kunder ser offert via GetAccept |
| Mobil-app | Webbapp i mobilwebblasare racker |
| Solproduktionsestimering | Kraver takanalys, skuggning -- helt annan produkt |
| Kontraktshantering | GetAccept hanterar kontrakt |
| E-handel / varukorg | Detta ar en kalkylator, inte en webshop |
| Komplex BI/rapportering | Anvand Pipedrive-rapporter eller exportera data |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Complete (01-02) |
| AUTH-02 | Phase 1 | Complete (01-01) |
| AUTH-03 | Phase 1 | Complete (01-02) |
| ROLE-01 | Phase 1 | Complete (01-01) |
| ROLE-02 | Phase 1 | Complete (01-01) |
| ROLE-03 | Phase 1 | Complete (01-01) |
| PROD-01 | Phase 2 | Pending |
| PROD-02 | Phase 2 | Pending |
| PROD-03 | Phase 2 | Pending |
| INST-01 | Phase 2 | Pending |
| INST-02 | Phase 2 | Pending |
| INST-03 | Phase 2 | Pending |
| ADMIN-01 | Phase 2 | Pending |
| ADMIN-02 | Phase 2 | Pending |
| ADMIN-03 | Phase 2 | Pending |
| ADMIN-04 | Phase 2 | Pending |
| CALC-01 | Phase 3 | Pending |
| CALC-02 | Phase 3 | Pending |
| CALC-03 | Phase 3 | Pending |
| CUST-01 | Phase 3 | Pending |
| CUST-02 | Phase 3 | Pending |
| CUST-03 | Phase 3 | Pending |
| ROOF-01 | Phase 3 | Pending |
| ROOF-02 | Phase 3 | Pending |
| SOLAR-01 | Phase 3 | Pending |
| SOLAR-02 | Phase 3 | Pending |
| GREEN-01 | Phase 4 | Pending |
| GREEN-02 | Phase 4 | Pending |
| GREEN-03 | Phase 4 | Pending |
| GREEN-04 | Phase 4 | Pending |
| COMM-01 | Phase 5 | Pending |
| COMM-02 | Phase 5 | Pending |
| COMM-03 | Phase 5 | Pending |
| COMM-04 | Phase 5 | Pending |
| PIPE-01 | Phase 6 | Pending |
| PIPE-02 | Phase 6 | Pending |
| DASH-01 | Phase 6 | Pending |
| DASH-02 | Phase 6 | Pending |

**Coverage:**
- v1 requirements: 38 total
- Mapped to phases: 38
- Unmapped: 0

---
*Requirements defined: 2026-02-27*
*Last updated: 2026-02-27 after 01-02 execution*
