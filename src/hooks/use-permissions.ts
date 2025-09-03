"use client";

import { authClient } from "@/lib/auth-client";
import { UserRole } from "@/lib/permissions";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  clinic?: {
    id: string;
    name: string;
  };
}

export function usePermissions() {
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;

  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";
  const isUser = user?.role === "user";

  const hasRole = (requiredRole: UserRole): boolean => {
    if (!user) return false;

    if (requiredRole === "admin") {
      return user.role === "admin";
    }

    return true; // Qualquer usuário logado pode ter role 'user'
  };

  const canDelete = (): boolean => {
    return isAdmin;
  };

  const canEdit = (): boolean => {
    return isAuthenticated; // Por enquanto, qualquer usuário logado pode editar
  };

  const canView = (): boolean => {
    return isAuthenticated;
  };

  const belongsToClinic = (clinicId: string): boolean => {
    return user?.clinic?.id === clinicId;
  };

  return {
    user,
    isAuthenticated,
    isAdmin,
    isUser,
    hasRole,
    canDelete,
    canEdit,
    canView,
    belongsToClinic,
  };
}
