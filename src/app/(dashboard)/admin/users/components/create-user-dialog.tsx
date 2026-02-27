"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Loader2 } from "lucide-react";

import { createUser } from "../actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  namn: z.string().min(2, "Namn maste vara minst 2 tecken"),
  email: z.string().email("Ogiltig e-postadress"),
  password: z.string().min(8, "Losenord maste vara minst 8 tecken"),
  role: z.enum(["admin", "saljare"], {
    message: "Valj en roll",
  }),
  provision_model: z.enum(["100", "50"], {
    message: "Valj en provisionsmodell",
  }),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateUserDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      namn: "",
      email: "",
      password: "",
      role: "saljare",
      provision_model: "100",
    },
  });

  function onSubmit(values: FormValues) {
    setServerError("");
    startTransition(async () => {
      const formData = new FormData();
      formData.set("namn", values.namn);
      formData.set("email", values.email);
      formData.set("password", values.password);
      formData.set("role", values.role);
      formData.set("provision_model", values.provision_model);

      const result = await createUser(formData);

      if (result.error) {
        setServerError(result.error);
        return;
      }

      reset();
      setOpen(false);
    });
  }

  function handleOpenChange(newOpen: boolean) {
    setOpen(newOpen);
    if (!newOpen) {
      reset();
      setServerError("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Lagg till anvandare
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ny anvandare</DialogTitle>
          <DialogDescription>
            Skapa en ny anvandare i systemet. Anvandaren kan logga in direkt
            efter skapande.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          {/* Namn */}
          <div className="space-y-2">
            <Label htmlFor="namn">Namn</Label>
            <Input
              id="namn"
              placeholder="For- och efternamn"
              {...register("namn")}
            />
            {errors.namn && (
              <p className="text-sm text-destructive">{errors.namn.message}</p>
            )}
          </div>

          {/* E-post */}
          <div className="space-y-2">
            <Label htmlFor="email">E-postadress</Label>
            <Input
              id="email"
              type="email"
              placeholder="namn@foretag.se"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-sm text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Losenord */}
          <div className="space-y-2">
            <Label htmlFor="password">Losenord</Label>
            <Input
              id="password"
              type="password"
              placeholder="Minst 8 tecken"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-sm text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Roll */}
          <div className="space-y-2">
            <Label>Roll</Label>
            <Select
              defaultValue="saljare"
              onValueChange={(val) =>
                setValue("role", val as "admin" | "saljare")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Valj roll" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="saljare">Saljare</SelectItem>
              </SelectContent>
            </Select>
            {errors.role && (
              <p className="text-sm text-destructive">{errors.role.message}</p>
            )}
          </div>

          {/* Provisionsmodell */}
          <div className="space-y-2">
            <Label>Provisionsmodell</Label>
            <Select
              defaultValue="100"
              onValueChange={(val) =>
                setValue("provision_model", val as "100" | "50")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Valj modell" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="100">
                  100% -- Full provision pa hela affaren
                </SelectItem>
                <SelectItem value="50">
                  50% -- Delad provision
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Provisionsmodellen bestammer hur saljprovision beraknas for denna
              anvandare.
            </p>
            {errors.provision_model && (
              <p className="text-sm text-destructive">
                {errors.provision_model.message}
              </p>
            )}
          </div>

          {/* Server error */}
          {serverError && (
            <p className="text-sm text-destructive">{serverError}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Avbryt
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Skapa anvandare
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
