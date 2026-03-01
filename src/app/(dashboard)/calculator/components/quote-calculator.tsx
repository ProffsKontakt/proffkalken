"use client";

import { useState, useTransition, useCallback, useMemo } from "react";
import {
  Plus,
  Minus,
  Trash2,
  Loader2,
  Save,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";
import type {
  CalculatorProduct,
  CalculatorInstaller,
  CalculatorRoofType,
  GreenTechRule,
  SaveQuoteInput,
} from "../actions";
import { getProductsForInstaller, saveQuote } from "../actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface QuoteLineItem {
  product: CalculatorProduct;
  quantity: number;
}

interface QuoteCalculatorProps {
  userId: string;
  role: string;
  installers: CalculatorInstaller[];
  roofTypes: CalculatorRoofType[];
  greenTechRules: GreenTechRule[];
}

const typeLabels: Record<string, string> = {
  batteri: "Batteri",
  solpanel: "Solpanel",
  vaxelriktare: "Växelriktare",
  smartmatare: "Smartmätare",
  kablage: "Kablage",
  montagesystem: "Montagesystem",
  extrakomponent: "Extra",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function ore(amount: number): string {
  return `${(amount / 100).toLocaleString("sv-SE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} kr`;
}

function oreDecimal(amount: number): string {
  return `${(amount / 100).toLocaleString("sv-SE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function QuoteCalculator({
  userId,
  role,
  installers,
  roofTypes,
  greenTechRules,
}: QuoteCalculatorProps) {
  // Step state
  const [step, setStep] = useState(0);

  // Form state
  const [installerId, setInstallerId] = useState("");
  const [customerType, setCustomerType] = useState<"privatperson" | "foretag">("privatperson");
  const [roofTypeId, setRoofTypeId] = useState<string>("");
  const [numOwners, setNumOwners] = useState(1);

  // Products
  const [availableProducts, setAvailableProducts] = useState<CalculatorProduct[]>([]);
  const [lineItems, setLineItems] = useState<QuoteLineItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Save state
  const [isPending, startTransition] = useTransition();
  const [saveError, setSaveError] = useState("");
  const [savedQuoteId, setSavedQuoteId] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // Load products when installer changes
  // -------------------------------------------------------------------------

  const handleInstallerChange = useCallback(async (id: string) => {
    setInstallerId(id);
    setLineItems([]);
    setAvailableProducts([]);

    if (!id) return;

    setLoadingProducts(true);
    const products = await getProductsForInstaller(id);
    setAvailableProducts(products);
    setLoadingProducts(false);
  }, []);

  // -------------------------------------------------------------------------
  // Line item management
  // -------------------------------------------------------------------------

  function addProduct(product: CalculatorProduct) {
    setLineItems((prev) => {
      const existing = prev.find((li) => li.product.product_id === product.product_id);
      if (existing) {
        return prev.map((li) =>
          li.product.product_id === product.product_id
            ? { ...li, quantity: li.quantity + 1 }
            : li
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      removeProduct(productId);
      return;
    }
    setLineItems((prev) =>
      prev.map((li) =>
        li.product.product_id === productId ? { ...li, quantity } : li
      )
    );
  }

  function removeProduct(productId: string) {
    setLineItems((prev) => prev.filter((li) => li.product.product_id !== productId));
  }

  // -------------------------------------------------------------------------
  // Calculations
  // -------------------------------------------------------------------------

  const selectedRoof = roofTypes.find((r) => r.id === roofTypeId);

  const totalProductPrice = useMemo(
    () => lineItems.reduce((sum, li) => sum + li.product.customer_price * li.quantity, 0),
    [lineItems]
  );

  const roofCost = selectedRoof?.installation_cost ?? 0;
  const totalCustomerPrice = totalProductPrice + roofCost;

  // Solar-specific calculations
  const solarItems = lineItems.filter((li) => li.product.product_type === "solpanel");
  const numPanels = solarItems.reduce((sum, li) => sum + li.quantity, 0);
  const wattPerPanel = solarItems[0]?.product.watt_per_panel ?? 0;
  const systemSizeKwp = numPanels > 0 && wattPerPanel > 0
    ? (numPanels * wattPerPanel) / 1000
    : null;

  // Green tech deduction (only for privatperson)
  const greenDeduction = useMemo(() => {
    if (customerType !== "privatperson" || greenTechRules.length === 0) return 0;

    // Sum deductions per category
    let totalDeduction = 0;

    for (const rule of greenTechRules) {
      // Find matching line items by category/product type
      const matchingItems = lineItems.filter((li) => {
        const t = li.product.product_type;
        if (rule.category === "solceller" && t === "solpanel") return true;
        if (rule.category === "batteri" && t === "batteri") return true;
        if (rule.category === "laddstolpe") return false; // Not in product types
        return false;
      });

      const categoryTotal = matchingItems.reduce(
        (sum, li) => sum + li.product.customer_price * li.quantity,
        0
      );

      if (categoryTotal > 0) {
        const rawDeduction = Math.round(categoryTotal * (rule.deduction_percent / 100));
        const maxDeduction = rule.max_per_person * numOwners;
        totalDeduction += Math.min(rawDeduction, maxDeduction);
      }
    }

    return totalDeduction;
  }, [lineItems, greenTechRules, customerType, numOwners]);

  const totalAfterDeduction = totalCustomerPrice - greenDeduction;

  // -------------------------------------------------------------------------
  // Save
  // -------------------------------------------------------------------------

  function handleSave() {
    setSaveError("");
    startTransition(async () => {
      const input: SaveQuoteInput = {
        installer_id: installerId,
        customer_type: customerType,
        roof_type_id: roofTypeId || null,
        num_owners: numOwners,
        num_panels: numPanels > 0 ? numPanels : null,
        watt_per_panel: wattPerPanel > 0 ? wattPerPanel : null,
        system_size_kwp: systemSizeKwp,
        items: lineItems.map((li) => ({
          product_id: li.product.product_id,
          product_price_id: li.product.product_price_id,
          quantity: li.quantity,
          unit_customer_price: li.product.customer_price,
          total_customer_price: li.product.customer_price * li.quantity,
        })),
        total_customer_price: totalCustomerPrice,
        total_green_deduction: greenDeduction,
        total_after_deduction: totalAfterDeduction,
      };

      const result = await saveQuote(input);
      if (result.error) {
        setSaveError(result.error);
      } else if (result.quoteId) {
        setSavedQuoteId(result.quoteId);
      }
    });
  }

  // -------------------------------------------------------------------------
  // Steps
  // -------------------------------------------------------------------------

  const steps = ["Installatör", "Kunduppgifter", "Produkter", "Sammanställning"];

  const canProceed = [
    !!installerId, // step 0
    true, // step 1 (customer type has default)
    lineItems.length > 0, // step 2
    true, // step 3 (summary)
  ];

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            {i > 0 && (
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <button
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap transition-colors ${
                i === step
                  ? "bg-primary text-primary-foreground"
                  : i < step
                    ? "bg-primary/10 text-primary cursor-pointer hover:bg-primary/20"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {i < step ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <span className="text-xs">{i + 1}</span>
              )}
              {label}
            </button>
          </div>
        ))}
      </div>

      {/* Step 0: Installer */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Välj installatör</CardTitle>
            <CardDescription>
              Produkter och priser beror på vald installatör.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={installerId} onValueChange={handleInstallerChange}>
              <SelectTrigger>
                <SelectValue placeholder="Välj installatör..." />
              </SelectTrigger>
              <SelectContent>
                {installers.map((inst) => (
                  <SelectItem key={inst.id} value={inst.id}>
                    {inst.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {installers.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Inga installatörer är konfigurerade. Be en admin att lägga till installatörer.
              </p>
            )}

            {loadingProducts && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Laddar produkter...
              </div>
            )}

            {installerId && !loadingProducts && availableProducts.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Inga produktpriser konfigurerade för denna installatör.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 1: Customer details */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Kunduppgifter</CardTitle>
            <CardDescription>
              Kundtyp påverkar grönt avdrag. Antal ägare påverkar maxbelopp.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Kundtyp</Label>
              <Select
                value={customerType}
                onValueChange={(v) => setCustomerType(v as "privatperson" | "foretag")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="privatperson">Privatperson</SelectItem>
                  <SelectItem value="foretag">Företag</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {customerType === "privatperson" && (
              <div className="space-y-2">
                <Label>Antal ägare på fastigheten</Label>
                <Select
                  value={String(numOwners)}
                  onValueChange={(v) => setNumOwners(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 ägare</SelectItem>
                    <SelectItem value="2">2 ägare</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Maxbeloppet för grönt avdrag multipliceras med antal ägare.
                </p>
              </div>
            )}

            {roofTypes.length > 0 && (
              <div className="space-y-2">
                <Label>Taktyp</Label>
                <Select value={roofTypeId} onValueChange={setRoofTypeId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Välj taktyp (valfritt)..." />
                  </SelectTrigger>
                  <SelectContent>
                    {roofTypes.map((rt) => (
                      <SelectItem key={rt.id} value={rt.id}>
                        {rt.name}
                        {rt.installation_cost > 0 &&
                          ` (+${ore(rt.installation_cost)})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Products */}
      {step === 2 && (
        <div className="grid gap-6 lg:grid-cols-[1fr,400px]">
          {/* Available products */}
          <Card>
            <CardHeader>
              <CardTitle>Välj produkter</CardTitle>
              <CardDescription>
                Klicka på en produkt för att lägga till den i offerten.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Group by type */}
              {Object.entries(
                availableProducts.reduce<Record<string, CalculatorProduct[]>>(
                  (acc, p) => {
                    const key = p.product_type;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(p);
                    return acc;
                  },
                  {}
                )
              ).map(([type, products]) => (
                <div key={type} className="mb-4 last:mb-0">
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    {typeLabels[type] ?? type}
                  </h3>
                  <div className="space-y-2">
                    {products.map((product) => {
                      const inCart = lineItems.find(
                        (li) => li.product.product_id === product.product_id
                      );
                      return (
                        <button
                          key={product.product_id}
                          onClick={() => addProduct(product)}
                          className={`w-full rounded-lg border p-3 text-left transition-colors hover:bg-accent ${
                            inCart ? "border-primary bg-primary/5" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{product.product_name}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                {product.brand && <span>{product.brand}</span>}
                                {product.watt_per_panel && (
                                  <span>{product.watt_per_panel} W</span>
                                )}
                                {product.capacity_kwh && (
                                  <span>{product.capacity_kwh} kWh</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium tabular-nums">
                                {ore(product.customer_price)}
                              </span>
                              {inCart && (
                                <Badge variant="secondary" className="tabular-nums">
                                  {inCart.quantity} st
                                </Badge>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Cart */}
          <Card className="h-fit lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle>Offertinnehåll</CardTitle>
              <CardDescription>
                {lineItems.length === 0
                  ? "Inga produkter tillagda"
                  : `${lineItems.reduce((s, li) => s + li.quantity, 0)} produkter`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {lineItems.map((li) => (
                <div
                  key={li.product.product_id}
                  className="flex items-center gap-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {li.product.product_name}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {ore(li.product.customer_price)} st
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() =>
                        updateQuantity(li.product.product_id, li.quantity - 1)
                      }
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <Input
                      className="h-7 w-12 text-center text-sm tabular-nums px-1"
                      value={li.quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) updateQuantity(li.product.product_id, val);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() =>
                        updateQuantity(li.product.product_id, li.quantity + 1)
                      }
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => removeProduct(li.product.product_id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <p className="w-20 text-right text-sm font-medium tabular-nums">
                    {ore(li.product.customer_price * li.quantity)}
                  </p>
                </div>
              ))}

              {lineItems.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Produkter</span>
                      <span className="tabular-nums">{ore(totalProductPrice)}</span>
                    </div>
                    {roofCost > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Takkostnad ({selectedRoof?.name})
                        </span>
                        <span className="tabular-nums">{ore(roofCost)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-medium">
                      <span>Totalt</span>
                      <span className="tabular-nums">
                        {ore(totalCustomerPrice)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Summary */}
      {step === 3 && (
        <div className="space-y-6">
          {savedQuoteId ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                  <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold">Offert sparad!</p>
                  <p className="text-sm text-muted-foreground">
                    Offerten har sparats som utkast.
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSavedQuoteId(null);
                    setStep(0);
                    setInstallerId("");
                    setLineItems([]);
                    setCustomerType("privatperson");
                    setRoofTypeId("");
                    setNumOwners(1);
                  }}
                >
                  Skapa ny offert
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Offertsammanställning</CardTitle>
                  <CardDescription>
                    Granska offerten innan du sparar.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Details */}
                  <div className="grid gap-3 sm:grid-cols-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Installatör: </span>
                      <span className="font-medium">
                        {installers.find((i) => i.id === installerId)?.name}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Kundtyp: </span>
                      <span className="font-medium">
                        {customerType === "privatperson" ? "Privatperson" : "Företag"}
                      </span>
                    </div>
                    {customerType === "privatperson" && (
                      <div>
                        <span className="text-muted-foreground">Ägare: </span>
                        <span className="font-medium">{numOwners} st</span>
                      </div>
                    )}
                    {selectedRoof && (
                      <div>
                        <span className="text-muted-foreground">Taktyp: </span>
                        <span className="font-medium">{selectedRoof.name}</span>
                      </div>
                    )}
                    {systemSizeKwp && (
                      <div>
                        <span className="text-muted-foreground">
                          Systemstorlek:{" "}
                        </span>
                        <span className="font-medium">
                          {systemSizeKwp.toFixed(2)} kWp ({numPanels} paneler x{" "}
                          {wattPerPanel} W)
                        </span>
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Line items */}
                  <div className="space-y-2">
                    {lineItems.map((li) => (
                      <div
                        key={li.product.product_id}
                        className="flex items-center justify-between text-sm"
                      >
                        <div>
                          <span className="font-medium">
                            {li.product.product_name}
                          </span>
                          <span className="text-muted-foreground">
                            {" "}
                            x {li.quantity}
                          </span>
                        </div>
                        <span className="tabular-nums">
                          {ore(li.product.customer_price * li.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Totals */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Produkter</span>
                      <span className="tabular-nums">
                        {ore(totalProductPrice)}
                      </span>
                    </div>
                    {roofCost > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Takkostnad
                        </span>
                        <span className="tabular-nums">{ore(roofCost)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-medium text-base">
                      <span>Totalt kundpris</span>
                      <span className="tabular-nums">
                        {ore(totalCustomerPrice)}
                      </span>
                    </div>

                    {customerType === "privatperson" && greenDeduction > 0 && (
                      <>
                        <div className="flex justify-between text-green-600 dark:text-green-400">
                          <span>Grönt teknikavdrag</span>
                          <span className="tabular-nums">
                            -{ore(greenDeduction)}
                          </span>
                        </div>
                        <div className="flex justify-between font-bold text-lg">
                          <span>Pris efter avdrag</span>
                          <span className="tabular-nums">
                            {ore(totalAfterDeduction)}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {saveError && (
                <p className="text-sm text-destructive">{saveError}</p>
              )}
            </>
          )}
        </div>
      )}

      {/* Navigation */}
      {!savedQuoteId && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Tillbaka
          </Button>

          {step < 3 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed[step]}
            >
              Nästa
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Spara offert
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
