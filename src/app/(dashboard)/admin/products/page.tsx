import { getProducts } from "./actions";
import { ProductTable } from "./components/product-table";
import { CreateProductDialog } from "./components/create-product-dialog";

export default async function AdminProductsPage() {
  // Auth + admin role verified by middleware and layout
  const products = await getProducts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Produkter</h1>
          <p className="text-muted-foreground">
            Hantera produktkatalogen
          </p>
        </div>
        <CreateProductDialog />
      </div>

      <ProductTable products={products} />
    </div>
  );
}
