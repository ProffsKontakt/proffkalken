"use client";

import { useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createBatteryOption } from "../actions";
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

export function CreateBatteryDialog({ installerId, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await createBatteryOption({
        installer_id: installerId,
        name: fd.get("name") as string,
        description: (fd.get("description") as string) || undefined,
        base_price: Math.round(Number(fd.get("base_price")) * 100),
      });
      if (result.error) { setError(result.error); return; }
      setOpen(false);
      onCreated();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="mr-2 h-4 w-4" />Nytt batterialternativ</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nytt batterialternativ</DialogTitle>
          <DialogDescription>Batteri + växelriktarpaket.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name">Namn</Label>
            <Input id="name" name="name" placeholder="t.ex. Growatt 5kWh + SPH 5000" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Beskrivning</Label>
            <Input id="description" name="description" placeholder="Valfri beskrivning" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="base_price">Pris (kr)</Label>
            <Input id="base_price" name="base_price" type="number" step="1" required />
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
