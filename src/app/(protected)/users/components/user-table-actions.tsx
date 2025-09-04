"use client";

import { MoreHorizontal, Shield, User, UserX, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { updateUserRole } from "@/actions/update-user-role";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usersTables } from "@/db/schema";
import { usePermissions } from "@/hooks/use-permissions";

type UserWithJoinDate = typeof usersTables.$inferSelect & {
  joinedAt: Date;
};

interface UserTableActionsProps {
  user: UserWithJoinDate;
}

export function UserTableActions({ user }: UserTableActionsProps) {
  const router = useRouter();
  const { user: currentUser } = usePermissions();
  const [isRoleChangeDialogOpen, setIsRoleChangeDialogOpen] = useState(false);

  const updateRoleAction = useAction(updateUserRole, {
    onSuccess: (data) => {
      toast.success(data?.success || "Role atualizado com sucesso");
      router.refresh();
      setIsRoleChangeDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao atualizar role");
    },
  });

  const handleRoleChange = (
    newRole: "super_admin" | "clinic_admin" | "user",
  ) => {
    updateRoleAction.execute({
      userId: user.id,
      role: newRole,
    });
  };

  const isCurrentUser = currentUser?.id === user.id;
  const canChangeRole = !isCurrentUser; // Não pode alterar próprio role

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Reenviar convite se email não verificado */}
        {!user.emailVerified && (
          <>
            <DropdownMenuItem>
              <Mail className="mr-2 h-4 w-4 text-blue-500" />
              Reenviar convite
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        {/* Alterar role apenas se não for o usuário atual */}
        {canChangeRole && (
          <>
            {user.role === "user" && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <Shield className="mr-2 h-4 w-4 text-orange-500" />
                    Promover para Admin da Clínica
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Promover para Admin da Clínica?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Isso dará ao usuário <strong>{user.name}</strong> acesso
                      administrativo à clínica, incluindo a capacidade de
                      gerenciar funcionários e excluir dados da clínica.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleRoleChange("clinic_admin")}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      Promover
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {user.role === "clinic_admin" && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <User className="mr-2 h-4 w-4 text-blue-500" />
                    Rebaixar para Funcionário
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Rebaixar para Funcionário?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Isso removerá os privilégios administrativos do usuário{" "}
                      <strong>{user.name}</strong>. Ele não poderá mais
                      gerenciar funcionários ou excluir dados.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleRoleChange("user")}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Rebaixar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {user.role === "super_admin" &&
              currentUser?.role === "super_admin" && (
                <DropdownMenuItem disabled className="opacity-50">
                  <Shield className="mr-2 h-4 w-4 text-red-500" />
                  Super Admin (Imutável)
                </DropdownMenuItem>
              )}
          </>
        )}

        {/* Indicação se for o usuário atual */}
        {isCurrentUser && (
          <DropdownMenuItem disabled className="opacity-50">
            <UserX className="mr-2 h-4 w-4 text-gray-400" />
            Você mesmo (não editável)
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
