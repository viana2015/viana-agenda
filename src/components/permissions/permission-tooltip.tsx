"use client";

import { ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePermissions } from "@/hooks/use-permissions";

interface PermissionTooltipProps {
  children: ReactNode;
  requiredPermission: "delete" | "edit" | "view";
  fallbackMessage?: string;
}

export function PermissionTooltip({
  children,
  requiredPermission,
  fallbackMessage,
}: PermissionTooltipProps) {
  const { canDelete, canEdit, canView, isAdmin } = usePermissions();

  const hasPermission = () => {
    switch (requiredPermission) {
      case "delete":
        return canDelete();
      case "edit":
        return canEdit();
      case "view":
        return canView();
      default:
        return false;
    }
  };

  const getTooltipMessage = () => {
    if (hasPermission()) return null;

    switch (requiredPermission) {
      case "delete":
        return fallbackMessage || "Apenas administradores podem excluir itens";
      case "edit":
        return (
          fallbackMessage || "Você não tem permissão para editar este item"
        );
      case "view":
        return (
          fallbackMessage || "Você não tem permissão para visualizar este item"
        );
      default:
        return "Sem permissão";
    }
  };

  const tooltipMessage = getTooltipMessage();

  if (!tooltipMessage) {
    return <>{children}</>;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent>
          <p>{tooltipMessage}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
