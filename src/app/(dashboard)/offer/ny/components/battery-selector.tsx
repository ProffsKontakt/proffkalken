"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface BatteryOption {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
}

interface Props {
  options: BatteryOption[];
  selectedId: string | null;
  onSelectionChange: (id: string | null) => void;
}

function formatSEK(ore: number): string {
  return `${(ore / 100).toLocaleString("sv-SE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} kr`;
}

export function BatterySelector({ options, selectedId, onSelectionChange }: Props) {
  if (options.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Batteri</CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={selectedId ?? "none"}
          onValueChange={(v) => onSelectionChange(v === "none" ? null : v)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="none" id="battery-none" />
              <Label htmlFor="battery-none" className="cursor-pointer">Inget batteri</Label>
            </div>
          </div>
          {options.map((opt) => (
            <div key={opt.id} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value={opt.id} id={`battery-${opt.id}`} />
                <div>
                  <Label htmlFor={`battery-${opt.id}`} className="cursor-pointer">
                    {opt.name}
                  </Label>
                  {opt.description && (
                    <p className="text-xs text-muted-foreground">{opt.description}</p>
                  )}
                </div>
              </div>
              <span className="text-sm tabular-nums text-muted-foreground">
                +{formatSEK(opt.base_price)}
              </span>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}
