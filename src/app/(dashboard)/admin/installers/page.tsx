import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";
import { getInstallers } from "./actions";
import { InstallerTable } from "./components/installer-table";
import { CreateInstallerDialog } from "./components/create-installer-dialog";

export default async function AdminInstallersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (getUserRole(user) !== "admin") redirect("/");

  const installers = await getInstallers();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Installatörer</h1>
          <p className="text-muted-foreground">
            Hantera installatörer och kontaktuppgifter
          </p>
        </div>
        <CreateInstallerDialog />
      </div>

      <InstallerTable installers={installers} />
    </div>
  );
}
