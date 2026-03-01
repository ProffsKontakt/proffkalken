"use client";

import { useState, useTransition } from "react";
import { Loader2, Upload, MoreHorizontal, Power } from "lucide-react";
import {
  getTieredPricingData,
  importSunBroPricing,
  updatePanelTier,
  updatePanelAddon,
  updateBatteryOption,
  updateExtraModule,
  updateFixedCost,
} from "../actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateTierDialog } from "./create-tier-dialog";
import { CreateAddonDialog } from "./create-addon-dialog";
import { CreateBatteryDialog } from "./create-battery-dialog";
import { CreateModuleDialog } from "./create-module-dialog";
import { CreateFixedCostDialog } from "./create-fixed-cost-dialog";

function formatSEK(ore: number): string {
  return `${(ore / 100).toLocaleString("sv-SE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} kr`;
}

interface TieredPricingManagerProps {
  installers: { id: string; name: string }[];
  initialInstallerId: string;
  initialData: {
    tiers: Array<{
      id: string; label: string; min_panels: number; max_panels: number;
      base_price: number; extra_panel_price: number; is_active: boolean;
    }>;
    addons: Array<{
      id: string; name: string; price_per_panel: number; flat_price: number;
      is_per_panel: boolean; is_active: boolean;
    }>;
    batteryOptions: Array<{
      id: string; name: string; description: string | null;
      base_price: number; is_active: boolean;
    }>;
    extraModules: Array<{
      id: string; name: string; price: number; is_active: boolean;
    }>;
    fixedCosts: Array<{
      id: string; name: string; price: number;
      included_by_default: boolean; is_active: boolean;
    }>;
  };
}

export function TieredPricingManager({
  installers,
  initialInstallerId,
  initialData,
}: TieredPricingManagerProps) {
  const [installerId, setInstallerId] = useState(initialInstallerId);
  const [data, setData] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  const [importPending, startImportTransition] = useTransition();

  function handleInstallerChange(newId: string) {
    setInstallerId(newId);
    startTransition(async () => {
      const newData = await getTieredPricingData(newId);
      setData(newData);
    });
  }

  function handleImport() {
    startImportTransition(async () => {
      const result = await importSunBroPricing(installerId);
      if (result.success) {
        const newData = await getTieredPricingData(installerId);
        setData(newData);
      }
    });
  }

  function handleToggleTier(id: string, isActive: boolean) {
    startTransition(async () => {
      await updatePanelTier(id, { is_active: !isActive });
      const newData = await getTieredPricingData(installerId);
      setData(newData);
    });
  }

  function handleToggleAddon(id: string, isActive: boolean) {
    startTransition(async () => {
      await updatePanelAddon(id, { is_active: !isActive });
      const newData = await getTieredPricingData(installerId);
      setData(newData);
    });
  }

  function handleToggleBattery(id: string, isActive: boolean) {
    startTransition(async () => {
      await updateBatteryOption(id, { is_active: !isActive });
      const newData = await getTieredPricingData(installerId);
      setData(newData);
    });
  }

  function handleToggleModule(id: string, isActive: boolean) {
    startTransition(async () => {
      await updateExtraModule(id, { is_active: !isActive });
      const newData = await getTieredPricingData(installerId);
      setData(newData);
    });
  }

  function handleToggleFixed(id: string, isActive: boolean) {
    startTransition(async () => {
      await updateFixedCost(id, { is_active: !isActive });
      const newData = await getTieredPricingData(installerId);
      setData(newData);
    });
  }

  async function refreshData() {
    startTransition(async () => {
      const newData = await getTieredPricingData(installerId);
      setData(newData);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Select value={installerId} onValueChange={handleInstallerChange}>
          <SelectTrigger className="w-[250px]">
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

        <Button
          variant="outline"
          onClick={handleImport}
          disabled={importPending || !installerId}
        >
          {importPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          Importera Sun-Bro-priser
        </Button>
      </div>

      {isPending && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Laddar...
        </div>
      )}

      <Tabs defaultValue="tiers">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="tiers">Panelintervall</TabsTrigger>
          <TabsTrigger value="addons">Tillägg</TabsTrigger>
          <TabsTrigger value="batteries">Batterier</TabsTrigger>
          <TabsTrigger value="modules">Extramoduler</TabsTrigger>
          <TabsTrigger value="fixed">Fasta kostnader</TabsTrigger>
        </TabsList>

        {/* Panel Tiers Tab */}
        <TabsContent value="tiers" className="space-y-4">
          <div className="flex justify-end">
            <CreateTierDialog installerId={installerId} onCreated={refreshData} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Intervall</TableHead>
                <TableHead className="text-right">Min paneler</TableHead>
                <TableHead className="text-right">Max paneler</TableHead>
                <TableHead className="text-right">Baspris</TableHead>
                <TableHead className="text-right">Extra/panel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"><span className="sr-only">Åtgärder</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.tiers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    Inga prisintervall. Klicka &quot;Importera Sun-Bro-priser&quot; för att komma igång.
                  </TableCell>
                </TableRow>
              ) : (
                data.tiers.map((tier) => (
                  <TableRow key={tier.id}>
                    <TableCell className="font-medium">{tier.label}</TableCell>
                    <TableCell className="text-right tabular-nums">{tier.min_panels}</TableCell>
                    <TableCell className="text-right tabular-nums">{tier.max_panels}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatSEK(tier.base_price)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatSEK(tier.extra_panel_price)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={tier.is_active ? "outline" : "destructive"}
                        className={tier.is_active ? "border-green-500 text-green-700 dark:text-green-400" : ""}
                      >
                        {tier.is_active ? "Aktiv" : "Inaktiv"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleToggleTier(tier.id, tier.is_active)} disabled={isPending}>
                            <Power className="h-4 w-4" />
                            {tier.is_active ? "Inaktivera" : "Aktivera"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>

        {/* Addons Tab */}
        <TabsContent value="addons" className="space-y-4">
          <div className="flex justify-end">
            <CreateAddonDialog installerId={installerId} onCreated={refreshData} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Namn</TableHead>
                <TableHead className="text-right">Pris/panel</TableHead>
                <TableHead className="text-right">Fast pris</TableHead>
                <TableHead>Typ</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"><span className="sr-only">Åtgärder</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.addons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    Inga tillägg konfigurerade
                  </TableCell>
                </TableRow>
              ) : (
                data.addons.map((addon) => (
                  <TableRow key={addon.id}>
                    <TableCell className="font-medium">{addon.name}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {addon.is_per_panel ? formatSEK(addon.price_per_panel) : "–"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {!addon.is_per_panel ? formatSEK(addon.flat_price) : "–"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{addon.is_per_panel ? "Per panel" : "Fast"}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={addon.is_active ? "outline" : "destructive"}
                        className={addon.is_active ? "border-green-500 text-green-700 dark:text-green-400" : ""}
                      >
                        {addon.is_active ? "Aktiv" : "Inaktiv"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleToggleAddon(addon.id, addon.is_active)} disabled={isPending}>
                            <Power className="h-4 w-4" />
                            {addon.is_active ? "Inaktivera" : "Aktivera"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>

        {/* Battery Options Tab */}
        <TabsContent value="batteries" className="space-y-4">
          <div className="flex justify-end">
            <CreateBatteryDialog installerId={installerId} onCreated={refreshData} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Namn</TableHead>
                <TableHead>Beskrivning</TableHead>
                <TableHead className="text-right">Pris</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"><span className="sr-only">Åtgärder</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.batteryOptions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Inga batterialternativ konfigurerade
                  </TableCell>
                </TableRow>
              ) : (
                data.batteryOptions.map((bat) => (
                  <TableRow key={bat.id}>
                    <TableCell className="font-medium">{bat.name}</TableCell>
                    <TableCell className="text-muted-foreground">{bat.description ?? "–"}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatSEK(bat.base_price)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={bat.is_active ? "outline" : "destructive"}
                        className={bat.is_active ? "border-green-500 text-green-700 dark:text-green-400" : ""}
                      >
                        {bat.is_active ? "Aktiv" : "Inaktiv"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleToggleBattery(bat.id, bat.is_active)} disabled={isPending}>
                            <Power className="h-4 w-4" />
                            {bat.is_active ? "Inaktivera" : "Aktivera"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>

        {/* Extra Modules Tab */}
        <TabsContent value="modules" className="space-y-4">
          <div className="flex justify-end">
            <CreateModuleDialog installerId={installerId} onCreated={refreshData} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Namn</TableHead>
                <TableHead className="text-right">Pris</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"><span className="sr-only">Åtgärder</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.extraModules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    Inga extramoduler konfigurerade
                  </TableCell>
                </TableRow>
              ) : (
                data.extraModules.map((mod) => (
                  <TableRow key={mod.id}>
                    <TableCell className="font-medium">{mod.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatSEK(mod.price)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={mod.is_active ? "outline" : "destructive"}
                        className={mod.is_active ? "border-green-500 text-green-700 dark:text-green-400" : ""}
                      >
                        {mod.is_active ? "Aktiv" : "Inaktiv"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleToggleModule(mod.id, mod.is_active)} disabled={isPending}>
                            <Power className="h-4 w-4" />
                            {mod.is_active ? "Inaktivera" : "Aktivera"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>

        {/* Fixed Costs Tab */}
        <TabsContent value="fixed" className="space-y-4">
          <div className="flex justify-end">
            <CreateFixedCostDialog installerId={installerId} onCreated={refreshData} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Namn</TableHead>
                <TableHead className="text-right">Pris</TableHead>
                <TableHead>Standard</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"><span className="sr-only">Åtgärder</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.fixedCosts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Inga fasta kostnader konfigurerade
                  </TableCell>
                </TableRow>
              ) : (
                data.fixedCosts.map((fc) => (
                  <TableRow key={fc.id}>
                    <TableCell className="font-medium">{fc.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatSEK(fc.price)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{fc.included_by_default ? "Ja" : "Nej"}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={fc.is_active ? "outline" : "destructive"}
                        className={fc.is_active ? "border-green-500 text-green-700 dark:text-green-400" : ""}
                      >
                        {fc.is_active ? "Aktiv" : "Inaktiv"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleToggleFixed(fc.id, fc.is_active)} disabled={isPending}>
                            <Power className="h-4 w-4" />
                            {fc.is_active ? "Inaktivera" : "Aktivera"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </div>
  );
}
