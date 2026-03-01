"use client";

import { useTransition } from "react";
import { MoreHorizontal, Power } from "lucide-react";
import { toggleInstallerActive } from "../actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Installer {
  id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean;
}

export function InstallerTable({ installers }: { installers: Installer[] }) {
  const [isPending, startTransition] = useTransition();

  function handleToggle(installer: Installer) {
    startTransition(async () => {
      await toggleInstallerActive(installer.id, installer.is_active);
    });
  }

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Företag</TableHead>
              <TableHead>Kontaktperson</TableHead>
              <TableHead>E-post</TableHead>
              <TableHead>Telefon</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Åtgärder</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {installers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-8"
                >
                  Inga installatörer hittades
                </TableCell>
              </TableRow>
            ) : (
              installers.map((inst) => (
                <TableRow key={inst.id}>
                  <TableCell className="font-medium">{inst.name}</TableCell>
                  <TableCell>{inst.contact_person ?? "–"}</TableCell>
                  <TableCell>{inst.email ?? "–"}</TableCell>
                  <TableCell>{inst.phone ?? "–"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={inst.is_active ? "outline" : "destructive"}
                      className={
                        inst.is_active
                          ? "border-green-500 text-green-700 dark:text-green-400"
                          : ""
                      }
                    >
                      {inst.is_active ? "Aktiv" : "Inaktiv"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Åtgärder</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleToggle(inst)}
                          disabled={isPending}
                        >
                          <Power className="h-4 w-4" />
                          {inst.is_active ? "Inaktivera" : "Aktivera"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile */}
      <div className="md:hidden space-y-3">
        {installers.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Inga installatörer hittades
          </p>
        ) : (
          installers.map((inst) => (
            <div
              key={inst.id}
              className="rounded-lg border bg-card p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{inst.name}</p>
                  {inst.contact_person && (
                    <p className="text-sm text-muted-foreground">
                      {inst.contact_person}
                    </p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => handleToggle(inst)}
                      disabled={isPending}
                    >
                      <Power className="h-4 w-4" />
                      {inst.is_active ? "Inaktivera" : "Aktivera"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant={inst.is_active ? "outline" : "destructive"}
                  className={
                    inst.is_active
                      ? "border-green-500 text-green-700 dark:text-green-400"
                      : ""
                  }
                >
                  {inst.is_active ? "Aktiv" : "Inaktiv"}
                </Badge>
                {inst.email && (
                  <span className="text-xs text-muted-foreground">
                    {inst.email}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
