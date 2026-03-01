"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface Module {
  id: string;
  name: string;
  price: number;
}

interface Props {
  modules: Module[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

function formatSEK(ore: number): string {
  return `${(ore / 100).toLocaleString("sv-SE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} kr`;
}

export function ExtraModulesSelector({ modules, selectedIds, onSelectionChange }: Props) {
  function toggleModule(id: string) {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((x) => x !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Extra batterimoduler</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {modules.map((mod) => (
          <div key={mod.id} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Checkbox
                id={mod.id}
                checked={selectedIds.includes(mod.id)}
                onCheckedChange={() => toggleModule(mod.id)}
              />
              <Label htmlFor={mod.id} className="cursor-pointer">
                {mod.name}
              </Label>
            </div>
            <span className="text-sm tabular-nums text-muted-foreground">
              +{formatSEK(mod.price)}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
