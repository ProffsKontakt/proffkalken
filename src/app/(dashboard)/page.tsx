import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("namn, role")
    .eq("id", user.id)
    .single();

  const role = getUserRole(user);
  const displayRole = role === "admin" ? "Admin" : "Saljare";

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          Valkommen, {profile?.namn ?? "Anvandare"}!
        </h1>
        <p className="mt-2 text-muted-foreground">
          Roll: {displayRole}
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          Instrumentpanelen byggs i nasta plan.
        </p>
      </div>
    </div>
  );
}
