import { getPrices, getProductsAndInstallers } from "./actions";
import { PricingTable } from "./components/pricing-table";
import { CreatePriceDialog } from "./components/create-price-dialog";

export default async function AdminPricingPage() {
  // Auth + admin role verified by middleware and layout
  const [prices, { products, installers }] = await Promise.all([
    getPrices(),
    getProductsAndInstallers(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Prissättning</h1>
          <p className="text-muted-foreground">
            Hantera produktpriser per installatör
          </p>
        </div>
        <CreatePriceDialog products={products} installers={installers} />
      </div>

      <PricingTable prices={prices} />
    </div>
  );
}
