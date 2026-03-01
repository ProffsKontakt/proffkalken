"use client";

import { useState, useTransition } from "react";
import {
  MoreHorizontal,
  KeyRound,
  UserX,
  UserCheck,
  Loader2,
} from "lucide-react";
import type { Profile } from "@/lib/types/roles";
import { toggleUserActive, resetUserPassword } from "../actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface UserTableProps {
  users: Profile[];
}

export function UserTable({ users }: UserTableProps) {
  const [isPending, startTransition] = useTransition();

  // Password reset dialog state
  const [resetDialog, setResetDialog] = useState<{
    open: boolean;
    user: Profile | null;
  }>({ open: false, user: null });
  const [newPassword, setNewPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);

  // Confirm toggle dialog state
  const [toggleDialog, setToggleDialog] = useState<{
    open: boolean;
    user: Profile | null;
  }>({ open: false, user: null });
  const [toggleError, setToggleError] = useState("");

  function handleResetOpen(user: Profile) {
    setNewPassword("");
    setResetError("");
    setResetSuccess(false);
    setResetDialog({ open: true, user });
  }

  function handleResetSubmit() {
    if (!resetDialog.user) return;
    startTransition(async () => {
      const result = await resetUserPassword(
        resetDialog.user!.id,
        newPassword
      );
      if (result.error) {
        setResetError(result.error);
      } else {
        setResetSuccess(true);
        setTimeout(() => setResetDialog({ open: false, user: null }), 1200);
      }
    });
  }

  function handleToggleOpen(user: Profile) {
    setToggleError("");
    setToggleDialog({ open: true, user });
  }

  function handleToggleConfirm() {
    if (!toggleDialog.user) return;
    startTransition(async () => {
      const result = await toggleUserActive(
        toggleDialog.user!.id,
        toggleDialog.user!.is_active
      );
      if (result.error) {
        setToggleError(result.error);
      } else {
        setToggleDialog({ open: false, user: null });
      }
    });
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Namn</TableHead>
              <TableHead>E-post</TableHead>
              <TableHead>Roll</TableHead>
              <TableHead>Provisionsmodell</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Åtgärder</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-8"
                >
                  Inga användare hittades
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.namn}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        user.role === "admin" ? "default" : "secondary"
                      }
                    >
                      {user.role === "admin" ? "Admin" : "Säljare"}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.provision_model}%</TableCell>
                  <TableCell>
                    <Badge
                      variant={user.is_active ? "outline" : "destructive"}
                      className={
                        user.is_active
                          ? "border-green-500 text-green-700 dark:text-green-400"
                          : ""
                      }
                    >
                      {user.is_active ? "Aktiv" : "Inaktiv"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <UserActionsMenu
                      user={user}
                      onReset={handleResetOpen}
                      onToggle={handleToggleOpen}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile card layout */}
      <div className="md:hidden space-y-3">
        {users.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Inga användare hittades
          </p>
        ) : (
          users.map((user) => (
            <div
              key={user.id}
              className="rounded-lg border bg-card p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{user.namn}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
                <UserActionsMenu
                  user={user}
                  onReset={handleResetOpen}
                  onToggle={handleToggleOpen}
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant={user.role === "admin" ? "default" : "secondary"}
                >
                  {user.role === "admin" ? "Admin" : "Säljare"}
                </Badge>
                <Badge
                  variant={user.is_active ? "outline" : "destructive"}
                  className={
                    user.is_active
                      ? "border-green-500 text-green-700 dark:text-green-400"
                      : ""
                  }
                >
                  {user.is_active ? "Aktiv" : "Inaktiv"}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {user.provision_model}% provision
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Password reset dialog */}
      <Dialog
        open={resetDialog.open}
        onOpenChange={(open) => {
          if (!open) setResetDialog({ open: false, user: null });
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Återställ lösenord</DialogTitle>
            <DialogDescription>
              Ange ett nytt lösenord för {resetDialog.user?.namn}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nytt lösenord</Label>
              <Input
                id="new-password"
                type="password"
                placeholder="Minst 8 tecken"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setResetError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleResetSubmit();
                }}
              />
              {resetError && (
                <p className="text-sm text-destructive">{resetError}</p>
              )}
              {resetSuccess && (
                <p className="text-sm text-green-600 dark:text-green-400">
                  Lösenordet har återställts!
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setResetDialog({ open: false, user: null })}
            >
              Avbryt
            </Button>
            <Button onClick={handleResetSubmit} disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Återställ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toggle active confirmation dialog */}
      <Dialog
        open={toggleDialog.open}
        onOpenChange={(open) => {
          if (!open) setToggleDialog({ open: false, user: null });
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {toggleDialog.user?.is_active
                ? "Inaktivera användare"
                : "Aktivera användare"}
            </DialogTitle>
            <DialogDescription>
              {toggleDialog.user?.is_active
                ? `Är du säker på att du vill inaktivera ${toggleDialog.user?.namn}? Användaren kommer inte kunna logga in.`
                : `Är du säker på att du vill aktivera ${toggleDialog.user?.namn}? Användaren kommer kunna logga in igen.`}
            </DialogDescription>
          </DialogHeader>
          {toggleError && (
            <p className="text-sm text-destructive">{toggleError}</p>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setToggleDialog({ open: false, user: null })}
            >
              Avbryt
            </Button>
            <Button
              variant={
                toggleDialog.user?.is_active ? "destructive" : "default"
              }
              onClick={handleToggleConfirm}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {toggleDialog.user?.is_active ? "Inaktivera" : "Aktivera"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------------------
// Dropdown actions per user row
// ---------------------------------------------------------------------------

function UserActionsMenu({
  user,
  onReset,
  onToggle,
}: {
  user: Profile;
  onReset: (user: Profile) => void;
  onToggle: (user: Profile) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Åtgärder</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onReset(user)}>
          <KeyRound className="h-4 w-4" />
          Återställ lösenord
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onToggle(user)}>
          {user.is_active ? (
            <>
              <UserX className="h-4 w-4" />
              Inaktivera
            </>
          ) : (
            <>
              <UserCheck className="h-4 w-4" />
              Aktivera
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
