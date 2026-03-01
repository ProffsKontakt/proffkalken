"use client";

import { useTransition } from "react";
import { MoreHorizontal, Power } from "lucide-react";
import { togglePriceActive } from "../actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PriceRow {
  id: string;
  purchase_price: number;
  installer_fee: number;
  pk_margin: number;
  customer_price: number;
  is_active: boolean;
  products: { name: string; type: string } | null;
  installers: { name: string } | null;
}

function formatSEK(amountInOre: number): string {
  return `${(amountInOre / 100).toLocaleString("sv-SE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} kr`;
}

export function PricingTable({ prices }: { prices: PriceRow[] }) {
  const [isPending, startTransition] = useTransition();

  function handleToggle(price: PriceRow) {
    startTransition(async () => {
      await togglePriceActive(price.id, price.is_active);
    });
  }

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produkt</TableHead>
              <TableHead>Installatör</TableHead>
              <TableHead className="text-right">Inköpspris</TableHead>
              <TableHead className="text-right">Arvode</TableHead>
              <TableHead className="text-right">PK-marginal</TableHead>
              <TableHead className="text-right">Kundpris</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Åtgärder</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prices.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-muted-foreground py-8"
                >
                  Inga priser hittades
                </TableCell>
              </TableRow>
            ) : (
              prices.map((price) => (
                <TableRow key={price.id}>
                  <TableCell className="font-medium">
                    {price.products?.name ?? "–"}
                  </TableCell>
                  <TableCell>{price.installers?.name ?? "–"}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatSEK(price.purchase_price)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatSEK(price.installer_fee)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatSEK(price.pk_margin)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-medium">
                    {formatSEK(price.customer_price)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={price.is_active ? "outline" : "destructive"}
                      className={
                        price.is_active
                          ? "border-green-500 text-green-700 dark:text-green-400"
                          : ""
                      }
                    >
                      {price.is_active ? "Aktiv" : "Inaktiv"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Åtgärder</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleToggle(price)}
                          disabled={isPending}
                        >
                          <Power className="h-4 w-4" />
                          {price.is_active ? "Inaktivera" : "Aktivera"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile */}
      <div className="md:hidden space-y-3">
        {prices.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Inga priser hittades
          </p>
        ) : (
          prices.map((price) => (
            <div
              key={price.id}
              className="rounded-lg border bg-card p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    {price.products?.name ?? "–"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {price.installers?.name ?? "–"}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => handleToggle(price)}
                      disabled={isPending}
                    >
                      <Power className="h-4 w-4" />
                      {price.is_active ? "Inaktivera" : "Aktivera"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="grid grid-cols-2 gap-1 text-sm">
                <span className="text-muted-foreground">Kundpris:</span>
                <span className="text-right font-medium tabular-nums">
                  {formatSEK(price.customer_price)}
                </span>
                <span className="text-muted-foreground">Inköpspris:</span>
                <span className="text-right tabular-nums">
                  {formatSEK(price.purchase_price)}
                </span>
              </div>
              <Badge
                variant={price.is_active ? "outline" : "destructive"}
                className={
                  price.is_active
                    ? "border-green-500 text-green-700 dark:text-green-400"
                    : ""
                }
              >
                {price.is_active ? "Aktiv" : "Inaktiv"}
              </Badge>
            </div>
          ))
        )}
      </div>
    </>
  );
}
