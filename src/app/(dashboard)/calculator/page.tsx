import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCalculatorData } from "./actions";
import { QuoteCalculator } from "./components/quote-calculator";

export default async function CalculatorPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { userId, role, installers, roofTypes, greenTechRules } =
    await getCalculatorData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kalkylator</h1>
        <p className="text-muted-foreground">
          Skapa solcells- och batteriofferter
        </p>
      </div>

      <QuoteCalculator
        userId={userId}
        role={role}
        installers={installers}
        roofTypes={roofTypes}
        greenTechRules={greenTechRules}
      />
    </div>
  );
}
