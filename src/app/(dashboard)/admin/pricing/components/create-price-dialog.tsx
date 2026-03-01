"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createPrice } from "../actions";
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

interface CreatePriceDialogProps {
  products: { id: string; name: string; type: string }[];
  installers: { id: string; name: string }[];
}

export function CreatePriceDialog({
  products,
  installers,
}: CreatePriceDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");
  const [productId, setProductId] = useState("");
  const [installerId, setInstallerId] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");

    const formData = new FormData(e.currentTarget);
    formData.set("product_id", productId);
    formData.set("installer_id", installerId);

    // Convert SEK input to öre for storage
    for (const field of ["purchase_price", "installer_fee", "pk_margin", "customer_price"]) {
      const sekValue = parseFloat(formData.get(field) as string);
      formData.set(field, String(Math.round(sekValue * 100)));
    }

    startTransition(async () => {
      const result = await createPrice(formData);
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
      setProductId("");
      setInstallerId("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Lägg till pris
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" ref={dialogRef}>
        <DialogHeader>
          <DialogTitle>Nytt produktpris</DialogTitle>
          <DialogDescription>
            Koppla ett pris till en produkt och installatör. Alla belopp i SEK.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Produkt</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Välj produkt" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60" container={dialogRef.current}>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Installatör</Label>
            <Select value={installerId} onValueChange={setInstallerId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Välj installatör" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60" container={dialogRef.current}>
                {installers.map((i) => (
                  <SelectItem key={i.id} value={i.id}>
                    {i.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchase_price">Inköpspris (kr)</Label>
              <Input
                id="purchase_price"
                name="purchase_price"
                type="number"
                step="0.01"
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="installer_fee">Arvode (kr)</Label>
              <Input
                id="installer_fee"
                name="installer_fee"
                type="number"
                step="0.01"
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pk_margin">PK-marginal (kr)</Label>
              <Input
                id="pk_margin"
                name="pk_margin"
                type="number"
                step="0.01"
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer_price">Kundpris (kr)</Label>
              <Input
                id="customer_price"
                name="customer_price"
                type="number"
                step="0.01"
                placeholder="0"
                required
              />
            </div>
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
              Skapa pris
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
