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
  const isSuperAdmin = user?.role === "super_admin";
  const isClinicAdmin = user?.role === "clinic_admin";
  const isAdmin = isSuperAdmin || isClinicAdmin;
  const isUser = user?.role === "user";

  const hasRole = (requiredRole: UserRole): boolean => {
    if (!user) return false;

    const roleHierarchy: Record<UserRole, number> = {
      super_admin: 3,
      clinic_admin: 2,
      user: 1,
    };

    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  };

  const canDelete = (): boolean => {
    return isAdmin;
  };

  const canEdit = (): boolean => {
    return isAuthenticated;
  };

  const canView = (): boolean => {
    return isAuthenticated;
  };

  const belongsToClinic = (clinicId: string): boolean => {
    return user?.clinic?.id === clinicId;
  };

  const canManageUsers = (): boolean => {
    return isSuperAdmin;
  };

  const canManageClinics = (): boolean => {
    return isSuperAdmin;
  };

  const canManageClinicEmployees = (): boolean => {
    return isClinicAdmin || isSuperAdmin;
  };

  return {
    user,
    isAuthenticated,
    isAdmin,
    isSuperAdmin: () => isSuperAdmin,
    isClinicAdmin: () => isClinicAdmin,
    isUser,
    hasRole,
    canDelete,
    canEdit,
    canView,
    belongsToClinic,
    canManageUsers,
    canManageClinics,
    canManageClinicEmployees,
  };
}
