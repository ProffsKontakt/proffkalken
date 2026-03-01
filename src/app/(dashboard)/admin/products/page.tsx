import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";
import { getProducts, createProduct, toggleProductActive } from "./actions";
import { ProductTable } from "./components/product-table";
import { CreateProductDialog } from "./components/create-product-dialog";

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (getUserRole(user) !== "admin") redirect("/");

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
