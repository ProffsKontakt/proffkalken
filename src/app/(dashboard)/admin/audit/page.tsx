import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface AuditEntry {
  namn: string;
  email: string;
  last_sign_in: string | null;
  is_active: boolean;
}

export default async function AdminAuditPage() {
  // Auth + admin role verified by middleware and layout
  const supabase = await createClient();
  const adminClient = createAdminClient();

  // Parallel fetch: auth users + profiles
  const [authResult, profilesResult] = await Promise.all([
    adminClient.auth.admin.listUsers({ perPage: 100 }),
    supabase.from("profiles").select("id, namn, is_active"),
  ]);

  const { data: { users: authUsers }, error: authError } = authResult;
  const { data: profiles } = profilesResult;

  const profileMap = new Map(
    (profiles ?? []).map((p) => [p.id, { namn: p.namn, is_active: p.is_active }])
  );

  const auditEntries: AuditEntry[] = (authUsers ?? [])
    .map((authUser) => {
      const profile = profileMap.get(authUser.id);
      return {
        namn: profile?.namn ?? authUser.user_metadata?.namn ?? "Okänd",
        email: authUser.email ?? "",
        last_sign_in: authUser.last_sign_in_at ?? null,
        is_active: profile?.is_active ?? true,
      };
    })
    .sort((a, b) => {
      // Most recent login first, never-logged-in last
      if (!a.last_sign_in && !b.last_sign_in) return 0;
      if (!a.last_sign_in) return 1;
      if (!b.last_sign_in) return -1;
      return (
        new Date(b.last_sign_in).getTime() -
        new Date(a.last_sign_in).getTime()
      );
    });

  function formatDate(iso: string | null): string {
    if (!iso) return "Aldrig inloggad";
    return new Date(iso).toLocaleString("sv-SE", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Inloggningslogg</h1>
        <p className="text-muted-foreground">
          Översikt över senaste inloggningar för alla användare
        </p>
      </div>

      {authError ? (
        <div className="rounded-lg border bg-card p-6 text-center">
          <p className="text-muted-foreground">
            Kunde inte hämta inloggningsloggen. Kontrollera att
            SUPABASE_SERVICE_ROLE_KEY är konfigurerad.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Användare</TableHead>
                  <TableHead>E-post</TableHead>
                  <TableHead>Senaste inloggning</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditEntries.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground py-8"
                    >
                      Inga användare hittades
                    </TableCell>
                  </TableRow>
                ) : (
                  auditEntries.map((entry) => (
                    <TableRow key={entry.email}>
                      <TableCell className="font-medium">
                        {entry.namn}
                      </TableCell>
                      <TableCell>{entry.email}</TableCell>
                      <TableCell>{formatDate(entry.last_sign_in)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={entry.is_active ? "outline" : "destructive"}
                          className={
                            entry.is_active
                              ? "border-green-500 text-green-700 dark:text-green-400"
                              : ""
                          }
                        >
                          {entry.is_active ? "Aktiv" : "Inaktiv"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile card layout */}
          <div className="md:hidden space-y-3">
            {auditEntries.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Inga användare hittades
              </p>
            ) : (
              auditEntries.map((entry) => (
                <div
                  key={entry.email}
                  className="rounded-lg border bg-card p-4 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{entry.namn}</p>
                    <Badge
                      variant={entry.is_active ? "outline" : "destructive"}
                      className={
                        entry.is_active
                          ? "border-green-500 text-green-700 dark:text-green-400"
                          : ""
                      }
                    >
                      {entry.is_active ? "Aktiv" : "Inaktiv"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {entry.email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Senast: {formatDate(entry.last_sign_in)}
                  </p>
                </div>
              ))
            )}
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground">
        Detaljerad händelselogg (login, logout, lösenordsändring m.m.) finns
        tillgänglig via Supabase Dashboard under Authentication &gt; Logs.
      </p>
    </div>
  );
}
