import { getUsers } from "./actions";
import { UserTable } from "./components/user-table";
import { CreateUserDialog } from "./components/create-user-dialog";

export default async function AdminUsersPage() {
  // Auth + admin role verified by middleware and layout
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
