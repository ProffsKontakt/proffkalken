"use client";

import { Loader2, Save, CheckCircle2 } from "lucide-react";
import type { TieredQuoteResult } from "@/lib/pricing/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

interface Props {
  result: TieredQuoteResult | null;
  isCalculating: boolean;
  role: string;
  onSave: () => void;
  isSaving: boolean;
  saveResult: { success?: boolean; quoteId?: string; error?: string } | null;
  numPanels: number;
  customerType: "privatperson" | "foretag";
}

function formatSEK(ore: number): string {
  return `${(ore / 100).toLocaleString("sv-SE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} kr`;
}

const VAT_RATE = 0.25;

export function PriceSummaryCard({
  result,
  isCalculating,
  role,
  onSave,
  isSaving,
  saveResult,
  numPanels,
  customerType,
}: Props) {
  const isAdmin = role === "admin";

  if (!result && !isCalculating) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Prissammanställning</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Välj installatör och antal paneler för att se pris.
          </p>
        </CardContent>
      </Card>
    );
  }

  const costExVat = result?.cost_price ?? 0;
  const costInclVat = Math.round(costExVat * (1 + VAT_RATE));
  const greenDeduction = result?.total_green_deduction ?? 0;
  const priceAfterDeduction = costInclVat - greenDeduction;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Prissammanställning</CardTitle>
          {isCalculating && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {result?.error ? (
          <p className="text-sm text-destructive">{result.error}</p>
        ) : result ? (
          <>
            <div className="text-sm text-muted-foreground">
              {numPanels} paneler &middot; {result.tier_label}
            </div>

            {/* Cost breakdown (admin only) */}
            {isAdmin && (
              <>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Baspris (installer)</span>
                    <span className="tabular-nums">{formatSEK(result.base_price)}</span>
                  </div>
                  {result.extra_panels > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Extra paneler ({result.extra_panels} st)</span>
                      <span className="tabular-nums">{formatSEK(result.extra_panels_cost)}</span>
                    </div>
                  )}
                  {result.addons_cost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tillägg</span>
                      <span className="tabular-nums">{formatSEK(result.addons_cost)}</span>
                    </div>
                  )}
                  {result.battery_cost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Batteri</span>
                      <span className="tabular-nums">{formatSEK(result.battery_cost)}</span>
                    </div>
                  )}
                  {result.modules_cost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Extramoduler</span>
                      <span className="tabular-nums">{formatSEK(result.modules_cost)}</span>
                    </div>
                  )}
                  {result.fixed_costs > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Fasta kostnader</span>
                      <span className="tabular-nums">{formatSEK(result.fixed_costs)}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between text-sm font-medium">
                  <span>Kostnadspris (ex. moms)</span>
                  <span className="tabular-nums">{formatSEK(costExVat)}</span>
                </div>

                <Separator />
              </>
            )}

            {/* Customer pricing (visible to all) */}
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Kundpris (ex. moms)</span>
                <span className="tabular-nums">{formatSEK(costExVat)}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Kundpris (ink. moms)</span>
                <span className="tabular-nums">{formatSEK(costInclVat)}</span>
              </div>
            </div>

            {customerType === "privatperson" && greenDeduction > 0 && (
              <>
                <Separator />
                <div className="space-y-1 text-sm">
                  {result.solar_deduction > 0 && (
                    <div className="flex justify-between text-green-700 dark:text-green-400">
                      <span>Grönt avdrag (solceller)</span>
                      <span className="tabular-nums">-{formatSEK(result.solar_deduction)}</span>
                    </div>
                  )}
                  {result.battery_deduction > 0 && (
                    <div className="flex justify-between text-green-700 dark:text-green-400">
                      <span>Grönt avdrag (batteri)</span>
                      <span className="tabular-nums">-{formatSEK(result.battery_deduction)}</span>
                    </div>
                  )}
                </div>
              </>
            )}

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Pris efter avdrag</span>
              <span className="tabular-nums">{formatSEK(priceAfterDeduction)}</span>
            </div>

            {/* Save button */}
            <Button
              className="w-full"
              onClick={onSave}
              disabled={isSaving || !!result.error}
            >
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : saveResult?.success ? (
                <CheckCircle2 className="mr-2 h-4 w-4" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {saveResult?.success ? "Offert sparad!" : "Spara offert"}
            </Button>

            {saveResult?.error && (
              <p className="text-sm text-destructive">{saveResult.error}</p>
            )}
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
