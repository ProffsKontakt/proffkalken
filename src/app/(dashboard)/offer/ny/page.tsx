import { getOfferData } from "./actions";
import { OfferConfigurator } from "./components/offer-configurator";

export default async function NewOfferPage() {
  const data = await getOfferData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ny offert</h1>
        <p className="text-muted-foreground">
          Konfigurera solcellspaket och se pris direkt
        </p>
      </div>

      <OfferConfigurator
        userId={data.userId}
        role={data.role}
        installers={data.installers}
        greenTechRules={data.greenTechRules}
      />
    </div>
  );
}
