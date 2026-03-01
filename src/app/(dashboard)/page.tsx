import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function DashboardPage() {
  const supabase = await createClient();

  // getUser is already verified by middleware + layout — use getSession for speed
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session!.user;

  const { data: profile } = await supabase
    .from("profiles")
    .select("namn, role")
    .eq("id", user.id)
    .single();

  const role = getUserRole(user);
  const isAdminUser = role === "admin";

  const today = new Date().toLocaleDateString("sv-SE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            Välkommen, {profile?.namn ?? "Användare"}!
          </CardTitle>
          <CardDescription>
            {isAdminUser
              ? "Du har tillgång till alla administrativa funktioner."
              : "Du kan skapa och hantera offerter."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{today}</p>
        </CardContent>
      </Card>
    </div>
  );
}
