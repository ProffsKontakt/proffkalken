"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface Addon {
  id: string;
  name: string;
  price_per_panel: number;
  flat_price: number;
  is_per_panel: boolean;
}

interface Props {
  addons: Addon[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  numPanels: number;
}

function formatSEK(ore: number): string {
  return `${(ore / 100).toLocaleString("sv-SE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} kr`;
}

export function AddonSelector({ addons, selectedIds, onSelectionChange, numPanels }: Props) {
  if (addons.length === 0) return null;

  function toggleAddon(id: string) {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((x) => x !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Tak &amp; tillval</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {addons.map((addon) => {
          const cost = addon.is_per_panel
            ? addon.price_per_panel * numPanels
            : addon.flat_price;

          return (
            <div key={addon.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id={addon.id}
                  checked={selectedIds.includes(addon.id)}
                  onCheckedChange={() => toggleAddon(addon.id)}
                />
                <Label htmlFor={addon.id} className="cursor-pointer">
                  {addon.name}
                </Label>
              </div>
              <span className="text-sm tabular-nums text-muted-foreground">
                +{formatSEK(cost)}
                {addon.is_per_panel && (
                  <span className="text-xs"> ({formatSEK(addon.price_per_panel)}/panel)</span>
                )}
              </span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
