"use client";

import { useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createPanelAddon } from "../actions";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

interface Props {
  installerId: string;
  onCreated: () => void;
}

export function CreateAddonDialog({ installerId, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [isPerPanel, setIsPerPanel] = useState(true);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await createPanelAddon({
        installer_id: installerId,
        name: fd.get("name") as string,
        is_per_panel: isPerPanel,
        price_per_panel: isPerPanel ? Math.round(Number(fd.get("price")) * 100) : 0,
        flat_price: !isPerPanel ? Math.round(Number(fd.get("price")) * 100) : 0,
      });
      if (result.error) { setError(result.error); return; }
      setOpen(false);
      onCreated();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="mr-2 h-4 w-4" />Nytt tillägg</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nytt tillägg</DialogTitle>
          <DialogDescription>Lägg till ett pris-tillägg (per panel eller fast).</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name">Namn</Label>
            <Input id="name" name="name" placeholder="t.ex. Tilt 15°" required />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="is_per_panel"
              checked={isPerPanel}
              onCheckedChange={(v) => setIsPerPanel(v === true)}
            />
            <Label htmlFor="is_per_panel">Pris per panel</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">{isPerPanel ? "Pris per panel (kr)" : "Fast pris (kr)"}</Label>
            <Input id="price" name="price" type="number" step="1" required />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Avbryt</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Skapa
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
