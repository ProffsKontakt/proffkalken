"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createProduct } from "../actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CreateProductDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");
  const [type, setType] = useState("solpanel");
  const dialogRef = useRef<HTMLDivElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");

    const formData = new FormData(e.currentTarget);
    formData.set("type", type);

    startTransition(async () => {
      const result = await createProduct(formData);
      if (result.error) {
        setServerError(result.error);
        return;
      }
      setOpen(false);
    });
  }

  function handleOpenChange(newOpen: boolean) {
    setOpen(newOpen);
    if (!newOpen) {
      setServerError("");
      setType("solpanel");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Lägg till produkt
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" ref={dialogRef}>
        <DialogHeader>
          <DialogTitle>Ny produkt</DialogTitle>
          <DialogDescription>
            Lägg till en ny produkt i katalogen.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name">Produktnamn</Label>
            <Input id="name" name="name" placeholder="T.ex. Huawei LUNA 2000" required />
          </div>

          <div className="space-y-2">
            <Label>Typ</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Välj typ" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60" container={dialogRef.current}>
                <SelectItem value="solpanel">Solpanel</SelectItem>
                <SelectItem value="batteri">Batteri</SelectItem>
                <SelectItem value="vaxelriktare">Växelriktare</SelectItem>
                <SelectItem value="smartmatare">Smartmätare</SelectItem>
                <SelectItem value="kablage">Kablage</SelectItem>
                <SelectItem value="montagesystem">Montagesystem</SelectItem>
                <SelectItem value="extrakomponent">Extra</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="brand">Märke</Label>
            <Input id="brand" name="brand" placeholder="T.ex. Huawei" />
          </div>

          {type === "solpanel" ? (
            <div className="space-y-2">
              <Label htmlFor="watt_per_panel">Watt per panel</Label>
              <Input
                id="watt_per_panel"
                name="watt_per_panel"
                type="number"
                placeholder="T.ex. 440"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="capacity_kwh">Kapacitet (kWh)</Label>
              <Input
                id="capacity_kwh"
                name="capacity_kwh"
                type="number"
                step="0.1"
                placeholder="T.ex. 5.0"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Beskrivning</Label>
            <Input id="description" name="description" placeholder="Valfri beskrivning" />
          </div>

          {serverError && (
            <p className="text-sm text-destructive">{serverError}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Avbryt
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Skapa produkt
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
