"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { getInstallerPricingForOffer, calculatePrice, saveTieredOffer } from "../actions";
import type { TieredQuoteResult } from "@/lib/pricing/types";
import { PanelSelector } from "./panel-selector";
import { AddonSelector } from "./addon-selector";
import { BatterySelector } from "./battery-selector";
import { ExtraModulesSelector } from "./extra-modules-selector";
import { PriceSummaryCard } from "./price-summary-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface Installer { id: string; name: string }
interface GreenTechRule { id: string; category: string; deduction_percent: number; max_per_person: number }

interface PricingData {
  tiers: Array<{ id: string; label: string; min_panels: number; max_panels: number; base_price: number; extra_panel_price: number }>;
  addons: Array<{ id: string; name: string; price_per_panel: number; flat_price: number; is_per_panel: boolean }>;
  batteryOptions: Array<{ id: string; name: string; description: string | null; base_price: number }>;
  extraModules: Array<{ id: string; name: string; price: number }>;
  fixedCosts: Array<{ id: string; name: string; price: number; included_by_default: boolean }>;
}

interface Props {
  userId: string;
  role: string;
  installers: Installer[];
  greenTechRules: GreenTechRule[];
}

export function OfferConfigurator({ role, installers }: Props) {
  // Installer selection — auto-select if only one
  const [installerId, setInstallerId] = useState(installers.length === 1 ? installers[0].id : "");
  const [pricingData, setPricingData] = useState<PricingData | null>(null);
  const [loadingPricing, startPricingTransition] = useTransition();

  // Configuration state
  const [numPanels, setNumPanels] = useState(20);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [batteryOptionId, setBatteryOptionId] = useState<string | null>(null);
  const [extraModuleIds, setExtraModuleIds] = useState<string[]>([]);
  const [customerType, setCustomerType] = useState<"privatperson" | "foretag">("privatperson");
  const [numOwners, setNumOwners] = useState<1 | 2>(1);

  // Price result
  const [priceResult, setPriceResult] = useState<TieredQuoteResult | null>(null);
  const [calcPending, startCalcTransition] = useTransition();

  // Save state
  const [savePending, startSaveTransition] = useTransition();
  const [saveResult, setSaveResult] = useState<{ success?: boolean; quoteId?: string; error?: string } | null>(null);

  // Debounce timer for price calculation
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  // Load pricing data when installer changes
  useEffect(() => {
    if (!installerId) return;
    startPricingTransition(async () => {
      const data = await getInstallerPricingForOffer(installerId);
      setPricingData(data);
      // Reset selections
      setSelectedAddons([]);
      setBatteryOptionId(null);
      setExtraModuleIds([]);
      // Set initial panel count to the minimum of the first tier
      if (data.tiers.length > 0) {
        setNumPanels(data.tiers[0].min_panels);
      }
    });
  }, [installerId]);

  // Debounced price calculation
  const recalculate = useCallback(() => {
    if (!installerId || !pricingData) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      startCalcTransition(async () => {
        const result = await calculatePrice({
          installer_id: installerId,
          num_panels: numPanels,
          addon_ids: selectedAddons,
          battery_option_id: batteryOptionId,
          extra_module_ids: extraModuleIds,
          customer_type: customerType,
          num_owners: numOwners,
        });
        setPriceResult(result);
      });
    }, 300);
  }, [installerId, numPanels, selectedAddons, batteryOptionId, extraModuleIds, customerType, numOwners, pricingData]);

  // Trigger recalculation when config changes
  useEffect(() => {
    recalculate();
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [recalculate]);

  function handleSave() {
    setSaveResult(null);
    startSaveTransition(async () => {
      const result = await saveTieredOffer({
        installer_id: installerId,
        num_panels: numPanels,
        customer_type: customerType,
        num_owners: numOwners,
        addon_ids: selectedAddons,
        battery_option_id: batteryOptionId,
        extra_module_ids: extraModuleIds,
        tilt_degrees: 0,
        has_papptak: false,
        has_raspont: false,
        has_horizontal: false,
        has_scaffolding: false,
      });
      setSaveResult(result);
    });
  }

  // Panel range for slider
  const minPanels = pricingData?.tiers[0]?.min_panels ?? 15;
  const maxPanels = pricingData?.tiers[pricingData.tiers.length - 1]?.max_panels ?? 44;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      {/* Left column: configuration */}
      <div className="space-y-6">
        {/* Installer */}
        {installers.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Installatör</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={installerId} onValueChange={setInstallerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Välj installatör" />
                </SelectTrigger>
                <SelectContent>
                  {installers.map((inst) => (
                    <SelectItem key={inst.id} value={inst.id}>
                      {inst.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        {loadingPricing && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Laddar prisdata...
          </div>
        )}

        {pricingData && (
          <>
            {/* Panels */}
            <PanelSelector
              numPanels={numPanels}
              onNumPanelsChange={setNumPanels}
              min={minPanels}
              max={maxPanels}
              tiers={pricingData.tiers}
            />

            {/* Addons */}
            <AddonSelector
              addons={pricingData.addons}
              selectedIds={selectedAddons}
              onSelectionChange={setSelectedAddons}
              numPanels={numPanels}
            />

            {/* Battery */}
            <BatterySelector
              options={pricingData.batteryOptions}
              selectedId={batteryOptionId}
              onSelectionChange={setBatteryOptionId}
            />

            {/* Extra modules */}
            {batteryOptionId && pricingData.extraModules.length > 0 && (
              <ExtraModulesSelector
                modules={pricingData.extraModules}
                selectedIds={extraModuleIds}
                onSelectionChange={setExtraModuleIds}
              />
            )}

            {/* Customer */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Kunduppgifter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Kundtyp</Label>
                  <RadioGroup
                    value={customerType}
                    onValueChange={(v) => setCustomerType(v as "privatperson" | "foretag")}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="privatperson" id="privatperson" />
                      <Label htmlFor="privatperson">Privatperson</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="foretag" id="foretag" />
                      <Label htmlFor="foretag">Företag</Label>
                    </div>
                  </RadioGroup>
                </div>

                {customerType === "privatperson" && (
                  <div className="space-y-2">
                    <Label>Antal ägare</Label>
                    <RadioGroup
                      value={String(numOwners)}
                      onValueChange={(v) => setNumOwners(Number(v) as 1 | 2)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="1" id="owners-1" />
                        <Label htmlFor="owners-1">1 ägare</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="2" id="owners-2" />
                        <Label htmlFor="owners-2">2 ägare</Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Right column: sticky price summary */}
      <div className="lg:sticky lg:top-6 lg:self-start">
        <PriceSummaryCard
          result={priceResult}
          isCalculating={calcPending}
          role={role}
          onSave={handleSave}
          isSaving={savePending}
          saveResult={saveResult}
          numPanels={numPanels}
          customerType={customerType}
        />
      </div>
    </div>
  );
}
