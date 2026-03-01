import { getInstallers, getTieredPricingData } from "./actions";
import { TieredPricingManager } from "./components/tiered-pricing-manager";

export default async function AdminTieredPricingPage() {
  const installers = await getInstallers();

  // Load pricing for the first installer by default
  const firstInstaller = installers[0];
  const pricingData = firstInstaller
    ? await getTieredPricingData(firstInstaller.id)
    : { tiers: [], addons: [], batteryOptions: [], extraModules: [], fixedCosts: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Prisintervall</h1>
        <p className="text-muted-foreground">
          Hantera paketpriser, tillägg och batterialternativ per installatör
        </p>
      </div>

      <TieredPricingManager
        installers={installers}
        initialInstallerId={firstInstaller?.id ?? ""}
        initialData={pricingData}
      />
    </div>
  );
}
