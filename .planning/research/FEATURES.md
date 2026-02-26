# Features Research: Solcellskalkylator

## Table Stakes (must have)

### Product Catalog
- Battery products with capacity (kWh), inverter pairing, extra components
- Solar panel products with wattage, panel count, system size (kWp)
- Price per product (ex moms, ink moms)
- **Complexity:** Medium — many product combinations

### Pricing Calculator
- Real-time price calculation as products are selected
- Ex moms / ink moms toggle
- Customer price with configurable markup
- **Complexity:** Medium — formulas mirror existing Excel logic

### Green Tech Deduction (Grönt Avdrag)
- Automatic calculation: 48.5% battery, 14.55% solar
- Inverter allocation rules (solar vs battery depending on installation type)
- Property owner count (1-2) affecting deduction cap
- **Complexity:** High — complex conditional rules

### Role-Based Access
- Admin view: full pricing chain (purchase → installer → ProffsKontakt → customer)
- Salesperson view: customer prices, green deduction, own commission only
- No data leakage via API, DOM, or network tab
- **Complexity:** High — security-critical

### Commission Calculator
- Two models: 100% provision / 50% reduced with grundlön
- Real-time provision impact when salesperson adjusts customer price
- Employer contribution (31.42%) factored in
- **Complexity:** Medium

### Admin Panel
- CRUD for products (batteries, panels, inverters, extras)
- Edit purchase prices, installer fees, ProffsKontakt margins
- Manage commission models per salesperson
- **Complexity:** Medium

### Roof Type Pricing
- Different mounting costs per roof type
- Affects installation line item in calculation
- **Complexity:** Low

## Differentiators (nice to have)

### Pipedrive Integration
- Push calculation data to deals
- Auto-create/update deal with product lines
- **Complexity:** Medium — API integration
- **Dependency:** Product catalog, pricing calculator

### Quote History
- Save calculations per salesperson
- Admin can review all quotes
- **Complexity:** Low-Medium

### Dashboard
- Admin overview: quotes created, revenue pipeline, margins
- Salesperson overview: own quotes, commission earned
- **Complexity:** Medium
- **Dependency:** Quote history

### Multi-Installer Support
- Different installer fee structures (Dainius, Senergia, etc.)
- Select installer per quote
- **Complexity:** Low-Medium

### LF Finans Integration
- Financing calculations
- Monthly payment display for customer
- **Complexity:** Medium
- **Dependency:** Pricing calculator

## Anti-Features (deliberately NOT build)

| Feature | Why Not |
|---------|---------|
| Customer-facing portal | Internal tool only; customers use GetAccept |
| PDF generation | Salespeople use GetAccept templates; adding PDF generation duplicates effort |
| E-commerce / cart | This is a calculator, not a shop |
| Solar production estimation | Requires roof analysis, shading, etc. — different product entirely |
| Contract management | GetAccept handles this |
| Complex reporting/BI | Use Pipedrive reports or export data |

## Feature Dependencies

```
Auth → Product Catalog → Pricing Calculator → Commission Calculator
                                            → Green Tech Deduction
                                            → Roof Type Pricing
Product Catalog → Admin Panel
Pricing Calculator → Pipedrive Integration
Pricing Calculator → Quote History → Dashboard
```

---
*Research completed: 2026-02-27*
