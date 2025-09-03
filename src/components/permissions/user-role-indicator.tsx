"use client";

import { Shield, User, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { usePermissions } from "@/hooks/use-permissions";

export function UserRoleIndicator() {
  const { user, isAdmin, isAuthenticated } = usePermissions();

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="space-y-2">
      {/* Badge do Role */}
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground text-sm">Seu perfil:</span>
        <Badge
          variant={isAdmin ? "destructive" : "secondary"}
          className="gap-1"
        >
          {isAdmin ? (
            <Shield className="h-3 w-3" />
          ) : (
            <User className="h-3 w-3" />
          )}
          {isAdmin ? "Administrador" : "Usuário"}
        </Badge>
      </div>

      {/* Aviso para usuários não-admin */}
      {!isAdmin && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertCircle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>Permissões limitadas:</strong> Apenas administradores podem
            excluir dados do sistema.
          </AlertDescription>
        </Alert>
      )}

      {/* Informações para admins */}
      {isAdmin && (
        <Alert className="border-green-200 bg-green-50">
          <Shield className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <strong>Acesso total:</strong> Você tem permissões de administrador
            e pode realizar todas as operações.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
