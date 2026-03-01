"use client";

import { useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createPanelTier } from "../actions";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  installerId: string;
  onCreated: () => void;
}

export function CreateTierDialog({ installerId, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await createPanelTier({
        installer_id: installerId,
        label: fd.get("label") as string,
        min_panels: Number(fd.get("min_panels")),
        max_panels: Number(fd.get("max_panels")),
        base_price: Math.round(Number(fd.get("base_price")) * 100),
        extra_panel_price: Math.round(Number(fd.get("extra_panel_price")) * 100),
      });
      if (result.error) { setError(result.error); return; }
      setOpen(false);
      onCreated();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="mr-2 h-4 w-4" />Nytt intervall</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nytt panelintervall</DialogTitle>
          <DialogDescription>Ange prisintervall för ett panelantal-spann.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="label">Etikett</Label>
            <Input id="label" name="label" placeholder="t.ex. 15–19 paneler" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="min_panels">Min paneler</Label>
              <Input id="min_panels" name="min_panels" type="number" min="1" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max_panels">Max paneler</Label>
              <Input id="max_panels" name="max_panels" type="number" min="1" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="base_price">Baspris (kr)</Label>
              <Input id="base_price" name="base_price" type="number" step="1" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="extra_panel_price">Extra/panel (kr)</Label>
              <Input id="extra_panel_price" name="extra_panel_price" type="number" step="1" required />
            </div>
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
