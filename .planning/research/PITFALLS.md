# Pitfalls Research: Solcellskalkylator

## Critical Pitfalls

### 1. Data Leakage Through API Responses
**Risk:** HIGH
**What goes wrong:** Sending full database objects to the frontend and relying on the UI to hide sensitive fields. A salesperson opens DevTools → Network tab → sees purchase prices and margins in the JSON response.

**Warning signs:**
- API returns full product objects without filtering
- Frontend conditionally renders fields (but data is in the DOM/network)
- No server-side response filtering

**Prevention:**
- NEVER send sensitive fields to non-admin clients
- Create separate DTOs/response types: `AdminProductResponse` vs `SalespersonProductResponse`
- Database RLS as backup defense layer
- Automated tests that verify salesperson API responses don't contain sensitive fields

**Phase:** Auth + API layer (Phase 1-2)

### 2. Green Tech Deduction Calculation Errors
**Risk:** HIGH
**What goes wrong:** The inverter allocation rules are complex and conditional. Getting this wrong means incorrect customer quotes — which is either a financial loss or a compliance issue.

**Specific traps:**
- Inverter on solar side (14.55%) vs battery side (48.5%) — depends on installation type
- "Mikroproducent" status changes allocation rules
- Deduction cap per person (50k) — easy to forget the per-person part
- Rounding errors in percentage calculations on large amounts
- Rules change annually — hardcoded values become stale

**Prevention:**
- Create comprehensive test suite with known-correct calculations from existing Excel
- Extract deduction percentages to database config (not hardcoded)
- Test edge cases: max cap reached, 1 vs 2 owners, combo vs battery-only
- Cross-validate calculations against Excel for every product combination
- Add "last verified" date to deduction rules in admin panel

**Phase:** Calculation engine (Phase 3-4)

### 3. Commission Calculation Rounding Issues
**Risk:** MEDIUM
**What goes wrong:** Floating point math causes 1-öre differences that accumulate. Salespeople notice and lose trust in the tool. Worse: commission on payslip doesn't match what the calculator showed.

**Specific traps:**
- 31.42% employer contribution on odd amounts
- 50% of provision adjustment — what happens with odd numbers?
- Different rounding in Swedish payroll vs JavaScript math

**Prevention:**
- Use integer math (öre, not kronor) for all calculations
- Round at display, not during calculation
- Define rounding rules explicitly (ceil/floor/round) and document them
- Test against existing Excel calculations
- Show "approximate" disclaimer on commission values

**Phase:** Commission calculator (Phase 4-5)

### 4. Product Configuration Complexity Explosion
**Risk:** MEDIUM
**What goes wrong:** The Excel has ~50 product configurations with specific combinations (battery + specific inverter + optional extras). Building a free-form product selector instead of guided configuration leads to invalid combinations.

**Specific traps:**
- Not all batteries work with all inverters
- Some configs require extra components (Evolta IQ, Enequi Core)
- Emaldo PS 2.0 has cabinet-based sizing (1 full cabinet = 15.36 kWh)
- Sigenstor uses module-based configuration
- Installation cost varies by battery brand and size

**Prevention:**
- Model product configurations, not just individual products
- Define valid combinations in the database
- Guide the salesperson through configuration (battery → compatible inverter → optional extras)
- Pre-compute common configurations (matching Excel's rows)
- Validate combinations server-side before calculating

**Phase:** Product catalog + calculation engine (Phase 2-3)

### 5. Pipedrive Integration Data Mapping
**Risk:** MEDIUM
**What goes wrong:** Pipedrive's custom fields have specific formats. Pushing wrong data types or missing required fields silently fails or corrupts CRM data.

**Specific traps:**
- Custom field IDs change between Pipedrive environments
- Monetary fields require specific format (currency, decimals)
- Rate limiting on Pipedrive API
- No webhook for "quote updated" — needs manual sync strategy

**Prevention:**
- Map Pipedrive custom fields via admin configuration (not hardcoded field IDs)
- Validate data before pushing
- Log all Pipedrive API calls for debugging
- Handle failures gracefully (queue and retry, don't lose data)
- Test in Pipedrive sandbox first

**Phase:** Pipedrive integration (Phase 6-7)

### 6. Multi-User Price Editing Conflicts
**Risk:** LOW-MEDIUM
**What goes wrong:** Julian updates battery prices while Viktor updates installer fees simultaneously. Last write wins, potentially with inconsistent pricing.

**Prevention:**
- Optimistic locking on price updates (version column)
- Show "last edited by" timestamp
- Price change audit log
- Consider: only one admin can edit prices at a time (simple lock)

**Phase:** Admin panel (Phase 2-3)

### 7. Excel Parity — Missing Edge Cases
**Risk:** MEDIUM
**What goes wrong:** The new tool calculates differently from Excel for edge cases that salespeople know about. They lose trust and go back to Excel.

**Specific examples from the data:**
- Leon Boman has different base prices (his own sheet)
- "Copy of Prissättning" has Filip's markup adjustments
- Some products have "Nej" for LF Finans, some have values
- Garantiersättning (warranty compensation) appears on some products
- KeepOn product has 0 kWh capacity (edge case)

**Prevention:**
- Import EVERY row from existing Excel and verify calculations match
- Create automated comparison tests: Excel expected value vs calculator output
- Beta test with one salesperson before full rollout
- Keep Excel available as fallback during transition period

**Phase:** All phases — verification throughout

---
*Research completed: 2026-02-27*
