"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface Tier {
  id: string;
  label: string;
  min_panels: number;
  max_panels: number;
}

interface Props {
  numPanels: number;
  onNumPanelsChange: (n: number) => void;
  min: number;
  max: number;
  tiers: Tier[];
}

export function PanelSelector({ numPanels, onNumPanelsChange, min, max, tiers }: Props) {
  const currentTier = tiers.find((t) => numPanels >= t.min_panels && numPanels <= t.max_panels);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Antal paneler</CardTitle>
          {currentTier && (
            <Badge variant="secondary">{currentTier.label}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Slider
            value={[numPanels]}
            onValueChange={([v]) => onNumPanelsChange(v)}
            min={min}
            max={max}
            step={1}
            className="flex-1"
          />
          <Input
            type="number"
            value={numPanels}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (v >= min && v <= max) onNumPanelsChange(v);
            }}
            min={min}
            max={max}
            className="w-20 text-center tabular-nums"
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{min} paneler</span>
          <span>{max} paneler</span>
        </div>
      </CardContent>
    </Card>
  );
}
