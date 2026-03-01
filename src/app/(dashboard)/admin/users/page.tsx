import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/types/roles";
import { getUsers } from "./actions";
import { UserTable } from "./components/user-table";
import { CreateUserDialog } from "./components/create-user-dialog";

export default async function AdminUsersPage() {
  // Defense in depth: verify admin role in the page itself
  // (middleware already blocks non-admins, but this is an extra safety layer)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const role = getUserRole(user);
  if (role !== "admin") redirect("/");

  const users = await getUsers();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Användare</h1>
          <p className="text-muted-foreground">
            Hantera användare och behörigheter
          </p>
        </div>
        <CreateUserDialog />
      </div>

      <UserTable users={users} />
    </div>
  );
}
