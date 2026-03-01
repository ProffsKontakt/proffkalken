"use client";

import { useTransition } from "react";
import { MoreHorizontal, Power, Loader2 } from "lucide-react";
import { toggleProductActive } from "../actions";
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

interface Product {
  id: string;
  name: string;
  type: string;
  brand: string | null;
  capacity_kwh: number | null;
  watt_per_panel: number | null;
  is_active: boolean;
}

const typeLabels: Record<string, string> = {
  batteri: "Batteri",
  solpanel: "Solpanel",
  vaxelriktare: "Växelriktare",
  smartmatare: "Smartmätare",
  kablage: "Kablage",
  montagesystem: "Montagesystem",
  extrakomponent: "Extra",
};

export function ProductTable({ products }: { products: Product[] }) {
  const [isPending, startTransition] = useTransition();

  function handleToggle(product: Product) {
    startTransition(async () => {
      await toggleProductActive(product.id, product.is_active);
    });
  }

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Namn</TableHead>
              <TableHead>Typ</TableHead>
              <TableHead>Märke</TableHead>
              <TableHead>Kapacitet</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Åtgärder</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-8"
                >
                  Inga produkter hittades
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {typeLabels[product.type] ?? product.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{product.brand ?? "–"}</TableCell>
                  <TableCell>
                    {product.type === "solpanel" && product.watt_per_panel
                      ? `${product.watt_per_panel} W`
                      : product.capacity_kwh
                        ? `${product.capacity_kwh} kWh`
                        : "–"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={product.is_active ? "outline" : "destructive"}
                      className={
                        product.is_active
                          ? "border-green-500 text-green-700 dark:text-green-400"
                          : ""
                      }
                    >
                      {product.is_active ? "Aktiv" : "Inaktiv"}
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
                          onClick={() => handleToggle(product)}
                          disabled={isPending}
                        >
                          <Power className="h-4 w-4" />
                          {product.is_active ? "Inaktivera" : "Aktivera"}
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
        {products.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Inga produkter hittades
          </p>
        ) : (
          products.map((product) => (
            <div
              key={product.id}
              className="rounded-lg border bg-card p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium">{product.name}</p>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => handleToggle(product)}
                      disabled={isPending}
                    >
                      <Power className="h-4 w-4" />
                      {product.is_active ? "Inaktivera" : "Aktivera"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary">
                  {typeLabels[product.type] ?? product.type}
                </Badge>
                <Badge
                  variant={product.is_active ? "outline" : "destructive"}
                  className={
                    product.is_active
                      ? "border-green-500 text-green-700 dark:text-green-400"
                      : ""
                  }
                >
                  {product.is_active ? "Aktiv" : "Inaktiv"}
                </Badge>
                {product.brand && (
                  <span className="text-xs text-muted-foreground">
                    {product.brand}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
