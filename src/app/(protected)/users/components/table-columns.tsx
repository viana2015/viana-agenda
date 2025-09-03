"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/role-badge";
import { usersTables } from "@/db/schema";
import { UserRole } from "@/lib/permissions";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

import { UserTableActions } from "./user-table-actions";

type UserWithJoinDate = typeof usersTables.$inferSelect & {
  joinedAt: Date;
};

export const userTableColumns: ColumnDef<UserWithJoinDate>[] = [
  {
    accessorKey: "user",
    header: "Usuário",
    cell: ({ row }) => {
      const user = row.original;
      const initials = user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();

      return (
        <div className="flex items-center space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.image || ""} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{user.name}</div>
            <div className="text-muted-foreground text-sm">{user.email}</div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "role",
    header: "Permissão",
    cell: ({ row }) => {
      const role = row.getValue("role") as UserRole;
      return <RoleBadge role={role} />;
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    accessorKey: "emailVerified",
    header: "Status",
    cell: ({ row }) => {
      const isVerified = row.getValue("emailVerified") as boolean;
      return (
        <Badge variant={isVerified ? "default" : "secondary"}>
          {isVerified ? "Verificado" : "Pendente"}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    accessorKey: "joinedAt",
    header: "Membro desde",
    cell: ({ row }) => {
      const joinedAt = row.getValue("joinedAt") as Date;
      return (
        <div className="text-sm">
          <div>{joinedAt.toLocaleDateString("pt-BR")}</div>
          <div className="text-muted-foreground">
            {formatDistanceToNow(joinedAt, {
              addSuffix: true,
              locale: ptBR,
            })}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Cadastrado em",
    cell: ({ row }) => {
      const createdAt = row.getValue("createdAt") as Date;
      return (
        <div className="text-sm">
          <div>{createdAt.toLocaleDateString("pt-BR")}</div>
          <div className="text-muted-foreground">
            {formatDistanceToNow(createdAt, {
              addSuffix: true,
              locale: ptBR,
            })}
          </div>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Ações",
    cell: ({ row }) => {
      const user = row.original;
      return <UserTableActions user={user} />;
    },
  },
];
